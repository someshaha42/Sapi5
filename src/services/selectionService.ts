import { TransformState } from '../types/editor';

export interface Point2D {
  x: number;
  y: number;
}

export interface Size2D {
  width: number;
  height: number;
}

export interface LayerHitTarget {
  id: string;
  trackIndex: number;
  baseSize: Size2D;
  transform: TransformState;
  isLocked: boolean;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function sanitizeTransform(t: TransformState): TransformState {
  return {
    positionX: Number.isFinite(t.positionX) ? t.positionX : 0,
    positionY: Number.isFinite(t.positionY) ? t.positionY : 0,
    positionZ: Number.isFinite(t.positionZ) ? clamp(t.positionZ, -850, 3000) : 0,
    scaleX: Number.isFinite(t.scaleX) && t.scaleX > 0 ? t.scaleX : 1,
    scaleY: Number.isFinite(t.scaleY) && t.scaleY > 0 ? t.scaleY : 1,
    rotationDeg: Number.isFinite(t.rotationDeg) ? t.rotationDeg : 0,
    rotationXDeg: Number.isFinite(t.rotationXDeg) ? t.rotationXDeg : 0,
    rotationYDeg: Number.isFinite(t.rotationYDeg) ? t.rotationYDeg : 0,
    anchorX: Number.isFinite(t.anchorX) ? t.anchorX : 0.5,
    anchorY: Number.isFinite(t.anchorY) ? t.anchorY : 0.5,
    opacity: Number.isFinite(t.opacity) ? clamp(t.opacity, 0, 1) : 1,
    flipX: Boolean(t.flipX),
    flipY: Boolean(t.flipY)
  };
}

export function objectLocalToCanvas(localOffset: Point2D, canvasSize: Size2D, transform: TransformState): Point2D {
  const safe = sanitizeTransform(transform);
  const sx = safe.scaleX * (safe.flipX ? -1 : 1);
  const sy = safe.scaleY * (safe.flipY ? -1 : 1);
  const rad = (safe.rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const scaledX = localOffset.x * sx;
  const scaledY = localOffset.y * sy;
  return {
    x: canvasSize.width * 0.5 + safe.positionX + scaledX * c - scaledY * s,
    y: canvasSize.height * 0.5 + safe.positionY + scaledX * s + scaledY * c
  };
}

export function canvasToObjectLocal(canvasPoint: Point2D, canvasSize: Size2D, transform: TransformState): Point2D {
  const safe = sanitizeTransform(transform);
  const px = canvasPoint.x - (canvasSize.width * 0.5 + safe.positionX);
  const py = canvasPoint.y - (canvasSize.height * 0.5 + safe.positionY);
  const rad = (-safe.rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const unrotX = px * c - py * s;
  const unrotY = px * s + py * c;
  const sx = safe.scaleX * (safe.flipX ? -1 : 1);
  const sy = safe.scaleY * (safe.flipY ? -1 : 1);
  return { x: unrotX / sx, y: unrotY / sy };
}

export function hitTestLayer(
  canvasPoint: Point2D,
  canvasSize: Size2D,
  baseSize: Size2D,
  transform: TransformState,
  extraHitPaddingPx = 6
): boolean {
  if (canvasSize.width <= 0 || canvasSize.height <= 0 || baseSize.width <= 0 || baseSize.height <= 0) return false;
  const safe = sanitizeTransform(transform);
  const local = canvasToObjectLocal(canvasPoint, canvasSize, safe);
  const halfW = baseSize.width * 0.5 + extraHitPaddingPx / safe.scaleX;
  const halfH = baseSize.height * 0.5 + extraHitPaddingPx / safe.scaleY;
  return Math.abs(local.x) <= halfW && Math.abs(local.y) <= halfH;
}

export function findTopHitLayerId(
  canvasPoint: Point2D,
  canvasSize: Size2D,
  targets: LayerHitTarget[]
): string | null {
  const sorted = [...targets].sort((a, b) => b.trackIndex - a.trackIndex);
  for (const target of sorted) {
    if (hitTestLayer(canvasPoint, canvasSize, target.baseSize, target.transform)) {
      return target.id;
    }
  }
  return null;
}

export function clampPositionToCanvas(
  transform: TransformState,
  canvasSize: Size2D,
  baseSize: Size2D
): TransformState {
  const safe = sanitizeTransform(transform);
  if (canvasSize.width <= 0 || canvasSize.height <= 0 || baseSize.width <= 0 || baseSize.height <= 0) return safe;
  const halfW = baseSize.width * 0.5;
  const halfH = baseSize.height * 0.5;
  const rad = (safe.rotationDeg * Math.PI) / 180;
  const absCos = Math.abs(Math.cos(rad));
  const absSin = Math.abs(Math.sin(rad));
  const aabbHalfW = Math.abs(halfW * safe.scaleX) * absCos + Math.abs(halfH * safe.scaleY) * absSin;
  const aabbHalfH = Math.abs(halfW * safe.scaleX) * absSin + Math.abs(halfH * safe.scaleY) * absCos;
  const minVisibleW = Math.max(1, Math.min(canvasSize.width, aabbHalfW * 2) * 0.25);
  const minVisibleH = Math.max(1, Math.min(canvasSize.height, aabbHalfH * 2) * 0.25);
  const maxOffsetX = Math.max(0, canvasSize.width * 0.5 + aabbHalfW - minVisibleW);
  const maxOffsetY = Math.max(0, canvasSize.height * 0.5 + aabbHalfH - minVisibleH);
  return {
    ...safe,
    positionX: clamp(safe.positionX, -maxOffsetX, maxOffsetX),
    positionY: clamp(safe.positionY, -maxOffsetY, maxOffsetY)
  };
}

export function unwrapAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  let delta = (toDeg - fromDeg) % 360;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return Number.isFinite(delta) ? delta : 0;
}
