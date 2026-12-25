import { ClipSpeedCurveData, ClipSpeedPoint, ClipSpeedPreset, uid } from '../types/editor';

export const MIN_SPEED = 0.1;
export const MAX_SPEED = 10.0;
const LOG_MIN = Math.log10(MIN_SPEED);
const LOG_MAX = Math.log10(MAX_SPEED);

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function speedToNormalizedY(speed: number): number {
  const s = clamp(Number.isFinite(speed) ? speed : 1, MIN_SPEED, MAX_SPEED);
  return clamp((Math.log10(s) - LOG_MIN) / (LOG_MAX - LOG_MIN), 0, 1);
}

export function normalizedYToSpeed(y: number): number {
  const ny = clamp(Number.isFinite(y) ? y : 0.5, 0, 1);
  return clamp(Math.pow(10, LOG_MIN + ny * (LOG_MAX - LOG_MIN)), MIN_SPEED, MAX_SPEED);
}

export const SPEED_RATE_PRESETS: ClipSpeedPreset[] = [
  ClipSpeedPreset.NONE,
  ClipSpeedPreset.MONTAGE,
  ClipSpeedPreset.HERO_TIME,
  ClipSpeedPreset.BULLET_TIME,
  ClipSpeedPreset.JUMP_CUT,
  ClipSpeedPreset.FAST_IN,
  ClipSpeedPreset.FAST_OUT
];

export const TIME_REMAP_PRESETS: ClipSpeedPreset[] = [
  ClipSpeedPreset.DIRECT,
  ClipSpeedPreset.REVERSE,
  ClipSpeedPreset.SMOOTH_REVERSE,
  ClipSpeedPreset.BOOMERANG,
  ClipSpeedPreset.PING_PONG,
  ClipSpeedPreset.REWIND,
  ClipSpeedPreset.SPEED_RAMP,
  ClipSpeedPreset.SLOW_DOWN,
  ClipSpeedPreset.SPEED_UP,
  ClipSpeedPreset.PULSE,
  ClipSpeedPreset.TIME_BULLET_TIME,
  ClipSpeedPreset.IMPACT,
  ClipSpeedPreset.REPLAY,
  ClipSpeedPreset.FREEZE_FRAME,
  ClipSpeedPreset.STUTTER
];

function makePt(
  x: number,
  speed: number,
  frameProgress: number | null = null,
  inDx = -0.06,
  inDy = 0,
  outDx = 0.06,
  outDy = 0
): ClipSpeedPoint {
  return {
    id: uid('sp'),
    x: clamp(x, 0, 1),
    speed: clamp(speed, MIN_SPEED, MAX_SPEED),
    frameProgress: frameProgress !== null ? clamp(frameProgress, 0, 1) : null,
    inTangentDx: inDx,
    inTangentDy: inDy,
    outTangentDx: outDx,
    outTangentDy: outDy,
    tangentLinked: true
  };
}

export function autoSmoothPoints(points: ClipSpeedPoint[], isTimeRemap: boolean): ClipSpeedPoint[] {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  return sorted.map((pt, i) => {
    const prev = i > 0 ? sorted[i - 1] : null;
    const next = i < sorted.length - 1 ? sorted[i + 1] : null;
    const getY = (p: ClipSpeedPoint) => (isTimeRemap ? p.frameProgress ?? p.x : speedToNormalizedY(p.speed));
    const py = getY(pt);
    let slope = 0;
    if (prev && next) {
      slope = (getY(next) - getY(prev)) / Math.max(next.x - prev.x, 1e-4);
    } else if (next) {
      slope = (getY(next) - py) / Math.max(next.x - pt.x, 1e-4);
    } else if (prev) {
      slope = (py - getY(prev)) / Math.max(pt.x - prev.x, 1e-4);
    }
    const leftSpan = prev ? (pt.x - prev.x) * 0.33 : 0.08;
    const rightSpan = next ? (next.x - pt.x) * 0.33 : 0.08;
    return {
      ...pt,
      inTangentDx: -leftSpan,
      inTangentDy: -slope * leftSpan,
      outTangentDx: rightSpan,
      outTangentDy: slope * rightSpan
    };
  });
}

