import React from 'react';
import { Circle, FlipHorizontal, RectangleHorizontal, Scissors, Slash } from 'lucide-react';
import { LayerMaskShape, MASK_SHAPE_LABELS, defaultMaskItemFor } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { PanelSlider } from '../ui/SharedControls';

const SHAPES: Array<{ shape: LayerMaskShape; icon: React.FC<{ size?: number }> }> = [
  { shape: LayerMaskShape.NONE, icon: Slash },
  { shape: LayerMaskShape.SPLIT, icon: Scissors },
  { shape: LayerMaskShape.MIRROR, icon: FlipHorizontal },
  { shape: LayerMaskShape.ROUND_SQUARE, icon: RectangleHorizontal },
  { shape: LayerMaskShape.CIRCLE, icon: Circle }
];

export const MaskPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) return null;

  const mask = layer.mask;
  const setShape = (shape: LayerMaskShape) => {
    const preset = defaultMaskItemFor(shape);
    updateLayer(
      layer.id,
      (l) => ({
        ...l,
        mask: {
          ...preset,
          autoFittedShapes: l.mask.autoFittedShapes,
          stackedMasks: shape === LayerMaskShape.NONE ? [] : [preset],
          hasPendingMask: false
        }
      }),
      false
    );
  };

  const patchMask = (patch: Partial<typeof mask>) => {
    updateLayer(
      layer.id,
      (l) => {
        const next = { ...l.mask, ...patch };
        return {
          ...l,
          mask: {
            ...next,
            stackedMasks: next.shape === LayerMaskShape.NONE ? [] : [next]
          }
        };
      },
      false
    );
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="grid grid-cols-5 gap-2">
        {SHAPES.map(({ shape, icon: Icon }) => {
          const active = mask.shape === shape;
          return (
            <button
              key={shape}
              type="button"
              onClick={() => setShape(shape)}
              className={`flex flex-col items-center gap-1 py-2.5 rounded-[12px] border text-[11px] font-medium cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                  : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
              }`}
            >
              <Icon size={17} />
              <span>{MASK_SHAPE_LABELS[shape]}</span>
            </button>
          );
        })}
      </div>

      {mask.shape !== LayerMaskShape.NONE && (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-3">
            <PanelSlider label="Center X" value={mask.centerX} min={0} max={1} step={0.01} displayValue={`${Math.round(mask.centerX * 100)}%`} onChange={(v) => patchMask({ centerX: v })} />
            <PanelSlider label="Center Y" value={mask.centerY} min={0} max={1} step={0.01} displayValue={`${Math.round(mask.centerY * 100)}%`} onChange={(v) => patchMask({ centerY: v })} />
          </div>
          {(mask.shape === LayerMaskShape.CIRCLE || mask.shape === LayerMaskShape.ROUND_SQUARE || mask.shape === LayerMaskShape.MIRROR) && (
            <div className="grid grid-cols-2 gap-3">
              <PanelSlider label="Width" value={mask.widthFrac} min={0.1} max={1} step={0.01} displayValue={`${Math.round(mask.widthFrac * 100)}%`} onChange={(v) => patchMask({ widthFrac: v })} />
              <PanelSlider label="Height" value={mask.heightFrac} min={0.1} max={1} step={0.01} displayValue={`${Math.round(mask.heightFrac * 100)}%`} onChange={(v) => patchMask({ heightFrac: v })} />
            </div>
          )}
          {mask.shape === LayerMaskShape.ROUND_SQUARE && (
            <PanelSlider label="Corner Radius" value={mask.cornerRadiusFrac} min={0} max={0.5} step={0.01} displayValue={`${Math.round(mask.cornerRadiusFrac * 100)}%`} onChange={(v) => patchMask({ cornerRadiusFrac: v })} />
          )}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[12px] font-medium text-[var(--s5-text-secondary)]">Invert Mask</span>
            <button
              type="button"
              onClick={() => patchMask({ inverted: !mask.inverted })}
              className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold cursor-pointer ${
                mask.inverted ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
              }`}
            >
              {mask.inverted ? 'On' : 'Off'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
