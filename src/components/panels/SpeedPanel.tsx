import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  CLIP_SPEED_PRESET_LABELS,
  ClipSpeedCurveData,
  ClipSpeedMode,
  ClipSpeedPreset,
  SpeedCurveCategory,
  resolveBaseDurationUs
} from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import {
  SPEED_RATE_PRESETS,
  TIME_REMAP_PRESETS,
  buildSpeedRatePreset,
  buildTimeRemapPreset,
  computeCurveDurationMultiplier,
  evaluateCurveYAt,
  normalizedYToSpeed,
  speedToNormalizedY
} from '../../services/clipSpeedCurveService';
import { PanelSlider, SegmentedRow } from '../ui/SharedControls';

export const SpeedPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  if (!layer) return null;

  const isGraph = layer.speedMode === ClipSpeedMode.GRAPH;
  const isTimeRemap = layer.speedCurveCategory === SpeedCurveCategory.TIME_REMAP;
  const activeCurve: ClipSpeedCurveData = isTimeRemap
    ? layer.timeRemapCurve ?? buildTimeRemapPreset(layer.timeRemapActivePreset)
    : layer.speedRateCurve;

  const baseDur = resolveBaseDurationUs(layer);

  const applyMultiplier = (mult: number) => {
    const safe = Math.max(0.1, Math.min(10, mult));
    updateLayer(
      layer.id,
      (l) => ({
        ...l,
        speedMultiplier: safe,
        durationUs: Math.max(200_000, Math.round(baseDur / safe))
      }),
      false
    );
  };

  const applyCurve = (curve: ClipSpeedCurveData, preset: ClipSpeedPreset) => {
    const durMult = computeCurveDurationMultiplier(curve);
    updateLayer(
      layer.id,
      (l) => ({
        ...l,
        speedCurve: curve,
        activeSpeedPreset: preset,
        speedRateCurve: curve.isTimeRemap ? l.speedRateCurve : curve,
        speedRateActivePreset: curve.isTimeRemap ? l.speedRateActivePreset : preset,
        timeRemapCurve: curve.isTimeRemap ? curve : l.timeRemapCurve,
        timeRemapActivePreset: curve.isTimeRemap ? preset : l.timeRemapActivePreset,
        durationUs: Math.max(200_000, Math.round(baseDur * durMult))
      }),
      false
    );
  };

  const svgPath = useMemo(() => {
    const samples = 64;
    const w = 280;
    const h = 110;
    const padX = 12;
    const padY = 10;
    const pts: string[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const y = evaluateCurveYAt(activeCurve, t);
      const sx = padX + t * (w - padX * 2);
      const sy = padY + (1 - y) * (h - padY * 2);
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [activeCurve]);

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const padX = 12;
    const padY = 10;
    const nx = Math.max(0, Math.min(1, ((e.clientX - rect.left) / rect.width * 280 - padX) / (280 - padX * 2)));
    const ny = Math.max(0, Math.min(1, 1 - ((e.clientY - rect.top) / rect.height * 110 - padY) / (110 - padY * 2)));

    const sorted = [...activeCurve.points].sort((a, b) => a.x - b.x);
    const idx = sorted.findIndex((p) => p.id === draggingId);
    if (idx === -1) return;
    const minX = idx === 0 ? 0 : sorted[idx - 1].x + 0.03;
    const maxX = idx === sorted.length - 1 ? 1 : sorted[idx + 1].x - 0.03;
    const nextX = idx === 0 ? 0 : idx === sorted.length - 1 ? 1 : Math.max(minX, Math.min(maxX, nx));

    const nextPts = sorted.map((p) =>
      p.id === draggingId
        ? isTimeRemap
          ? { ...p, x: nextX, frameProgress: ny }
          : { ...p, x: nextX, speed: normalizedYToSpeed(ny) }
        : p
    );
    applyCurve({ ...activeCurve, points: nextPts, preset: ClipSpeedPreset.CUSTOM }, ClipSpeedPreset.CUSTOM);
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2">
        <SegmentedRow
          className="flex-1"
          activeId={isGraph ? ClipSpeedMode.GRAPH : ClipSpeedMode.SPEED}
          onSelect={(id) => updateLayer(layer.id, (l) => ({ ...l, speedMode: id as ClipSpeedMode }), false)}
          options={[
            { id: ClipSpeedMode.SPEED, label: 'Normal Speed' },
            { id: ClipSpeedMode.GRAPH, label: 'Curve Graph' }
          ]}
        />
        <button
          type="button"
          onClick={() => {
            applyMultiplier(1);
            applyCurve(buildSpeedRatePreset(ClipSpeedPreset.NONE), ClipSpeedPreset.NONE);
          }}
          className="w-8 h-8 rounded-[10px] bg-[var(--s5-recessed)] hover:bg-[var(--s5-elevated)] flex items-center justify-center cursor-pointer"
          title="Reset speed"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {!isGraph ? (
        <div className="flex flex-col gap-2.5">
          <PanelSlider
            label="Speed"
            value={layer.speedMultiplier}
            min={0.1}
            max={10}
            step={0.1}
            displayValue={`${layer.speedMultiplier.toFixed(1)}x`}
            onChange={applyMultiplier}
          />
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-[var(--s5-text-secondary)]">Keep Pitch</span>
            <button
              type="button"
              onClick={() => updateLayer(layer.id, (l) => ({ ...l, audio: { ...l.audio, keepPitch: !l.audio.keepPitch } }), false)}
              className={`px-3 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer ${
                layer.audio.keepPitch ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
              }`}
            >
              {layer.audio.keepPitch ? 'On' : 'Off'}
            </button>
          </div>
          {!layer.audio.keepPitch && (
            <PanelSlider
              label="Pitch"
              value={layer.audio.pitchSemitones}
              min={-12}
              max={12}
              step={1}
              displayValue={`${layer.audio.pitchSemitones > 0 ? '+' : ''}${layer.audio.pitchSemitones} st`}
              onChange={(v) => updateLayer(layer.id, (l) => ({ ...l, audio: { ...l.audio, pitchSemitones: v } }), false)}
            />
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <SegmentedRow
            activeId={layer.speedCurveCategory}
            onSelect={(id) =>
              updateLayer(
                layer.id,
                (l) => ({
                  ...l,
                  speedCurveCategory: id as SpeedCurveCategory,
                  timeRemapCurve:
                    id === SpeedCurveCategory.TIME_REMAP && !l.timeRemapCurve
                      ? buildTimeRemapPreset(ClipSpeedPreset.SPEED_RAMP)
                      : l.timeRemapCurve
                }),
                false
              )
            }
            options={[
              { id: SpeedCurveCategory.SPEED, label: 'Speed Rate' },
              { id: SpeedCurveCategory.TIME_REMAP, label: 'Time Remap' }
            ]}
          />

          {/* Interactive SVG Curve Editor */}
          <div className="rounded-[12px] bg-[var(--s5-recessed)] border border-[var(--s5-divider)] overflow-hidden">
            <svg
              ref={svgRef}
              viewBox="0 0 280 110"
              className="w-full h-[110px] touch-none select-none"
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setDraggingId(null)}
              onPointerCancel={() => setDraggingId(null)}
            >
              {/* Grid lines */}
              {[0.25, 0.5, 0.75].map((f) => (
                <line
                  key={f}
                  x1={12}
                  x2={268}
                  y1={10 + f * 90}
                  y2={10 + f * 90}
                  stroke="var(--s5-border)"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
              ))}
              <path d={svgPath} fill="none" stroke="var(--s5-accent)" strokeWidth={2.5} strokeLinecap="round" />
              {activeCurve.points.map((pt) => {
                const yVal = isTimeRemap ? pt.frameProgress ?? pt.x : speedToNormalizedY(pt.speed);
                const cx = 12 + pt.x * 256;
                const cy = 10 + (1 - yVal) * 90;
                return (
                  <g
                    key={pt.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setDraggingId(pt.id);
                      svgRef.current?.setPointerCapture(e.pointerId);
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <rect
                      x={cx - 6}
                      y={cy - 6}
                      width={12}
                      height={12}
                      transform={`rotate(45 ${cx} ${cy})`}
                      fill="var(--s5-bar)"
                      stroke="var(--s5-accent)"
                      strokeWidth={2}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Preset chips */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(isTimeRemap ? TIME_REMAP_PRESETS : SPEED_RATE_PRESETS).map((preset) => {
              const active = (isTimeRemap ? layer.timeRemapActivePreset : layer.speedRateActivePreset) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    applyCurve(
                      isTimeRemap
                        ? buildTimeRemapPreset(preset, activeCurve.smoothness, activeCurve.turnPoint, activeCurve.repeats, activeCurve.durationFactor)
                        : buildSpeedRatePreset(preset),
                      preset
                    )
                  }
                  className={`px-2.5 py-1.5 rounded-[9px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                    active
                      ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                      : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                  }`}
                >
                  {CLIP_SPEED_PRESET_LABELS[preset]}
                </button>
              );
            })}
          </div>

          {isTimeRemap && (
            <div className="grid grid-cols-2 gap-3">
              <PanelSlider
                label="Smoothness"
                value={activeCurve.smoothness}
                min={0}
                max={1}
                step={0.05}
                displayValue={`${Math.round(activeCurve.smoothness * 100)}%`}
                onChange={(v) =>
                  applyCurve(
                    buildTimeRemapPreset(layer.timeRemapActivePreset, v, activeCurve.turnPoint, activeCurve.repeats, activeCurve.durationFactor),
                    layer.timeRemapActivePreset
                  )
                }
              />
              <PanelSlider
                label="Turn Point"
                value={activeCurve.turnPoint}
                min={0.1}
                max={0.9}
                step={0.05}
                displayValue={`${Math.round(activeCurve.turnPoint * 100)}%`}
                onChange={(v) =>
                  applyCurve(
                    buildTimeRemapPreset(layer.timeRemapActivePreset, activeCurve.smoothness, v, activeCurve.repeats, activeCurve.durationFactor),
                    layer.timeRemapActivePreset
                  )
                }
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
