import {
  DepthEffectType,
  DrawingBrushType,
  DrawingLayerData,
  EditorLayer,
  EmbossStyle,
  FilterSettings,
  LayerMaskItem,
  LayerMaskShape,
  LayerShadowBundle,
  UnifiedEffectType,
  argbToRgba,
  getEffectiveMasks
} from '../types/editor';

export function buildCssFilter(filter: FilterSettings, emboss?: EditorLayer['embossEffect'], depth?: EditorLayer['depthEffect'], unified?: EditorLayer['unifiedEffect']): string {
  const parts: string[] = [];
  const bright = 1 + filter.brightness;
  if (Math.abs(bright - 1) > 0.005) parts.push(`brightness(${Math.max(0.05, bright).toFixed(3)})`);
  if (Math.abs(filter.contrast - 1) > 0.005) parts.push(`contrast(${Math.max(0.05, filter.contrast).toFixed(3)})`);
  if (Math.abs(filter.saturation - 1) > 0.005) parts.push(`saturate(${Math.max(0, filter.saturation).toFixed(3)})`);
  if (filter.blackAndWhite) parts.push('grayscale(1)');
  if (filter.warmth > 0.005) parts.push(`sepia(${Math.min(1, filter.warmth * 0.65).toFixed(3)})`);
  if (filter.coolness > 0.005) parts.push(`hue-rotate(${(-filter.coolness * 28).toFixed(1)}deg)`);
  if (filter.blur > 0.01) parts.push(`blur(${(filter.blur * 12).toFixed(2)}px)`);
  if (filter.sharpen > 0.05) parts.push(`contrast(${(1 + filter.sharpen * 0.35).toFixed(3)})`);

  if (emboss?.style && emboss.depth > 0.01) {
    const d = emboss.depth / 100;
    if (emboss.style === EmbossStyle.METALLIC_EMBOSS) {
      parts.push(`contrast(${(1 + d * 0.55).toFixed(2)}) saturate(${(1 - d * 0.45).toFixed(2)})`);
    } else if (emboss.style === EmbossStyle.DEEP_DEBOSS) {
      parts.push(`brightness(${(1 - d * 0.16).toFixed(2)}) contrast(${(1 + d * 0.25).toFixed(2)})`);
    } else if (emboss.style === EmbossStyle.CLASSIC_DIRECTIONAL_EMBOSS || emboss.style === EmbossStyle.CHISEL_EMBOSS) {
      parts.push(`contrast(${(1 + d * 0.4).toFixed(2)})`);
    }
  }

  if (unified?.type && unified.intensity > 0.01) {
    const k = unified.intensity / 100;
    if (unified.type === UnifiedEffectType.CHROME_DEPTH) {
      parts.push(`contrast(${(1 + k * 0.65).toFixed(2)}) saturate(${(1 - k * 0.6).toFixed(2)}) brightness(${(1 + k * 0.08).toFixed(2)})`);
    } else if (unified.type === UnifiedEffectType.GLASS_DEPTH) {
      parts.push(`brightness(${(1 + k * 0.12).toFixed(2)}) saturate(${(1 + k * 0.15).toFixed(2)})`);
    } else if (unified.type === UnifiedEffectType.GLOSSY_PLASTIC) {
      parts.push(`contrast(${(1 + k * 0.22).toFixed(2)}) saturate(${(1 + k * 0.2).toFixed(2)})`);
    } else if (unified.type === UnifiedEffectType.NEUMORPHISM) {
      parts.push(`contrast(${(1 - k * 0.12).toFixed(2)}) brightness(${(1 + k * 0.05).toFixed(2)})`);
    }
  }

  if (depth?.type && depth.depth > 0.01) {
    const d = depth.depth / 100;
    if (depth.type === DepthEffectType.INSET_DEPTH) {
      parts.push(`brightness(${(1 - d * 0.1).toFixed(2)})`);
    } else if (depth.type === DepthEffectType.INFLATED_3D) {
      parts.push(`contrast(${(1 + d * 0.14).toFixed(2)})`);
    }
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function buildShadowStyle(bundle: LayerShadowBundle, unified?: EditorLayer['unifiedEffect'], depth?: EditorLayer['depthEffect'], emboss?: EditorLayer['embossEffect']): {
  boxShadow?: string;
  outline?: string;
  dropShadowFilter?: string;
} {
  const shadows: string[] = [];
  const dropFilters: string[] = [];

  if (bundle.border.enabled && bundle.border.size > 0) {
    const c = argbToRgba(bundle.border.colorArgb);
    shadows.push(`0 0 0 ${bundle.border.size}px ${c}`);
  }
  if (bundle.stroke.enabled && bundle.stroke.size > 0) {
    const c = argbToRgba(bundle.stroke.colorArgb);
    shadows.push(`inset 0 0 0 ${bundle.stroke.size}px ${c}`);
  }
  if (bundle.shadow.enabled) {
    const c = argbToRgba(bundle.shadow.colorArgb, bundle.shadow.alpha);
    dropFilters.push(`drop-shadow(${bundle.shadow.offsetX * 2}px ${bundle.shadow.offsetY * 2}px ${bundle.shadow.size * 2}px ${c})`);
  }

  if (unified?.type && unified.intensity > 0.01) {
    const k = unified.intensity / 100;
    switch (unified.type) {
      case UnifiedEffectType.SOFT_DROP_SHADOW:
        dropFilters.push(`drop-shadow(${Math.round(8 * k)}px ${Math.round(12 * k)}px ${Math.round(18 * k)}px rgba(0,0,0,${(0.35 + k * 0.25).toFixed(2)}))`);
        break;
      case UnifiedEffectType.MULTI_SOFT_SHADOW:
        dropFilters.push(
          `drop-shadow(0px ${Math.round(3 * k)}px ${Math.round(5 * k)}px rgba(0,0,0,0.2))`,
          `drop-shadow(0px ${Math.round(10 * k)}px ${Math.round(18 * k)}px rgba(0,0,0,0.18))`
        );
        break;
      case UnifiedEffectType.COLORED_SHADOW: {
        const tint = argbToRgba(unified.shadowColorArgb, 0.55 + k * 0.25);
        dropFilters.push(`drop-shadow(${Math.round(8 * k)}px ${Math.round(12 * k)}px ${Math.round(20 * k)}px ${tint})`);
        break;
      }
      case UnifiedEffectType.AMBIENT_SHADOW:
        dropFilters.push(`drop-shadow(0px 0px ${Math.round(28 * k)}px rgba(0,0,0,${(0.28 + k * 0.2).toFixed(2)}))`);
        break;
      case UnifiedEffectType.CONTACT_SHADOW:
        dropFilters.push(`drop-shadow(0px ${Math.round(14 * k)}px ${Math.round(6 * k)}px rgba(0,0,0,0.48))`);
        break;
      case UnifiedEffectType.LONG_SHADOW: {
        const steps = Math.max(2, Math.round(10 * k));
        for (let i = 1; i <= steps; i++) {
          shadows.push(`${i * 2}px ${i * 2}px 0 rgba(0,0,0,${(0.18 - i * 0.012).toFixed(3)})`);
        }
        break;
      }
      case UnifiedEffectType.PERSPECTIVE_SHADOW:
        dropFilters.push(`drop-shadow(${Math.round(14 * k)}px ${Math.round(22 * k)}px ${Math.round(10 * k)}px rgba(0,0,0,0.34))`);
        break;
      case UnifiedEffectType.NEUMORPHISM:
        shadows.push(
          `${-Math.round(6 * k)}px ${-Math.round(6 * k)}px ${Math.round(14 * k)}px rgba(255,255,255,0.65)`,
          `${Math.round(6 * k)}px ${Math.round(6 * k)}px ${Math.round(14 * k)}px rgba(15,23,42,0.28)`
        );
        break;
      case UnifiedEffectType.GLASS_DEPTH:
        shadows.push(
          `inset 0 1px ${Math.round(12 * k)}px rgba(255,255,255,0.65)`,
          `0 ${Math.round(8 * k)}px ${Math.round(22 * k)}px rgba(14,165,233,0.22)`
        );
        break;
      case UnifiedEffectType.GLOSSY_PLASTIC:
        shadows.push(`inset 0 ${Math.round(10 * k)}px ${Math.round(18 * k)}px rgba(255,255,255,0.45)`);
        break;
      case UnifiedEffectType.CHROME_DEPTH:
        shadows.push(`inset 0 0 ${Math.round(14 * k)}px rgba(255,255,255,0.55)`);
        break;
      case UnifiedEffectType.PERSPECTIVE_DEPTH:
        dropFilters.push(`drop-shadow(${Math.round(10 * k)}px ${Math.round(14 * k)}px ${Math.round(16 * k)}px rgba(0,0,0,0.35))`);
        break;
    }
  }

  if (depth?.type && depth.depth > 0.01) {
    const d = depth.depth / 100;
    if (depth.type === DepthEffectType.SOLID_COLOR_EXTRUSION) {
      const c = argbToRgba(depth.solidColorArgb, 1);
      const steps = Math.max(2, Math.round(12 * d));
      for (let i = 1; i <= steps; i++) {
        shadows.push(`${i}px ${i}px 0 ${c}`);
      }
    } else if (depth.type === DepthEffectType.INSET_DEPTH) {
      shadows.push(`inset ${Math.round(6 * d)}px ${Math.round(6 * d)}px ${Math.round(14 * d)}px rgba(0,0,0,0.55)`);
    } else if (depth.type === DepthEffectType.INFLATED_3D) {
      shadows.push(
        `inset ${-Math.round(6 * d)}px ${-Math.round(6 * d)}px ${Math.round(12 * d)}px rgba(0,0,0,0.28)`,
        `inset ${Math.round(6 * d)}px ${Math.round(6 * d)}px ${Math.round(12 * d)}px rgba(255,255,255,0.42)`
      );
    } else if (depth.type === DepthEffectType.DROP_SHADOW_3D) {
      dropFilters.push(`drop-shadow(${Math.round(10 * d)}px ${Math.round(14 * d)}px ${Math.round(20 * d)}px rgba(0,0,0,0.45))`);
    }
  }

  if (emboss?.style && emboss.depth > 0.01) {
    const d = emboss.depth / 100;
    if (emboss.style === EmbossStyle.DEEP_DEBOSS) {
      shadows.push(
        `inset ${Math.round(4 * d)}px ${Math.round(4 * d)}px ${Math.round(8 * d)}px rgba(0,0,0,0.45)`,
        `inset ${-Math.round(3 * d)}px ${-Math.round(3 * d)}px ${Math.round(6 * d)}px rgba(255,255,255,0.3)`
      );
    } else {
      shadows.push(
        `inset ${Math.round(3 * d)}px ${Math.round(3 * d)}px ${Math.round(8 * d)}px rgba(255,255,255,0.5)`,
        `inset ${-Math.round(4 * d)}px ${-Math.round(4 * d)}px ${Math.round(8 * d)}px rgba(0,0,0,0.35)`
      );
    }
  }

  return {
    boxShadow: shadows.length > 0 ? shadows.join(', ') : undefined,
    dropShadowFilter: dropFilters.length > 0 ? dropFilters.join(' ') : undefined
  };
}

export function buildMaskClipPath(mask: LayerMaskItem): string | undefined {
  if (mask.shape === LayerMaskShape.NONE) return undefined;
  const cx = mask.centerX * 100;
  const cy = mask.centerY * 100;
  const hw = (mask.widthFrac * 100) / 2;
  const hh = (mask.heightFrac * 100) / 2;

  switch (mask.shape) {
    case LayerMaskShape.CIRCLE: {
      const rx = Math.max(2, hw * mask.circleSquashX);
      const ry = Math.max(2, hh * mask.circleSquashY);
      return `ellipse(${rx.toFixed(1)}% ${ry.toFixed(1)}% at ${cx.toFixed(1)}% ${cy.toFixed(1)}%)`;
    }
    case LayerMaskShape.ROUND_SQUARE: {
      const top = Math.max(0, cy - hh);
      const bottom = Math.max(0, 100 - (cy + hh));
      const left = Math.max(0, cx - hw);
      const right = Math.max(0, 100 - (cx + hw));
      const rad = Math.round(mask.cornerRadiusFrac * 120);
      return `inset(${top.toFixed(1)}% ${right.toFixed(1)}% ${bottom.toFixed(1)}% ${left.toFixed(1)}% round ${rad}px)`;
    }
    case LayerMaskShape.SPLIT: {
      return mask.inverted
        ? `inset(0% 0% ${(100 - cy).toFixed(1)}% 0%)`
        : `inset(${cy.toFixed(1)}% 0% 0% 0%)`;
    }
    case LayerMaskShape.MIRROR: {
      const band = hh;
      const top = Math.max(0, cy - band);
      const bottom = Math.max(0, 100 - (cy + band));
      return `inset(${top.toFixed(1)}% 0% ${bottom.toFixed(1)}% 0%)`;
    }
    default:
      return undefined;
  }
}

export function getLayerMaskClipStyle(layer: EditorLayer): string | undefined {
  const masks = getEffectiveMasks(layer.mask);
  if (masks.length === 0) return undefined;
  return buildMaskClipPath(masks[masks.length - 1]);
}

export function renderDrawingToCanvas(
  ctx: CanvasRenderingContext2D,
  data: DrawingLayerData | null | undefined,
  width: number,
  height: number
): void {
  ctx.clearRect(0, 0, width, height);
  if (!data) return;
  if (data.fillColorArgb !== null && data.fillColorArgb !== undefined) {
    ctx.fillStyle = argbToRgba(data.fillColorArgb);
    ctx.fillRect(0, 0, width, height);
  }

  for (const stroke of data.strokes) {
    if (!stroke.points || stroke.points.length === 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, stroke.opacity));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const scaleFactor = Math.max(0.5, width / 400);
    const lw = Math.max(1, stroke.sizePx * scaleFactor * 0.45);
    ctx.lineWidth = lw;

    if (stroke.isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      const col = argbToRgba(stroke.colorArgb);
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
    }

    if (stroke.brushType === DrawingBrushType.NEON_GLOW && !stroke.isEraser) {
      ctx.shadowColor = argbToRgba(stroke.colorArgb);
      ctx.shadowBlur = lw * 2;
    } else if (stroke.brushType === DrawingBrushType.DASHED) {
      ctx.setLineDash([lw * 2.2, lw * 1.4]);
    } else if (stroke.brushType === DrawingBrushType.MARKER) {
      ctx.globalAlpha *= 0.65;
    } else if (stroke.brushType === DrawingBrushType.BLUR) {
      ctx.filter = 'blur(4px)';
    }

    const first = stroke.points[0];
    const last = stroke.points[stroke.points.length - 1];

    if (stroke.brushType === DrawingBrushType.RECT_FILLED && stroke.points.length >= 2) {
      ctx.fillRect(first.x * width, first.y * height, (last.x - first.x) * width, (last.y - first.y) * height);
    } else if (stroke.brushType === DrawingBrushType.RECT_OUTLINE && stroke.points.length >= 2) {
      ctx.strokeRect(first.x * width, first.y * height, (last.x - first.x) * width, (last.y - first.y) * height);
    } else if ((stroke.brushType === DrawingBrushType.OVAL_FILLED || stroke.brushType === DrawingBrushType.OVAL_OUTLINE) && stroke.points.length >= 2) {
      const cx = ((first.x + last.x) / 2) * width;
      const cy = ((first.y + last.y) / 2) * height;
      const rx = Math.abs((last.x - first.x) / 2) * width;
      const ry = Math.abs((last.y - first.y) / 2) * height;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      if (stroke.brushType === DrawingBrushType.OVAL_FILLED) ctx.fill();
      else ctx.stroke();
    } else if (stroke.brushType === DrawingBrushType.CROSS_X && stroke.points.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(first.x * width, first.y * height);
      ctx.lineTo(last.x * width, last.y * height);
      ctx.moveTo(last.x * width, first.y * height);
      ctx.lineTo(first.x * width, last.y * height);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(first.x * width, first.y * height);
      for (let i = 1; i < stroke.points.length; i++) {
        const pt = stroke.points[i];
        ctx.lineTo(pt.x * width, pt.y * height);
      }
      ctx.stroke();

      if ((stroke.brushType === DrawingBrushType.FREEHAND_ARROW || stroke.brushType === DrawingBrushType.LINE_ARROW || stroke.brushType === DrawingBrushType.DOUBLE_ARROW) && stroke.points.length >= 2) {
        const prev = stroke.points[stroke.points.length - 2];
        const drawHead = (ax: number, ay: number, bx: number, by: number) => {
          const ang = Math.atan2(by - ay, bx - ax);
          const headLen = lw * 3;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx - headLen * Math.cos(ang - 0.5), by - headLen * Math.sin(ang - 0.5));
          ctx.moveTo(bx, by);
          ctx.lineTo(bx - headLen * Math.cos(ang + 0.5), by - headLen * Math.sin(ang + 0.5));
          ctx.stroke();
        };
        drawHead(prev.x * width, prev.y * height, last.x * width, last.y * height);
        if (stroke.brushType === DrawingBrushType.DOUBLE_ARROW) {
          drawHead(stroke.points[1].x * width, stroke.points[1].y * height, first.x * width, first.y * height);
        }
      }
    }

    ctx.restore();
  }
}
