import React, { useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PRESET_HANDLES,
  InterpolationMode,
  KEYFRAME_GRAPH_TABS,
  KeyframeGraphTab
} from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { evaluateBezierDouble } from '../../services/bezierCurveService';
import {
  evaluateBounceDouble,
  evaluateLineCurveProgressDouble,
  evaluatePresetStyleDouble,
  evaluateStepDouble
} from '../../services/keyframeGraphService';
import { PanelSlider } from '../ui/SharedControls';

export const CurveGraphPanel: React.FC = () => {
  const { activeProject, selectedLayerId, currentTimeUs, updateSegmentInterpolation } = useEditor();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null);

  const track = selectedLayerId ? activeProject.keyframeTracks[selectedLayerId] : undefined;
  const activeKf = useMemo(() => {
    if (!track || track.keyframes.length === 0) return null;
    const sorted = [...track.keyframes].sort((a, b) => a.timestampUs - b.timestampUs);
    let pick = sorted[0];
    for (const kf of sorted) {
      if (kf.timestampUs <= currentTimeUs) pick = kf;
    }
    return pick;
  }, [track, currentTimeUs]);

  const interp = activeKf?.interpolation;
  const activeTab: KeyframeGraphTab = useMemo(() => {
    if (!interp) return KeyframeGraphTab.BEZIER;
    if (interp.mode === InterpolationMode.LINE_CURVE) return KeyframeGraphTab.LINE;
    if (interp.mode === InterpolationMode.BOUNCE_CURVE) return KeyframeGraphTab.BOUNCE;
    if (interp.mode === InterpolationMode.STEP_CURVE) return KeyframeGraphTab.STEP;
    if (interp.mode === InterpolationMode.PRESET_STYLE_CURVE) return interp.presetCurve.style;
    return KeyframeGraphTab.BEZIER;
  }, [interp]);

  const svgPath = useMemo(() => {
    if (!interp) return 'M16,104 L264,12';
    const pts: string[] = [];
    const n = 72;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      let y = t;
      if (interp.mode === InterpolationMode.LINE_CURVE) {
        y = evaluateLineCurveProgressDouble(t, interp.lineCurve, interp.linePoints);
      } else if (interp.mode === InterpolationMode.BEZIER_CURVE) {
        y = evaluateBezierDouble(t, interp.curve).progress;
      } else if (interp.mode === InterpolationMode.BOUNCE_CURVE) {
        y = evaluateBounceDouble(t, interp.bounceCurve);
      } else if (interp.mode === InterpolationMode.STEP_CURVE) {
        y = evaluateStepDouble(t, interp.stepCurve);
      } else if (interp.mode === InterpolationMode.PRESET_STYLE_CURVE) {
        y = evaluatePresetStyleDouble(t, interp.presetCurve);
      }
      const clampedY = Math.max(-0.25, Math.min(1.25, y));
      const sx = 16 + t * 248;
      const sy = 104 - clampedY * 84;
      pts.push(`${i === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [interp]);

  if (!activeKf || !interp) {
    return (
      <div className="p-5 text-center text-[13px] text-[var(--s5-text-muted)]">
        Add at least two keyframes on the selected layer using the ◇ button to customize easing curves.
      </div>
    );
  }

  const selectTab = (tab: KeyframeGraphTab) => {
    updateSegmentInterpolation(activeKf.id, (kf) => {
      if (tab === KeyframeGraphTab.LINE) {
        return { ...kf, interpolation: { ...kf.interpolation, mode: InterpolationMode.LINE_CURVE } };
      }
      if (tab === KeyframeGraphTab.BEZIER) {
        return { ...kf, interpolation: { ...kf.interpolation, mode: InterpolationMode.BEZIER_CURVE } };
      }
      if (tab === KeyframeGraphTab.BOUNCE) {
        return { ...kf, interpolation: { ...kf.interpolation, mode: InterpolationMode.BOUNCE_CURVE } };
      }
      if (tab === KeyframeGraphTab.STEP) {
        return { ...kf, interpolation: { ...kf.interpolation, mode: InterpolationMode.STEP_CURVE } };
      }
      const def = DEFAULT_PRESET_HANDLES[tab] ?? { x: 0.5, y: 0.5 };
      return {
        ...kf,
        interpolation: {
          ...kf.interpolation,
          mode: InterpolationMode.PRESET_STYLE_CURVE,
          presetCurve: { style: tab, handleX: def.x, handleY: def.y }
        }
      };
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle || !svgRef.current || interp.mode !== InterpolationMode.BEZIER_CURVE) return;
    const rect = svgRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, ((e.clientX - rect.left) / rect.width * 280 - 16) / 248));
    const ny = Math.max(0, Math.min(1, (104 - (e.clientY - rect.top) / rect.height * 124) / 84));
    updateSegmentInterpolation(activeKf.id, (kf) => ({
      ...kf,
      interpolation: {
        ...kf.interpolation,
        curve:
          draggingHandle === 1
            ? { ...kf.interpolation.curve, controlPoint1: { x: nx, y: ny } }
            : { ...kf.interpolation.curve, controlPoint2: { x: nx, y: ny } }
      }
    }));
  };

  const p1 = interp.curve.controlPoint1;
  const p2 = interp.curve.controlPoint2;

  return (
    <div className="flex flex-col gap-2.5 p-3">
      {/* Interactive Easing Canvas */}
      <div className="rounded-[12px] bg-[var(--s5-recessed)] border border-[var(--s5-divider)] overflow-hidden">
        <svg
          ref={svgRef}
          viewBox="0 0 280 124"
          className="w-full h-[120px] touch-none select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingHandle(null)}
          onPointerCancel={() => setDraggingHandle(null)}
        >
          <rect x={16} y={20} width={248} height={84} fill="none" stroke="var(--s5-border)" strokeWidth={1} />
          <line x1={16} y1={104} x2={264} y2={20} stroke="var(--s5-border)" strokeDasharray="4 4" strokeWidth={1} />

          {interp.mode === InterpolationMode.BEZIER_CURVE && (
            <>
              <line x1={16} y1={104} x2={16 + p1.x * 248} y2={104 - p1.y * 84} stroke="var(--s5-text-muted)" strokeWidth={1.2} />
              <line x1={264} y1={20} x2={16 + p2.x * 248} y2={104 - p2.y * 84} stroke="var(--s5-text-muted)" strokeWidth={1.2} />
            </>
          )}

          <path d={svgPath} fill="none" stroke="var(--s5-accent)" strokeWidth={2.5} strokeLinecap="round" />

          {interp.mode === InterpolationMode.BEZIER_CURVE && (
            <>
              <circle
                cx={16 + p1.x * 248}
                cy={104 - p1.y * 84}
                r={7}
                fill="var(--s5-bar)"
                stroke="var(--s5-accent)"
                strokeWidth={2.5}
                className="cursor-grab"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingHandle(1);
                  svgRef.current?.setPointerCapture(e.pointerId);
                }}
              />
              <circle
                cx={16 + p2.x * 248}
                cy={104 - p2.y * 84}
                r={7}
                fill="var(--s5-bar)"
                stroke="var(--s5-danger)"
                strokeWidth={2.5}
                className="cursor-grab"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingHandle(2);
                  svgRef.current?.setPointerCapture(e.pointerId);
                }}
              />
            </>
          )}
        </svg>
      </div>

      {/* Mode-specific sliders */}
      {interp.mode === InterpolationMode.STEP_CURVE && (
        <div className="grid grid-cols-2 gap-3">
          <PanelSlider
            label="Steps"
            value={interp.stepCurve.stepCount}
            min={1}
            max={16}
            step={1}
            displayValue={`${interp.stepCurve.stepCount}`}
            onChange={(v) =>
              updateSegmentInterpolation(activeKf.id, (kf) => ({
                ...kf,
                interpolation: { ...kf.interpolation, stepCurve: { ...kf.interpolation.stepCurve, stepCount: Math.round(v) } }
              }))
            }
          />
          <PanelSlider
            label="Smoothness"
            value={interp.stepCurve.rampSmoothness}
            min={0}
            max={1}
            step={0.05}
            displayValue={`${Math.round(interp.stepCurve.rampSmoothness * 100)}%`}
            onChange={(v) =>
              updateSegmentInterpolation(activeKf.id, (kf) => ({
                ...kf,
                interpolation: { ...kf.interpolation, stepCurve: { ...kf.interpolation.stepCurve, rampSmoothness: v } }
              }))
            }
          />
        </div>
      )}

      {interp.mode === InterpolationMode.BOUNCE_CURVE && (
        <div className="grid grid-cols-2 gap-3">
          <PanelSlider
            label="Bounce Width"
            value={interp.bounceCurve.handleX}
            min={0.08}
            max={0.9}
            step={0.02}
            displayValue={`${Math.round(interp.bounceCurve.handleX * 100)}%`}
            onChange={(v) =>
              updateSegmentInterpolation(activeKf.id, (kf) => ({
                ...kf,
                interpolation: { ...kf.interpolation, bounceCurve: { ...kf.interpolation.bounceCurve, handleX: v } }
              }))
            }
          />
          <PanelSlider
            label="Decay"
            value={interp.bounceCurve.handleY}
            min={0.05}
            max={0.95}
            step={0.02}
            displayValue={`${Math.round(interp.bounceCurve.handleY * 100)}%`}
            onChange={(v) =>
              updateSegmentInterpolation(activeKf.id, (kf) => ({
                ...kf,
                interpolation: { ...kf.interpolation, bounceCurve: { ...kf.interpolation.bounceCurve, handleY: v } }
              }))
            }
          />
        </div>
      )}

      {/* 32 Easing Preset Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {KEYFRAME_GRAPH_TABS.map(({ tab, label }) => (
          <button
            key={tab}
            type="button"
            onClick={() => selectTab(tab)}
            className={`px-2.5 py-1.5 rounded-[9px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};
