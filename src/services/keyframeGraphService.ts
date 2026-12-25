import {
  BezierControlPoint,
  BounceCurveData,
  DEFAULT_PRESET_HANDLES,
  GraphKeyframePoint,
  KeyframeGraphTab,
  LineCurveData,
  PresetStyleCurveData,
  StepCurveData,
  uid
} from '../types/editor';

export const MIN_BOUNCE_X = 0.02;
export const MAX_BOUNCE_X = 0.98;
export const MIN_STEP_COUNT = 1;
export const MAX_STEP_COUNT = 20;
export const MIN_POINT_GAP = 0.04;
export const DEFAULT_CORNER_RX = 0.055;
export const DEFAULT_CORNER_RY = 0.085;

const MAX_BOUNCES = 96;
const BOUNCE_NEGLIGIBLE_DEPTH = 1e-4;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function sanitizeBounce(data: BounceCurveData): BounceCurveData {
  return {
    handleX: Number.isFinite(data.handleX) ? clamp(data.handleX, MIN_BOUNCE_X, MAX_BOUNCE_X) : 0.25,
    handleY: Number.isFinite(data.handleY) ? clamp(data.handleY, 0, 1) : 0.25
  };
}

export function sanitizeStep(data: StepCurveData): StepCurveData {
  return {
    stepCount: clamp(Math.round(data.stepCount), MIN_STEP_COUNT, MAX_STEP_COUNT),
    rampSmoothness: Number.isFinite(data.rampSmoothness) ? clamp(data.rampSmoothness, 0, 1) : 0,
    strength: Number.isFinite(data.strength) ? clamp(data.strength, 0, 1) : 1
  };
}

export function projectToRoundedRectPerimeter(
  x: number,
  y: number,
  cornerRx = DEFAULT_CORNER_RX,
  cornerRy = DEFAULT_CORNER_RY
): BezierControlPoint {
  const rx = clamp(Number.isFinite(cornerRx) ? cornerRx : DEFAULT_CORNER_RX, 0, 0.45);
  const ry = clamp(Number.isFinite(cornerRy) ? cornerRy : DEFAULT_CORNER_RY, 0, 0.45);
  const px = clamp(Number.isFinite(x) ? x : 0, 0, 1);
  const py = clamp(Number.isFinite(y) ? y : 0.5, 0, 1);

  const inCornerX = px < rx || px > 1 - rx;
  const inCornerY = py < ry || py > 1 - ry;
  if (rx > 1e-4 && ry > 1e-4 && inCornerX && inCornerY) {
    const isLeft = px < 0.5;
    const isBottom = py < 0.5;
    const cx = isLeft ? rx : 1 - rx;
    const cy = isBottom ? ry : 1 - ry;
    const signX = isLeft ? -1 : 1;
    const signY = isBottom ? -1 : 1;

    const ux = Math.abs((px - cx) / rx);
    const uy = Math.abs((py - cy) / ry);
    const len = Math.hypot(ux, uy);
    const nx = len < 1e-6 ? Math.SQRT1_2 : ux / len;
    const ny = len < 1e-6 ? Math.SQRT1_2 : uy / len;
    return {
      x: clamp(cx + signX * nx * rx, 0, 1),
      y: clamp(cy + signY * ny * ry, 0, 1)
    };
  }

  const dLeft = Math.abs(px);
  const dRight = Math.abs(1 - px);
  const dBottom = Math.abs(py);
  const dTop = Math.abs(1 - py);
  const minDist = Math.min(dLeft, dRight, dBottom, dTop);

  if (minDist === dLeft) return { x: 0, y: clamp(py, ry, 1 - ry) };
  if (minDist === dRight) return { x: 1, y: clamp(py, ry, 1 - ry) };
  if (minDist === dBottom) return { x: clamp(px, rx, 1 - rx), y: 0 };
  return { x: clamp(px, rx, 1 - rx), y: 1 };
}

export function sanitizeLine(data: LineCurveData): LineCurveData {
  return {
    point1: projectToRoundedRectPerimeter(data.point1.x, data.point1.y),
    point2: projectToRoundedRectPerimeter(data.point2.x, data.point2.y)
  };
}