export function buildSpeedRatePreset(preset: ClipSpeedPreset): ClipSpeedCurveData {
  let pts: ClipSpeedPoint[];
  switch (preset) {
    case ClipSpeedPreset.MONTAGE:
      pts = [makePt(0, 1.2), makePt(0.25, 0.9), makePt(0.5, 4.5), makePt(0.75, 0.8), makePt(1, 2.2)];
      break;
    case ClipSpeedPreset.HERO_TIME:
      pts = [makePt(0, 1.5), makePt(0.3, 4.8), makePt(0.55, 0.35), makePt(0.8, 4.2), makePt(1, 1.2)];
      break;
    case ClipSpeedPreset.BULLET_TIME:
      pts = [makePt(0, 2.2), makePt(0.35, 0.25), makePt(0.65, 0.25), makePt(1, 2.2)];
      break;
    case ClipSpeedPreset.JUMP_CUT:
      pts = [makePt(0, 1), makePt(0.22, 6), makePt(0.32, 0.5), makePt(0.55, 6), makePt(0.65, 0.5), makePt(1, 1)];
      break;
    case ClipSpeedPreset.FAST_IN:
      pts = [makePt(0, 6.0), makePt(0.35, 1.1), makePt(1, 1.0)];
      break;
    case ClipSpeedPreset.FAST_OUT:
      pts = [makePt(0, 1.0), makePt(0.65, 1.1), makePt(1, 6.0)];
      break;
    default:
      pts = [makePt(0, 1), makePt(1, 1)];
      break;
  }
  return {
    points: autoSmoothPoints(pts, false),
    preset,
    isTimeRemap: false,
    durationFactor: 1,
    baseTravel: 1,
    sourceTimePreset: null,
    smoothness: 0.7,
    turnPoint: 0.5,
    repeats: 3
  };
}

