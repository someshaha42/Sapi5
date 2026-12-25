import { InterpolationMode, KeyframeData, KeyframeTrack, TransformState } from '../types/editor';
import { evaluateBezierDouble } from './bezierCurveService';
import {
  evaluateBounceDouble,
  evaluateLineCurveProgressDouble,
  evaluatePresetStyleDouble,
  evaluateStepDouble,
  evaluateWithOffsetPointsDouble
} from './keyframeGraphService';

const MIN_SAFE_SCALE = 0.05;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function finite(v: number, fallback: number): number {
  return Number.isFinite(v) ? v : fallback;
}

export function lerpDouble(start: number, end: number, progress: number): number {
  return finite(start, 0) + (finite(end, 0) - finite(start, 0)) * finite(progress, 0);
}

export function lerpAngleShortest(startDeg: number, endDeg: number, progress: number): number {
  const s = finite(startDeg, 0);
  const e = finite(endDeg, 0);
  let delta = (e - s) % 360;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return s + delta * finite(progress, 0);
}

function lerpAngle(startDeg: number, endDeg: number, progress: number): number {
  const s = finite(startDeg, 0);
  const e = finite(endDeg, 0);
  return Math.abs(e - s) >= 360 ? lerpDouble(s, e, progress) : lerpAngleShortest(s, e, progress);
}

export function interpolateTransform(start: TransformState, end: TransformState, progress: number): TransformState {
  const p = clamp(finite(progress, 0), -0.7, 1.7);
  return {
    positionX: lerpDouble(start.positionX, end.positionX, p),
    positionY: lerpDouble(start.positionY, end.positionY, p),
    positionZ: lerpDouble(start.positionZ, end.positionZ, p),
    scaleX: Math.max(MIN_SAFE_SCALE, lerpDouble(start.scaleX, end.scaleX, p)),
    scaleY: Math.max(MIN_SAFE_SCALE, lerpDouble(start.scaleY, end.scaleY, p)),
    rotationDeg: lerpAngle(start.rotationDeg, end.rotationDeg, p),
    rotationXDeg: lerpAngle(start.rotationXDeg, end.rotationXDeg, p),
    rotationYDeg: lerpAngle(start.rotationYDeg, end.rotationYDeg, p),
    anchorX: lerpDouble(start.anchorX, end.anchorX, p),
    anchorY: lerpDouble(start.anchorY, end.anchorY, p),
    opacity: clamp(lerpDouble(start.opacity, end.opacity, p), 0, 1),
    flipX: p < 0.5 ? start.flipX : end.flipX,
    flipY: p < 0.5 ? start.flipY : end.flipY
  };
}

export function evaluateSegmentProgress(normalizedTime: number, startKf: KeyframeData): number {
  const t = clamp(finite(normalizedTime, 0), 0, 1);
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const s = startKf.interpolation;
  let raw = t;
  switch (s.mode) {
    case InterpolationMode.LINE_CURVE:
      raw = evaluateLineCurveProgressDouble(t, s.lineCurve, s.linePoints);
      break;
    case InterpolationMode.BEZIER_CURVE:
      raw = evaluateWithOffsetPointsDouble(t, s.bezierPoints, (u) => evaluateBezierDouble(u, s.curve).progress);
      break;
    case InterpolationMode.BOUNCE_CURVE:
      raw = evaluateWithOffsetPointsDouble(t, s.bouncePoints, (u) => evaluateBounceDouble(u, s.bounceCurve));
      break;
    case InterpolationMode.STEP_CURVE:
      raw = evaluateWithOffsetPointsDouble(t, s.stepPoints, (u) => evaluateStepDouble(u, s.stepCurve));
      break;
    case InterpolationMode.PRESET_STYLE_CURVE:
      raw = evaluatePresetStyleDouble(t, s.presetCurve);
      break;
    case InterpolationMode.SPEED_GRAPH: {
      const pts = [...(s.speedGraph.points ?? [])].sort((a, b) => a.x - b.x);
      if (pts.length >= 2) {
        const samples = 32;
        const sampleSpeed = (u: number) => {
          if (u <= pts[0].x) return Math.max(0.05, pts[0].speed);
          if (u >= pts[pts.length - 1].x) return Math.max(0.05, pts[pts.length - 1].speed);
          for (let i = 0; i < pts.length - 1; i++) {
            if (u <= pts[i + 1].x) {
              const span = Math.max(pts[i + 1].x - pts[i].x, 1e-5);
              const f = (u - pts[i].x) / span;
              return Math.max(0.05, pts[i].speed + (pts[i + 1].speed - pts[i].speed) * f);
            }
          }
          return 1;
        };
        let total = 0;
        let partial = 0;
        for (let i = 1; i <= samples; i++) {
          const area = 0.5 * (sampleSpeed((i - 1) / samples) + sampleSpeed(i / samples)) / samples;
          total += area;
          if (i / samples <= t) partial += area;
          else if ((i - 1) / samples < t) partial += area * (t * samples - (i - 1));
        }
        raw = total > 1e-6 ? partial / total : t;
      }
      break;
    }
  }

  if (!Number.isFinite(raw)) return t;
  return s.mode === InterpolationMode.PRESET_STYLE_CURVE ? clamp(raw, -0.7, 1.7) : clamp(raw, 0, 1);
}

function ensureSorted(kfs: KeyframeData[]): KeyframeData[] {
  for (let i = 0; i < kfs.length - 1; i++) {
    if (kfs[i].timestampUs > kfs[i + 1].timestampUs) {
      return [...kfs].sort((a, b) => a.timestampUs - b.timestampUs);
    }
  }
  return kfs;
}

function findSegmentIndex(sorted: KeyframeData[], timestampUs: number): number {
  let lo = 0;
  let hi = sorted.length - 2;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (timestampUs < sorted[mid].timestampUs) hi = mid - 1;
    else if (timestampUs > sorted[mid + 1].timestampUs) lo = mid + 1;
    else return mid;
  }
  return clamp(lo, 0, sorted.length - 2);
}

export function evaluateTrackAt(
  track: KeyframeTrack | undefined,
  timestampUs: number,
  fallbackTransform: TransformState
): TransformState {
  if (!track || track.keyframes.length === 0) return fallbackTransform;
  const sorted = ensureSorted(track.keyframes);
  if (sorted.length === 1) return sorted[0].transform;
  if (timestampUs <= sorted[0].timestampUs) return sorted[0].transform;
  const last = sorted[sorted.length - 1];
  if (timestampUs >= last.timestampUs) return last.transform;

  const idx = findSegmentIndex(sorted, timestampUs);
  const a = sorted[idx];
  const b = sorted[idx + 1];
  if (timestampUs === a.timestampUs) return a.transform;
  if (timestampUs === b.timestampUs) return b.transform;

  const span = Math.max(1, b.timestampUs - a.timestampUs);
  const norm = clamp((timestampUs - a.timestampUs) / span, 0, 1);
  return interpolateTransform(a.transform, b.transform, evaluateSegmentProgress(norm, a));
}

export function findActiveSegment(
  track: KeyframeTrack | undefined,
  timestampUs: number
): [KeyframeData, KeyframeData] | null {
  if (!track || track.keyframes.length < 2) return null;
  const sorted = ensureSorted(track.keyframes);
  if (timestampUs <= sorted[0].timestampUs) return [sorted[0], sorted[1]];
  const last = sorted[sorted.length - 1];
  if (timestampUs >= last.timestampUs) return [sorted[sorted.length - 2], last];
  const idx = findSegmentIndex(sorted, timestampUs);
  return [sorted[idx], sorted[idx + 1]];
}