export function evaluateLineDouble(normalizedTime: number, rawData: LineCurveData): number {
  const t = Number.isFinite(normalizedTime) ? clamp(normalizedTime, 0, 1) : 0;
  const p1x = clamp(rawData.point1.x, 0, 1);
  const p1y = clamp(rawData.point1.y, 0, 1);
  const p2x = clamp(rawData.point2.x, 0, 1);
  const p2y = clamp(rawData.point2.y, 0, 1);
  const [ax, ay, bx, by] = p1x <= p2x ? [p1x, p1y, p2x, p2y] : [p2x, p2y, p1x, p1y];
  const span = bx - ax;
  if (span < 1e-4) return t < ax ? ay : by;
  if (t <= ax) return ay;
  if (t >= bx) return by;
  const u = clamp((t - ax) / span, 0, 1);
  const y = ay + (by - ay) * u;
  return Number.isFinite(y) ? clamp(y, 0, 1) : ay;
}

export function findCustomPointNear(
  points: GraphKeyframePoint[],
  x: number,
  toleranceX = 0.045
): GraphKeyframePoint | null {
  let best: GraphKeyframePoint | null = null;
  let bestDist = Infinity;
  for (const pt of points) {
    const d = Math.abs(pt.x - x);
    if (d < bestDist) {
      bestDist = d;
      best = pt;
    }
  }
  return best && bestDist <= toleranceX ? best : null;
}

export function addOrUpdateCustomPoint(
  points: GraphKeyframePoint[],
  x: number,
  y: number
): { points: GraphKeyframePoint[]; selectedId: string } {
  const cx = clamp(Number.isFinite(x) ? x : 0.5, MIN_POINT_GAP, 1 - MIN_POINT_GAP);
  const cy = clamp(Number.isFinite(y) ? y : 0.5, 0, 1);
  const existing = findCustomPointNear(points, cx, MIN_POINT_GAP * 0.9);
  if (existing) {
    return {
      points: points.map((p) => (p.id === existing.id ? { ...p, y: cy } : p)),
      selectedId: existing.id
    };
  }
  const id = uid('gp');
  const next = [...points, { id, x: cx, y: cy }].sort((a, b) => a.x - b.x);
  return { points: next, selectedId: id };
}

export function moveCustomPoint(
  points: GraphKeyframePoint[],
  pointId: string,
  newX: number,
  newY: number
): GraphKeyframePoint[] {
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const idx = sorted.findIndex((p) => p.id === pointId);
  if (idx === -1) return points;
  const minX = idx === 0 ? MIN_POINT_GAP : sorted[idx - 1].x + MIN_POINT_GAP;
  const maxX = idx === sorted.length - 1 ? 1 - MIN_POINT_GAP : sorted[idx + 1].x - MIN_POINT_GAP;
  const cx = minX <= maxX ? clamp(Number.isFinite(newX) ? newX : sorted[idx].x, minX, maxX) : sorted[idx].x;
  const cy = clamp(Number.isFinite(newY) ? newY : sorted[idx].y, 0, 1);
  sorted[idx] = { ...sorted[idx], x: cx, y: cy };
  return sorted;
}

function evalMonotoneHermite(t: number, xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return ys[0] ?? t;
  if (t <= xs[0]) return ys[0];
  if (t >= xs[n - 1]) return ys[n - 1];

  const delta: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    delta[i] = (ys[i + 1] - ys[i]) / Math.max(xs[i + 1] - xs[i], 1e-9);
  }
  const m: number[] = new Array(n);
  m[0] = delta[0];
  m[n - 1] = delta[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = delta[i - 1] * delta[i] <= 0 ? 0 : (delta[i - 1] + delta[i]) * 0.5;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(delta[i]) < 1e-12) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / delta[i];
      const b = m[i + 1] / delta[i];
      const sumSq = a * a + b * b;
      if (sumSq > 9) {
        const tau = 3 / Math.sqrt(sumSq);
        m[i] = tau * a * delta[i];
        m[i + 1] = tau * b * delta[i];
      }
    }
  }

  let lo = 0;
  let hi = n - 2;
  let seg = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (t < xs[mid]) hi = mid - 1;
    else if (t > xs[mid + 1]) lo = mid + 1;
    else {
      seg = mid;
      break;
    }
  }
  const h = Math.max(xs[seg + 1] - xs[seg], 1e-9);
  const s = clamp((t - xs[seg]) / h, 0, 1);
  const s2 = s * s;
  const s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * ys[seg] + (s3 - 2 * s2 + s) * h * m[seg] + (-2 * s3 + 3 * s2) * ys[seg + 1] + (s3 - s2) * h * m[seg + 1];
}

