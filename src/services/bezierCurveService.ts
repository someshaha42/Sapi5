import { BezierCurveData, CurveEvaluationResult, CurvePreset } from '../types/editor';

export interface BezierDoubleResult {
  normalizedTime: number;
  solvedU: number;
  progress: number;
  velocity: number;
}

const NEWTON_ITERATIONS = 10;
const BINARY_ITERATIONS = 48;
const EPSILON_X = 1e-10;
const EPSILON_U = 1e-12;
const MIN_DERIVATIVE = 1e-12;

function sanitize(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function presetBezierCurve(preset: CurvePreset): BezierCurveData {
  switch (preset) {
    case CurvePreset.LINEAR:
      return { controlPoint1: { x: 0.25, y: 0.25 }, controlPoint2: { x: 0.75, y: 0.75 } };
    case CurvePreset.EASE_IN:
      return { controlPoint1: { x: 0.42, y: 0 }, controlPoint2: { x: 1, y: 1 } };
    case CurvePreset.EASE_OUT:
      return { controlPoint1: { x: 0, y: 0 }, controlPoint2: { x: 0.58, y: 1 } };
    case CurvePreset.EASE_IN_OUT:
      return { controlPoint1: { x: 0.42, y: 0 }, controlPoint2: { x: 0.58, y: 1 } };
    case CurvePreset.CUSTOM:
      return { controlPoint1: { x: 0.35, y: 0 }, controlPoint2: { x: 0.65, y: 1 } };
  }
}

export function validateBezierCurve(curve: BezierCurveData): BezierCurveData {
  return {
    controlPoint1: {
      x: clamp(sanitize(curve.controlPoint1.x, 0.25), 0, 1),
      y: clamp(sanitize(curve.controlPoint1.y, 0.25), 0, 1)
    },
    controlPoint2: {
      x: clamp(sanitize(curve.controlPoint2.x, 0.75), 0, 1),
      y: clamp(sanitize(curve.controlPoint2.y, 0.75), 0, 1)
    }
  };
}

export function sampleXDouble(u: number, p1x: number, p2x: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1x + 3 * inv * u * u * p2x + u * u * u;
}

export function sampleYDouble(u: number, p1y: number, p2y: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * u * p1y + 3 * inv * u * u * p2y + u * u * u;
}

export function sampleDerivativeXDouble(u: number, p1x: number, p2x: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * p1x + 6 * inv * u * (p2x - p1x) + 3 * u * u * (1 - p2x);
}

export function sampleDerivativeYDouble(u: number, p1y: number, p2y: number): number {
  const inv = 1 - u;
  return 3 * inv * inv * p1y + 6 * inv * u * (p2y - p1y) + 3 * u * u * (1 - p2y);
}

export function solveUForXDouble(targetX: number, p1x: number, p2x: number): number {
  const t = clamp(sanitize(targetX, 0), 0, 1);
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const c1x = clamp(sanitize(p1x, 0.25), 0, 1);
  const c2x = clamp(sanitize(p2x, 0.75), 0, 1);

  let lo = 0;
  let hi = 1;
  let u = t;

  for (let i = 0; i < NEWTON_ITERATIONS; i++) {
    const x = sampleXDouble(u, c1x, c2x);
    const err = x - t;
    if (Math.abs(err) <= EPSILON_X || hi - lo <= EPSILON_U) {
      return clamp(u, 0, 1);
    }
    if (err < 0) lo = u;
    else hi = u;
    const dx = sampleDerivativeXDouble(u, c1x, c2x);
    if (!Number.isFinite(dx) || Math.abs(dx) < MIN_DERIVATIVE) {
      u = (lo + hi) * 0.5;
      continue;
    }
    const next = u - err / dx;
    u = Number.isFinite(next) && next > lo && next < hi ? next : (lo + hi) * 0.5;
  }

  for (let i = 0; i < BINARY_ITERATIONS; i++) {
    const mid = (lo + hi) * 0.5;
    const x = sampleXDouble(mid, c1x, c2x);
    if (Math.abs(x - t) <= EPSILON_X || hi - lo <= EPSILON_U) {
      return clamp(mid, 0, 1);
    }
    if (x < t) lo = mid;
    else hi = mid;
  }
  return clamp((lo + hi) * 0.5, 0, 1);
}

export function evaluateBezierDouble(normalizedTime: number, curve: BezierCurveData): BezierDoubleResult {
  const valid = validateBezierCurve(curve);
  const p1x = valid.controlPoint1.x;
  const p1y = valid.controlPoint1.y;
  const p2x = valid.controlPoint2.x;
  const p2y = valid.controlPoint2.y;

  const t = clamp(sanitize(normalizedTime, 0), 0, 1);
  if (t <= 0) {
    const v0 = p1x > MIN_DERIVATIVE ? clamp(p1y / p1x, 0, 1e6) : 0;
    return { normalizedTime: 0, solvedU: 0, progress: 0, velocity: v0 };
  }
  if (t >= 1) {
    const denom = 1 - p2x;
    const v1 = denom > MIN_DERIVATIVE ? clamp((1 - p2y) / denom, 0, 1e6) : 0;
    return { normalizedTime: 1, solvedU: 1, progress: 1, velocity: v1 };
  }

  if (Math.abs(p1x - p1y) <= EPSILON_U && Math.abs(p2x - p2y) <= EPSILON_U) {
    return { normalizedTime: t, solvedU: t, progress: t, velocity: 1 };
  }

  const u = solveUForXDouble(t, p1x, p2x);
  const y = sampleYDouble(u, p1y, p2y);
  const safeY = Number.isFinite(y) ? clamp(y, 0, 1) : t;
  const dx = sampleDerivativeXDouble(u, p1x, p2x);
  const dy = sampleDerivativeYDouble(u, p1y, p2y);
  const velocity = Number.isFinite(dx) && Number.isFinite(dy) && Math.abs(dx) > MIN_DERIVATIVE
    ? clamp(dy / dx, -1e6, 1e6)
    : 0;
  return { normalizedTime: t, solvedU: u, progress: safeY, velocity };
}

export function evaluateBezier(normalizedTime: number, curve: BezierCurveData): CurveEvaluationResult {
  const r = evaluateBezierDouble(normalizedTime, curve);
  return { normalizedTime: r.normalizedTime, solvedU: r.solvedU, progress: r.progress };
}

export function evaluateBezierProgress(normalizedTime: number, curve: BezierCurveData): number {
  return evaluateBezierDouble(normalizedTime, curve).progress;
}
