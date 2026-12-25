import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Diamond,
  Spline,
  Type,
  Volume2,
  X
} from 'lucide-react';
import {
  EditorLayer,
  LayerType,
  OptionPanelType,
  formatShortTimeUs,
  formatTimeUs,
  getProjectEndingPointUs
} from '../types/editor';
import { useEditor } from '../state/useEditorStore';
import { DEMO_IMAGE_URL } from '../services/projectRepository';

const BASE_PX_PER_SEC = 84;
const ROW_HEIGHT = 36;
const ROW_GAP = 12;

export const TimelineBar: React.FC = () => {
  const {
    activeProject,
    currentTimeUs,
    seekTo,
    selectedLayerId,
    setSelectedLayerId,
    timelineZoom,
    setTimelineZoom,
    activeOptionPanel,
    openOptionPanel,
    closeOptionPanel,
    updateLayer,
    toggleKeyframeAtPlayhead,
    hasKeyframeAtPlayhead,
    settings
  } = useEditor();

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pxPerSec = BASE_PX_PER_SEC * timelineZoom;
  const totalDurationUs = Math.max(getProjectEndingPointUs(activeProject), 5_000_000);
  const totalWidthPx = Math.max(320, (totalDurationUs / 1_000_000) * pxPerSec);

  const dragClipRef = useRef<{
    type: 'MOVE' | 'TRIM_LEFT' | 'TRIM_RIGHT';
    layerId: string;
    startX: number;
    startTimeUs: number;
    durationUs: number;
    startY: number;
    trackIndex: number;
  } | null>(null);

  const [reorderTargetTrack, setReorderTargetTrack] = useState<number | null>(null);

  // Group clips by trackIndex (so split halves stay side-by-side)
  const tracks = useMemo(() => {
    const map = new Map<number, EditorLayer[]>();
    for (const l of activeProject.layers) {
      const list = map.get(l.trackIndex) ?? [];
      list.push(l);
      map.set(l.trackIndex, list);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([trackIndex, layers]) => ({
        trackIndex,
        layers: layers.sort((a, b) => a.startTimeUs - b.startTimeUs)
      }));
  }, [activeProject.layers]);

  const selectedLayer = activeProject.layers.find((l) => l.id === selectedLayerId);
  const keyframes = selectedLayerId ? activeProject.keyframeTracks[selectedLayerId]?.keyframes ?? [] : [];

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const sec = x / pxPerSec;
    seekTo(sec * 1_000_000);
  };

  const handleClipPointerDown = (
    e: React.PointerEvent,
    layer: EditorLayer,
    type: 'MOVE' | 'TRIM_LEFT' | 'TRIM_RIGHT'
  ) => {
    e.stopPropagation();
    setSelectedLayerId(layer.id);
    dragClipRef.current = {
      type,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      startTimeUs: layer.startTimeUs,
      durationUs: layer.durationUs,
      trackIndex: layer.trackIndex
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleClipPointerMove = (e: React.PointerEvent) => {
    const drag = dragClipRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) * settings.timelineSensitivity;
    const dy = e.clientY - drag.startY;
    const dtUs = Math.round((dx / pxPerSec) * 1_000_000);

    if (drag.type === 'MOVE') {
      const nextStart = Math.max(0, drag.startTimeUs + dtUs);
      const trackDelta = Math.round(-dy / (ROW_HEIGHT + ROW_GAP));
      if (trackDelta !== 0) {
        setReorderTargetTrack(Math.max(0, drag.trackIndex + trackDelta));
      } else {
        setReorderTargetTrack(null);
      }
      updateLayer(drag.layerId, (l) => ({ ...l, startTimeUs: nextStart }), false);
    } else if (drag.type === 'TRIM_LEFT') {
      const clampedDelta = Math.min(drag.durationUs - 200_000, Math.max(-drag.startTimeUs, dtUs));
      updateLayer(
        drag.layerId,
        (l) => ({
          ...l,
          startTimeUs: drag.startTimeUs + clampedDelta,
          durationUs: Math.max(200_000, drag.durationUs - clampedDelta)
        }),
        false
      );
    } else if (drag.type === 'TRIM_RIGHT') {
      updateLayer(
        drag.layerId,
        (l) => ({
          ...l,
          durationUs: Math.max(200_000, drag.durationUs + dtUs)
        }),
        false
      );
    }
  };

  const handleClipPointerUp = () => {
    const drag = dragClipRef.current;
    if (drag && drag.type === 'MOVE' && reorderTargetTrack !== null && reorderTargetTrack !== drag.trackIndex) {
      updateLayer(drag.layerId, (l) => ({ ...l, trackIndex: reorderTargetTrack }), true);
    }
    dragClipRef.current = null;
    setReorderTargetTrack(null);
  };

  // Focused Single-Layer Strip Mode (when an Option Panel is open)
  if (activeOptionPanel) {
    const isCurveOpen = activeOptionPanel === OptionPanelType.CURVE_GRAPH;
    const focused = selectedLayer ?? activeProject.layers[0];
    const focusStartPx = focused ? (focused.startTimeUs / 1_000_000) * pxPerSec : 0;
    const focusWidthPx = focused ? Math.max(48, (focused.durationUs / 1_000_000) * pxPerSec) : 140;

    return (
      <div className="relative w-full h-[58px] bg-[var(--s5-timeline-bg)] border-y border-[var(--s5-divider)] flex items-center px-2 gap-2 shrink-0 select-none">
        {/* Floating Left: [✕ ✓] */}
        <div className="flex items-center gap-1 z-20 shrink-0">
          <button
            type="button"
            onClick={() => closeOptionPanel(false)}
            aria-label="Cancel changes"
            className="w-8 h-8 rounded-[10px] bg-[var(--s5-surface)] hover:bg-[var(--s5-danger-surface)] hover:text-[var(--s5-danger)] border border-[var(--s5-divider)] flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
          <button
            type="button"
            onClick={() => closeOptionPanel(true)}
            aria-label="Apply changes"
            className="w-8 h-8 rounded-[10px] bg-[var(--s5-accent)] hover:bg-[var(--s5-accent-deep)] text-white flex items-center justify-center cursor-pointer"
          >
            <Check size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Single-layer scrollable timeline strip (no ruler bar) */}
        <div className="relative flex-1 h-[40px] overflow-x-auto no-scrollbar rounded-[8px] bg-[var(--s5-timeline-slot)] flex items-center">
          <div style={{ width: totalWidthPx }} className="relative h-full">
            {focused && (
              <div
                style={{ left: focusStartPx, width: focusWidthPx }}
                className="absolute top-1 bottom-1 rounded-[6px] overflow-hidden border-2 border-[var(--s5-timeline-selection)] bg-[var(--s5-elevated)] flex items-center px-2 gap-1.5"
              >
                <span className="text-[11px] font-medium truncate">{focused.name}</span>
                {keyframes.map((kf) => (
                  <span
                    key={kf.id}
                    style={{ left: `${((kf.timestampUs - focused.startTimeUs) / Math.max(1, focused.durationUs)) * 100}%` }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[var(--s5-danger)] border border-white pointer-events-none"
                  />
                ))}
              </div>
            )}
            {/* Playhead */}
            <div
              style={{ left: (currentTimeUs / 1_000_000) * pxPerSec }}
              className="absolute top-0 bottom-0 w-[2px] bg-[var(--s5-timeline-playhead)] pointer-events-none"
            />
          </div>
        </div>

        {/* Floating Right: [◇+ ∠] */}
        <div className="flex items-center gap-1 z-20 shrink-0">
          <button
            type="button"
            onClick={toggleKeyframeAtPlayhead}
            title={hasKeyframeAtPlayhead ? 'Remove keyframe' : 'Add keyframe'}
            className={`w-8 h-8 rounded-[10px] border flex items-center justify-center cursor-pointer ${
              hasKeyframeAtPlayhead
                ? 'bg-[var(--s5-danger-surface)] border-[var(--s5-danger)] text-[var(--s5-danger)]'
                : 'bg-[var(--s5-surface)] border-[var(--s5-divider)] text-[var(--s5-text)] hover:bg-[var(--s5-elevated)]'
            }`}
          >
            <Diamond size={14} fill={hasKeyframeAtPlayhead ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => openOptionPanel(isCurveOpen ? OptionPanelType.TRANSFORM : OptionPanelType.CURVE_GRAPH)}
            title="Keyframe Curve Graph"
            className={`w-8 h-8 rounded-[10px] border flex items-center justify-center cursor-pointer ${
              isCurveOpen
                ? 'bg-[var(--s5-accent)] border-[var(--s5-accent)] text-white'
                : 'bg-[var(--s5-surface)] border-[var(--s5-divider)] text-[var(--s5-text)] hover:bg-[var(--s5-elevated)]'
            }`}
          >
            <Spline size={15} />
          </button>
        </div>
      </div>
    );
  }

  // Ruler tick marks (every 1s)
  const tickCount = Math.ceil(totalDurationUs / 1_000_000) + 1;
  const playheadPx = (currentTimeUs / 1_000_000) * pxPerSec;

  return (
    <div className="flex flex-col w-full bg-[var(--s5-timeline-bg)] border-y border-[var(--s5-divider)] select-none shrink-0">
      {/* Compact timer & zoom bar */}
      <div className="flex items-center justify-between px-3 h-7 border-b border-[var(--s5-divider)]/60 text-[11px]">
        <div className="font-mono-tabular">
          <span className="font-semibold text-[var(--s5-timeline-timer-current)]">
            {formatTimeUs(currentTimeUs)}
          </span>
          <span className="text-[var(--s5-timeline-timer-total)]">
            {' / '}
            {formatTimeUs(getProjectEndingPointUs(activeProject))}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleKeyframeAtPlayhead}
            title={hasKeyframeAtPlayhead ? 'Remove keyframe' : 'Add keyframe'}
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
              hasKeyframeAtPlayhead
                ? 'bg-[var(--s5-danger-surface)] text-[var(--s5-danger)]'
                : 'text-[var(--s5-text-muted)] hover:text-[var(--s5-text)]'
            }`}
          >
            <Diamond size={11} fill={hasKeyframeAtPlayhead ? 'currentColor' : 'none'} />
            <span>KF</span>
          </button>
          <input
            type="range"
            min={0.5}
            max={2.8}
            step={0.1}
            value={timelineZoom}
            onChange={(e) => setTimelineZoom(parseFloat(e.target.value))}
            aria-label="Timeline zoom"
            className="w-16 h-1 accent-[var(--s5-accent)] cursor-pointer"
          />
        </div>
      </div>

      {/* Scrollable multi-track area */}
      <div
        ref={scrollRef}
        onWheel={(e) => {
          if (e.ctrlKey) {
            e.preventDefault();
            setTimelineZoom(Math.max(0.5, Math.min(3.5, timelineZoom - e.deltaY * 0.002)));
          }
        }}
        className="relative overflow-x-auto overflow-y-auto max-h-[170px] min-h-[118px] px-4 py-1"
      >
        <div style={{ width: totalWidthPx + 48 }} className="relative min-h-full">
          {/* Ruler */}
          <div
            onClick={handleRulerClick}
            className="relative h-6 cursor-pointer border-b border-[var(--s5-divider)]/60"
          >
            {Array.from({ length: tickCount }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: sec * pxPerSec }}
                className="absolute top-0 bottom-0 flex flex-col justify-between"
              >
                <span className="text-[10px] font-mono-tabular text-[var(--s5-timeline-ruler-text)] -translate-x-1/2">
                  {formatShortTimeUs(sec * 1_000_000)}
                </span>
                <span className="w-[1px] h-1.5 bg-[var(--s5-timeline-ruler-dot)]" />
                {sec < tickCount - 1 && (
                  <span
                    style={{ left: pxPerSec / 2 }}
                    className="absolute bottom-1 w-1 h-1 rounded-full bg-[var(--s5-timeline-ruler-dot)] -translate-x-1/2"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Tracks */}
          <div className="relative flex flex-col gap-[12px] py-2.5">
            {tracks.length === 0 ? (
              <div className="h-[36px] rounded-[8px] bg-[var(--s5-timeline-slot)] flex items-center justify-center text-[11px] text-[var(--s5-text-muted)]">
                Add media from the toolbar below
              </div>
            ) : (
              tracks.map(({ trackIndex, layers }) => (
                <div
                  key={trackIndex}
                  style={{ height: ROW_HEIGHT }}
                  className="relative rounded-[8px] bg-[var(--s5-timeline-slot)]"
                >
                  {reorderTargetTrack === trackIndex && (
                    <div className="absolute -top-[6px] left-0 right-0 h-[3px] rounded-full bg-[var(--s5-timeline-gold)] z-30" />
                  )}
                  {layers.map((layer) => {
                    const leftPx = (layer.startTimeUs / 1_000_000) * pxPerSec;
                    const widthPx = Math.max(28, (layer.durationUs / 1_000_000) * pxPerSec);
                    const isSelected = layer.id === selectedLayerId;
                    const layerKfs = activeProject.keyframeTracks[layer.id]?.keyframes ?? [];

                    const clipBg =
                      layer.type === LayerType.AUDIO
                        ? 'bg-[var(--s5-audio-clip)]/90 text-white'
                        : layer.type === LayerType.TEXT
                        ? 'bg-[var(--s5-text-clip)]/90 text-white'
                        : 'bg-[var(--s5-elevated)] text-[var(--s5-text)]';

                    return (
                      <div
                        key={layer.id}
                        onPointerDown={(e) => handleClipPointerDown(e, layer, 'MOVE')}
                        onPointerMove={handleClipPointerMove}
                        onPointerUp={handleClipPointerUp}
                        onPointerCancel={handleClipPointerUp}
                        style={{ left: leftPx, width: widthPx }}
                        className={`absolute top-0 bottom-0 rounded-[7px] overflow-hidden flex items-center cursor-grab active:cursor-grabbing border ${
                          isSelected
                            ? 'border-2 border-[var(--s5-timeline-selection)] z-20'
                            : 'border-[var(--s5-timeline-clip-border)] z-10'
                        } ${clipBg}`}
                      >
                        {/* Thumbnail background for photo/video */}
                        {(layer.type === LayerType.PHOTO || layer.type === LayerType.VIDEO) && (
                          <img
                            src={layer.mediaUri || (layer.useDemoArt ? DEMO_IMAGE_URL : DEMO_IMAGE_URL)}
                            alt=""
                            draggable={false}
                            className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none"
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-1 px-2 min-w-0">
                          {layer.type === LayerType.TEXT && <Type size={11} className="shrink-0" />}
                          {layer.type === LayerType.AUDIO && <Volume2 size={11} className="shrink-0" />}
                          <span
                            className={`text-[10px] font-semibold truncate px-1 rounded ${
                              layer.type === LayerType.PHOTO || layer.type === LayerType.VIDEO
                                ? 'bg-[var(--s5-timeline-badge-bg)] text-[var(--s5-text)]'
                                : ''
                            }`}
                          >
                            {layer.name}
                          </span>
                        </div>

                        {/* Keyframe diamond markers */}
                        {isSelected &&
                          layerKfs.map((kf) => {
                            const frac = (kf.timestampUs - layer.startTimeUs) / Math.max(1, layer.durationUs);
                            if (frac < 0 || frac > 1) return null;
                            return (
                              <span
                                key={kf.id}
                                style={{ left: `${frac * 100}%` }}
                                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[var(--s5-danger)] border border-white z-20 pointer-events-none"
                              />
                            );
                          })}

                        {/* Trim Handles */}
                        {isSelected && (
                          <>
                            <div
                              onPointerDown={(e) => handleClipPointerDown(e, layer, 'TRIM_LEFT')}
                              className="absolute left-0 top-0 bottom-0 w-2.5 bg-[var(--s5-timeline-selection)] flex items-center justify-center cursor-ew-resize z-30"
                            >
                              <span className="w-[2px] h-3 rounded-full bg-[var(--s5-timeline-notch)]" />
                            </div>
                            <div
                              onPointerDown={(e) => handleClipPointerDown(e, layer, 'TRIM_RIGHT')}
                              className="absolute right-0 top-0 bottom-0 w-2.5 bg-[var(--s5-timeline-selection)] flex items-center justify-center cursor-ew-resize z-30"
                            >
                              <span className="w-[2px] h-3 rounded-full bg-[var(--s5-timeline-notch)]" />
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Playhead line */}
          <div
            style={{ left: playheadPx }}
            className="absolute top-0 bottom-0 w-[2px] bg-[var(--s5-timeline-playhead)] z-30 pointer-events-none"
          >
            <div className="w-2.5 h-2.5 bg-[var(--s5-timeline-playhead)] rotate-45 -translate-x-[4px] -translate-y-[2px] rounded-[1px]" />
          </div>
        </div>
      </div>
    </div>
  );
};