export function evaluateCustomPointsDouble(
  normalizedTime: number,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  customPoints: GraphKeyframePoint[]
): number {
  const t = Number.isFinite(normalizedTime) ? clamp(normalizedTime, 0, 1) : 0;
  const [sx, sy, ex, ey] = startX <= endX ? [startX, startY, endX, endY] : [endX, endY, startX, startY];
  const inner = customPoints
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > sx + 1e-3 && p.x < ex - 1e-3)
    .sort((a, b) => a.x - b.x);
  const xs = [clamp(sx, 0, 1), ...inner.map((p) => clamp(p.x, 0, 1)), clamp(ex, 0, 1)];
  const ys = [clamp(sy, 0, 1), ...inner.map((p) => clamp(p.y, 0, 1)), clamp(ey, 0, 1)];
  const y = evalMonotoneHermite(t, xs, ys);
  return Number.isFinite(y) ? clamp(y, 0, 1) : sy;
}

export function evaluateWithOffsetPointsDouble(
  normalizedTime: number,
  points: GraphKeyframePoint[],
  baseEvaluator: (u: number) => number
): number {
  const t = Number.isFinite(normalizedTime) ? clamp(normalizedTime, 0, 1) : 0;
  const rawBase = baseEvaluator(t);
  const baseVal = Number.isFinite(rawBase) ? clamp(rawBase, 0, 1) : t;
  if (!points || points.length === 0 || t <= 0 || t >= 1) return baseVal;

  const inner = points
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x > 1e-3 && p.x < 1 - 1e-3)
    .sort((a, b) => a.x - b.x);
  if (inner.length === 0) return baseVal;

  const xs = [0, ...inner.map((p) => clamp(p.x, 0, 1)), 1];
  const ys = [
    0,
    ...inner.map((p) => {
      const px = clamp(p.x, 0, 1);
      const py = clamp(p.y, 0, 1);
      const b = baseEvaluator(px);
      return py - (Number.isFinite(b) ? clamp(b, 0, 1) : px);
    }),
    0
  ];
  const offset = evalMonotoneHermite(t, xs, ys);
  const combined = baseVal + (Number.isFinite(offset) ? offset : 0);
  return Number.isFinite(combined) ? clamp(combined, 0, 1) : baseVal;
}

export function evaluateLineCurveProgressDouble(
  normalizedTime: number,
  rawData: LineCurveData,
  customPoints: GraphKeyframePoint[] = []
): number {
  if (!Number.isFinite(normalizedTime) || normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;

  const samples = 64;
  const floorWeight = 0.02;
  const weights: number[] = new Array(samples + 1);
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const h = customPoints.length > 0
      ? evaluateCustomPointsDouble(u, rawData.point1.x, rawData.point1.y, rawData.point2.x, rawData.point2.y, customPoints)
      : evaluateLineDouble(u, rawData);
    weights[i] = Math.max(floorWeight, Number.isFinite(h) ? clamp(h, 0, 1) : 0.5);
  }

  const cum: number[] = new Array(samples + 1);
  cum[0] = 0;
  for (let i = 1; i <= samples; i++) {
    cum[i] = cum[i - 1] + 0.5 * (weights[i - 1] + weights[i]);
  }
  const total = cum[samples];
  if (total <= 1e-9 || !Number.isFinite(total)) return normalizedTime;

  const scaled = normalizedTime * samples;
  const idx = clamp(Math.floor(scaled), 0, samples - 1);
  const frac = clamp(scaled - idx, 0, 1);
  return clamp((cum[idx] + (cum[idx + 1] - cum[idx]) * frac) / total, 0, 1);
}