export function buildTimeRemapPreset(
  preset: ClipSpeedPreset,
  smoothness = 0.7,
  turnPoint = 0.5,
  repeats = 3,
  durationFactor = 1
): ClipSpeedCurveData {
  const tp = clamp(turnPoint, 0.1, 0.9);
  const r = clamp(Math.round(repeats), 1, 10);
  const sm = clamp(smoothness, 0, 1);
  let pts: ClipSpeedPoint[];

  switch (preset) {
    case ClipSpeedPreset.REVERSE:
      pts = [makePt(0, 1, 1), makePt(1, 1, 0)];
      break;
    case ClipSpeedPreset.SMOOTH_REVERSE:
      pts = [makePt(0, 1, 1), makePt(0.25, 1, 0.85), makePt(0.75, 1, 0.15), makePt(1, 1, 0)];
      break;
    case ClipSpeedPreset.BOOMERANG:
      pts = [makePt(0, 1, 0), makePt(tp, 1, 1), makePt(1, 1, 0)];
      break;
    case ClipSpeedPreset.PING_PONG: {
      pts = [];
      const steps = r * 2;
      for (let i = 0; i <= steps; i++) {
        pts.push(makePt(i / steps, 1, i % 2 === 0 ? 0 : 1));
      }
      break;
    }
    case ClipSpeedPreset.REWIND:
      pts = [makePt(0, 1, 0), makePt(0.55, 1, 1), makePt(0.8, 1, 0), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.SPEED_RAMP:
      pts = [makePt(0, 1, 0), makePt(tp * 0.65, 1, 0.2), makePt(tp + (1 - tp) * 0.35, 1, 0.8), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.SLOW_DOWN:
      pts = [makePt(0, 1, 0), makePt(0.4, 1, 0.72), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.SPEED_UP:
      pts = [makePt(0, 1, 0), makePt(0.6, 1, 0.28), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.PULSE: {
      pts = [makePt(0, 1, 0)];
      for (let i = 1; i <= r; i++) {
        const base = i / (r + 1);
        pts.push(makePt(clamp(base - 0.05, 0.01, 0.99), 1, clamp(base + 0.12, 0, 1)));
        pts.push(makePt(clamp(base + 0.05, 0.01, 0.99), 1, clamp(base - 0.04, 0, 1)));
      }
      pts.push(makePt(1, 1, 1));
      break;
    }
    case ClipSpeedPreset.TIME_BULLET_TIME:
      pts = [makePt(0, 1, 0), makePt(0.3, 1, 0.42), makePt(0.7, 1, 0.58), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.IMPACT:
      pts = [makePt(0, 1, 0), makePt(tp * 0.7, 1, 0.65), makePt(tp, 1, 0.45), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.REPLAY:
      pts = [makePt(0, 1, 0), makePt(0.42, 1, 0.58), makePt(0.55, 1, 0.28), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.FREEZE_FRAME:
      pts = [makePt(0, 1, 0), makePt(clamp(tp - 0.12, 0.05, 0.9), 1, tp), makePt(clamp(tp + 0.16, 0.1, 0.95), 1, tp), makePt(1, 1, 1)];
      break;
    case ClipSpeedPreset.STUTTER: {
      pts = [];
      const steps = Math.max(2, r * 2);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const back = i % 2 === 1 ? -0.08 : 0;
        pts.push(makePt(u, 1, clamp(u + back, 0, 1)));
      }
      break;
    }
    default:
      pts = [makePt(0, 1, 0), makePt(1, 1, 1)];
      break;
  }

  const smoothed = sm > 0.05 ? autoSmoothPoints(pts, true).map((pt) => ({
    ...pt,
    inTangentDx: pt.inTangentDx * sm,
    inTangentDy: pt.inTangentDy * sm,
    outTangentDx: pt.outTangentDx * sm,
    outTangentDy: pt.outTangentDy * sm
  })) : pts.map((pt) => ({ ...pt, inTangentDx: 0, inTangentDy: 0, outTangentDx: 0, outTangentDy: 0 }));

  return {
    points: smoothed,
    preset,
    isTimeRemap: true,
    durationFactor: clamp(durationFactor, 0.25, 4),
    baseTravel: 1,
    sourceTimePreset: preset,
    smoothness: sm,
    turnPoint: tp,
    repeats: r
  };
}

function evalCubic1D(u: number, p0: number, p1: number, p2: number, p3: number): number {
  const inv = 1 - u;
  return inv * inv * inv * p0 + 3 * inv * inv * u * p1 + 3 * inv * u * u * p2 + u * u * u * p3;
}

export function evaluateCurveYAt(curve: ClipSpeedCurveData, x: number): number {
  const pts = [...curve.points].sort((a, b) => a.x - b.x);
  if (pts.length === 0) return curve.isTimeRemap ? x : speedToNormalizedY(1);
  if (pts.length === 1) return curve.isTimeRemap ? pts[0].frameProgress ?? pts[0].x : speedToNormalizedY(pts[0].speed);

  const tx = clamp(Number.isFinite(x) ? x : 0, 0, 1);
  const getY = (p: ClipSpeedPoint) => (curve.isTimeRemap ? p.frameProgress ?? p.x : speedToNormalizedY(p.speed));
  if (tx <= pts[0].x) return getY(pts[0]);
  if (tx >= pts[pts.length - 1].x) return getY(pts[pts.length - 1]);

  let i = 0;
  for (; i < pts.length - 1; i++) {
    if (tx <= pts[i + 1].x) break;
  }
  const a = pts[i];
  const b = pts[i + 1];
  const p0x = a.x;
  const p0y = getY(a);
  const p3x = b.x;
  const p3y = getY(b);
  const span = Math.max(p3x - p0x, 1e-6);
  const p1x = clamp(p0x + a.outTangentDx, p0x, p3x);
  const p1y = p0y + a.outTangentDy;
  const p2x = clamp(p3x + b.inTangentDx, p0x, p3x);
  const p2y = p3y + b.inTangentDy;

  let lo = 0;
  let hi = 1;
  let u = (tx - p0x) / span;
  for (let iter = 0; iter < 18; iter++) {
    const mid = (lo + hi) * 0.5;
    const cx = evalCubic1D(mid, p0x, p1x, p2x, p3x);
    if (cx < tx) lo = mid;
    else hi = mid;
    u = mid;
  }
  return clamp(evalCubic1D(u, p0y, p1y, p2y, p3y), 0, 1);
}

export function evaluateSpeedAt(curve: ClipSpeedCurveData, x: number): number {
  if (curve.isTimeRemap) {
    const eps = 0.005;
    const y0 = evaluateCurveYAt(curve, Math.max(0, x - eps));
    const y1 = evaluateCurveYAt(curve, Math.min(1, x + eps));
    const dx = Math.max(1e-4, Math.min(1, x + eps) - Math.max(0, x - eps));
    return (y1 - y0) / dx;
  }
  return normalizedYToSpeed(evaluateCurveYAt(curve, x));
}

export function evaluateSourceProgressAt(curve: ClipSpeedCurveData, normalizedTime: number): number {
  const t = clamp(Number.isFinite(normalizedTime) ? normalizedTime : 0, 0, 1);
  if (curve.isTimeRemap) {
    return evaluateCurveYAt(curve, t);
  }
  const samples = 48;
  let total = 0;
  let partial = 0;
  const targetStep = t * samples;
  let prev = evaluateSpeedAt(curve, 0);
  for (let i = 1; i <= samples; i++) {
    const curr = evaluateSpeedAt(curve, i / samples);
    const trap = 0.5 * (prev + curr) / samples;
    total += trap;
    if (i <= targetStep) {
      partial += trap;
    } else if (i - 1 < targetStep) {
      partial += trap * (targetStep - (i - 1));
    }
    prev = curr;
  }
  return total > 1e-6 ? clamp(partial / total, 0, 1) : t;
}

export function computeCurveDurationMultiplier(curve: ClipSpeedCurveData): number {
  if (curve.isTimeRemap) return clamp(curve.durationFactor || 1, 0.25, 4);
  const samples = 48;
  let avg = 0;
  for (let i = 0; i <= samples; i++) {
    avg += evaluateSpeedAt(curve, i / samples);
  }
  avg /= samples + 1;
  return clamp(1 / Math.max(avg, 0.1), 0.1, 10);
}