export function evaluateBounceDouble(normalizedTime: number, rawData: BounceCurveData): number {
  if (!Number.isFinite(normalizedTime) || normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;

  const data = sanitizeBounce(rawData);
  const hx = data.handleX;
  const hy = data.handleY;
  const restitution = clamp(1 - hy, 0, 1);

  if (restitution < 0.005) {
    const riseEnd = Math.max(hx * 0.5, 0.01);
    if (normalizedTime >= riseEnd) return 1;
    const u = clamp(normalizedTime / riseEnd, 0, 1);
    return u * u;
  }

  let tStart = 0;
  let depthStart = 1;

  for (let k = 0; k < MAX_BOUNCES; k++) {
    const depthEnd = restitution >= 0.995 ? 1 : depthStart * restitution;
    const period = restitution >= 0.995 ? hx : Math.max(hx * Math.pow(restitution, k * 0.42), 0.018);
    const tEnd = tStart + period;
    const tPeak = tStart + period * 0.5;

    if (normalizedTime <= tEnd || k === MAX_BOUNCES - 1) {
      const half = Math.max(period * 0.5, 1e-9);
      let value: number;
      if (normalizedTime <= tPeak) {
        const u = clamp((normalizedTime - tStart) / half, 0, 1);
        value = 1 - depthStart + depthStart * (u * u);
      } else {
        const u = clamp((normalizedTime - tPeak) / half, 0, 1);
        const inv = 1 - u;
        value = 1 - depthEnd + depthEnd * (inv * inv);
      }
      return Number.isFinite(value) ? clamp(value, 0, 1) : 1;
    }

    if (depthEnd < BOUNCE_NEGLIGIBLE_DEPTH) return 1;
    tStart = tEnd;
    depthStart = depthEnd;
    if (tStart >= 1) return 1;
  }
  return 1;
}

export function evaluateStepDouble(normalizedTime: number, rawData: StepCurveData): number {
  if (!Number.isFinite(normalizedTime) || normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;

  const data = sanitizeStep(rawData);
  const n = data.stepCount;
  const ramp = data.rampSmoothness;
  const strength = data.strength;

  const scaled = normalizedTime * n;
  const idx = clamp(Math.floor(scaled), 0, n - 1);
  const local = clamp(scaled - idx, 0, 1);

  const baseY = idx / n;
  const stepH = 1 / n;

  let steppedLocal = 0;
  if (ramp <= 0.005) {
    steppedLocal = 0;
  } else if (ramp >= 0.995) {
    steppedLocal = clamp(local - (Math.sin(2 * Math.PI * local) / (2 * Math.PI)) * 0.45, 0, 1);
  } else {
    const rampStart = 1 - ramp;
    if (local > rampStart) {
      const u = clamp((local - rampStart) / ramp, 0, 1);
      steppedLocal = u * u * (3 - 2 * u);
    }
  }

  const pureStep = clamp(baseY + stepH * steppedLocal, 0, 1);
  const blended = normalizedTime + (pureStep - normalizedTime) * strength;
  return Number.isFinite(blended) ? clamp(blended, 0, 1) : normalizedTime;
}

export function isOvershootPresetStyle(tab: KeyframeGraphTab): boolean {
  return [
    KeyframeGraphTab.BACK_OUT,
    KeyframeGraphTab.BACK_IN,
    KeyframeGraphTab.BACK_IN_OUT,
    KeyframeGraphTab.ELASTIC_OUT,
    KeyframeGraphTab.ELASTIC_IN,
    KeyframeGraphTab.STUTTER_2,
    KeyframeGraphTab.STUTTER_3,
    KeyframeGraphTab.DAMP_1,
    KeyframeGraphTab.DAMP_2,
    KeyframeGraphTab.DAMP_3,
    KeyframeGraphTab.DAMP_4,
    KeyframeGraphTab.DAMP_5,
    KeyframeGraphTab.DAMP_6
  ].includes(tab);
}

export function getDefaultPresetHandle(tab: KeyframeGraphTab): BezierControlPoint {
  return DEFAULT_PRESET_HANDLES[tab] ?? { x: 0.5, y: 0.5 };
}

function backOutPeakY(s: number): number {
  return 1 + (4 * s * s * s) / (27 * (s + 1) * (s + 1));
}

function backOutPeakX(s: number): number {
  return clamp(1 - (2 * s) / (3 * (s + 1)), 0.38, 0.86);
}

function solveBackOutOvershoot(targetPeakY: number): number {
  const target = clamp(targetPeakY, 1.004, 1.62);
  let lo = 0.4;
  let hi = 5.8;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) * 0.5;
    if (backOutPeakY(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) * 0.5;
}

function backInOutPeakY(k: number): number {
  return 0.5 + 0.5 * backOutPeakY(k);
}

function backInOutPeakX(k: number): number {
  return clamp(0.5 + 0.5 * backOutPeakX(k), 0.69, 0.9);
}

function solveBackInOutOvershoot(targetPeakY: number): number {
  const target = clamp(targetPeakY, 1.005, 1.56);
  let lo = 0.48;
  let hi = 8.4;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) * 0.5;
    if (backInOutPeakY(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) * 0.5;
}

function evalElasticOutDouble(t: number, hx: number, hy: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const amp = clamp(hy - 1, 0.02, 0.7);
  const envAtPeak = Math.max(1 - hx * hx, 0.05);
  const ratio = clamp(amp / envAtPeak, 0.01, 0.999);
  const decay = clamp(-Math.log(ratio) / hx, 0.01, 32);
  const value = 1 - (1 - t * t) * Math.exp(-decay * t) * Math.cos((Math.PI * t) / hx);
  return Number.isFinite(value) ? value : t;
}

function evalDampDouble(t: number, cycles: number, hx: number, hy: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const safeHx = clamp(hx, 0.05, 0.35);
  const amp = clamp(hy - 1, 0.05, 0.56);
  if (t <= safeHx) {
    const u = clamp(t / safeHx, 0, 1);
    const rise = Math.sin(u * Math.PI * 0.5);
    const smoothU = u * u * (3 - 2 * u);
    const v = rise + amp * smoothU * rise;
    return Number.isFinite(v) ? v : t;
  }
  const tailU = clamp((t - safeHx) / Math.max(1 - safeHx, 1e-4), 0, 1);
  const phase = Math.PI * 0.5 + tailU * (cycles * 2 * Math.PI);
  const decayRate = 1.65 + (cycles - 1) * 0.08;
  const env = Math.exp(-decayRate * tailU) * (1 - tailU * tailU);
  const v = 1 + amp * env * Math.sin(phase);
  return Number.isFinite(v) ? v : t;
}

export function sanitizePresetStyleCurve(data: PresetStyleCurveData): PresetStyleCurveData {
  const isBase = [KeyframeGraphTab.LINE, KeyframeGraphTab.BEZIER, KeyframeGraphTab.BOUNCE, KeyframeGraphTab.STEP].includes(data.style);
  const style = isBase ? KeyframeGraphTab.EASE_IN : data.style;
  const def = getDefaultPresetHandle(style);
  const rawX = Number.isFinite(data.handleX) ? data.handleX : def.x;
  const rawY = Number.isFinite(data.handleY) ? data.handleY : def.y;

  switch (style) {
    case KeyframeGraphTab.EASE_IN:
    case KeyframeGraphTab.CUBIC_IN:
    case KeyframeGraphTab.QUART_IN:
    case KeyframeGraphTab.CIRC_IN:
      return { style, handleX: 0.5, handleY: clamp(rawY, 0.004, 0.5) };
    case KeyframeGraphTab.EASE_OUT:
    case KeyframeGraphTab.CUBIC_OUT:
    case KeyframeGraphTab.QUART_OUT:
    case KeyframeGraphTab.CIRC_OUT:
      return { style, handleX: 0.5, handleY: clamp(rawY, 0.5, 0.996) };
    case KeyframeGraphTab.EASE_IN_OUT:
    case KeyframeGraphTab.CUBIC:
    case KeyframeGraphTab.QUART:
    case KeyframeGraphTab.CIRC:
      return { style, handleX: 0.25, handleY: clamp(rawY, 0.003, 0.25) };
    case KeyframeGraphTab.EASE_OUT_IN:
      return { style, handleX: 0.25, handleY: clamp(rawY, 0.25, 0.497) };
    case KeyframeGraphTab.BACK_OUT: {
      const s = solveBackOutOvershoot(rawY);
      return { style, handleX: backOutPeakX(s), handleY: backOutPeakY(s) };
    }
    case KeyframeGraphTab.BACK_IN_OUT: {
      const k = solveBackInOutOvershoot(rawY);
      return { style, handleX: backInOutPeakX(k), handleY: backInOutPeakY(k) };
    }
    case KeyframeGraphTab.BACK_IN: {
      const s = solveBackOutOvershoot(1 - rawY);
      return { style, handleX: 1 - backOutPeakX(s), handleY: 1 - backOutPeakY(s) };
    }
    case KeyframeGraphTab.ELASTIC_OUT:
      return { style, handleX: clamp(rawX, 0.08, 0.52), handleY: clamp(rawY, 1.03, 1.62) };
    case KeyframeGraphTab.ELASTIC_IN:
      return { style, handleX: clamp(rawX, 0.48, 0.92), handleY: clamp(rawY, -0.62, -0.03) };
    case KeyframeGraphTab.BOUNCE_IN:
      return { style, handleX: clamp(rawX, 0.08, 0.94), handleY: clamp(rawY, 0.02, 0.96) };
    case KeyframeGraphTab.STUTTER_1:
    case KeyframeGraphTab.STUTTER_2:
      return { style, handleX: 0.25, handleY: clamp(rawY, 0.28, 1.05) };
    case KeyframeGraphTab.STUTTER_3:
      return { style, handleX: 0.17, handleY: clamp(rawY, 0.25, 1.02) };
    case KeyframeGraphTab.DAMP_1:
    case KeyframeGraphTab.DAMP_2:
    case KeyframeGraphTab.DAMP_3:
    case KeyframeGraphTab.DAMP_4:
    case KeyframeGraphTab.DAMP_5:
    case KeyframeGraphTab.DAMP_6:
      return { style, handleX: clamp(rawX, 0.05, 0.35), handleY: clamp(rawY, 1.06, 1.56) };
    default:
      return { style, handleX: def.x, handleY: def.y };
  }
}

export function evaluatePresetStyleDouble(normalizedTime: number, rawData: PresetStyleCurveData): number {
  if (!Number.isFinite(normalizedTime) || normalizedTime <= 0) return 0;
  if (normalizedTime >= 1) return 1;
  const t = clamp(normalizedTime, 0, 1);
  const data = sanitizePresetStyleCurve(rawData);
  const hx = data.handleX;
  const hy = data.handleY;

  let res = t;
  switch (data.style) {
    case KeyframeGraphTab.EASE_IN:
    case KeyframeGraphTab.CUBIC_IN:
    case KeyframeGraphTab.QUART_IN: {
      if (hy >= 0.499) res = t;
      else {
        const p = clamp(Math.log(Math.max(hy, 1e-4)) / Math.log(0.5), 1, 16);
        res = Math.pow(t, p);
      }
      break;
    }
    case KeyframeGraphTab.EASE_OUT:
    case KeyframeGraphTab.CUBIC_OUT:
    case KeyframeGraphTab.QUART_OUT: {
      if (hy <= 0.501) res = t;
      else {
        const p = clamp(Math.log(Math.max(1 - hy, 1e-4)) / Math.log(0.5), 1, 16);
        res = 1 - Math.pow(1 - t, p);
      }
      break;
    }
    case KeyframeGraphTab.EASE_IN_OUT:
    case KeyframeGraphTab.CUBIC:
    case KeyframeGraphTab.QUART: {
      if (hy >= 0.249) res = t;
      else {
        const p = clamp(Math.log(Math.max(2 * hy, 1e-4)) / Math.log(0.5), 1, 16);
        res = t <= 0.5 ? 0.5 * Math.pow(2 * t, p) : 1 - 0.5 * Math.pow(2 * (1 - t), p);
      }
      break;
    }
    case KeyframeGraphTab.EASE_OUT_IN: {
      if (hy <= 0.251) res = t;
      else {
        const p = clamp(Math.log(Math.max(1 - 2 * hy, 1e-4)) / Math.log(0.5), 1, 16);
        res = t <= 0.5 ? 0.5 * (1 - Math.pow(1 - 2 * t, p)) : 0.5 + 0.5 * Math.pow(2 * t - 1, p);
      }
      break;
    }
    case KeyframeGraphTab.BACK_OUT: {
      const s = solveBackOutOvershoot(hy);
      const u = t - 1;
      res = 1 + (s + 1) * u * u * u + s * u * u;
      break;
    }
    case KeyframeGraphTab.BACK_IN_OUT: {
      const k = solveBackInOutOvershoot(hy);
      if (t < 0.5) {
        const u = 2 * t;
        res = 0.5 * (u * u * ((k + 1) * u - k));
      } else {
        const u = 2 * t - 2;
        res = 0.5 * (u * u * ((k + 1) * u + k) + 2);
      }
      break;
    }
    case KeyframeGraphTab.BACK_IN: {
      const s = solveBackOutOvershoot(1 - hy);
      const u = 1 - t - 1;
      res = 1 - (1 + (s + 1) * u * u * u + s * u * u);
      break;
    }
    case KeyframeGraphTab.ELASTIC_OUT:
      res = evalElasticOutDouble(t, hx, hy);
      break;
    case KeyframeGraphTab.ELASTIC_IN:
      res = 1 - evalElasticOutDouble(1 - t, clamp(1 - hx, 0.08, 0.52), clamp(1 - hy, 1.03, 1.62));
      break;
    case KeyframeGraphTab.BOUNCE_IN:
      res = clamp(1 - evaluateBounceDouble(1 - t, { handleX: clamp(1 - hx, MIN_BOUNCE_X, MAX_BOUNCE_X), handleY: clamp(1 - hy, 0, 1) }), 0, 1);
      break;
    case KeyframeGraphTab.CIRC: {
      const base = t < 0.5
        ? (1 - Math.sqrt(Math.max(1 - (2 * t) * (2 * t), 0))) * 0.5
        : (Math.sqrt(Math.max(1 - (-2 * t + 2) * (-2 * t + 2), 0)) + 1) * 0.5;
      const baseQ = (1 - Math.sqrt(0.75)) * 0.5;
      const gamma = clamp(Math.log(Math.max(2 * hy, 1e-4)) / Math.log(2 * baseQ), 0.25, 4);
      res = t <= 0.5 ? 0.5 * Math.pow(2 * base, gamma) : 1 - 0.5 * Math.pow(2 * (1 - base), gamma);
      break;
    }
    case KeyframeGraphTab.CIRC_IN: {
      const base = 1 - Math.sqrt(Math.max(1 - t * t, 0));
      const baseHalf = 1 - Math.sqrt(0.75);
      const gamma = clamp(Math.log(Math.max(hy, 1e-4)) / Math.log(baseHalf), 0.25, 4);
      res = Math.pow(base, gamma);
      break;
    }
    case KeyframeGraphTab.CIRC_OUT: {
      const u = t - 1;
      const base = Math.sqrt(Math.max(1 - u * u, 0));
      const baseHalf = Math.sqrt(0.75);
      const gamma = clamp(Math.log(Math.max(1 - hy, 1e-4)) / Math.log(1 - baseHalf), 0.25, 4);
      res = 1 - Math.pow(1 - base, gamma);
      break;
    }
    case KeyframeGraphTab.STUTTER_1:
    case KeyframeGraphTab.STUTTER_2:
      res = t + clamp(hy - 0.25, 0.03, 0.8) * Math.sin(2 * Math.PI * t);
      break;
    case KeyframeGraphTab.STUTTER_3:
      res = t + clamp(hy - 0.17, 0.08, 0.85) * Math.sin(3 * Math.PI * t);
      break;
    case KeyframeGraphTab.DAMP_1:
      res = evalDampDouble(t, 1.5, hx, hy);
      break;
    case KeyframeGraphTab.DAMP_2:
      res = evalDampDouble(t, 2.5, hx, hy);
      break;
    case KeyframeGraphTab.DAMP_3:
      res = evalDampDouble(t, 3.5, hx, hy);
      break;
    case KeyframeGraphTab.DAMP_4:
      res = evalDampDouble(t, 4.5, hx, hy);
      break;
    case KeyframeGraphTab.DAMP_5:
      res = evalDampDouble(t, 5.5, hx, hy);
      break;
    case KeyframeGraphTab.DAMP_6:
      res = evalDampDouble(t, 6.5, hx, hy);
      break;
  }
  return Number.isFinite(res) ? res : t;
}
