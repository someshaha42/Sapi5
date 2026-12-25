import React from 'react';
import { RotateCcw } from 'lucide-react';
import { defaultFilterSettings } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { PanelSlider } from '../ui/SharedControls';

export const FilterPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) return null;

  const f = layer.filter;
  const patch = (next: Partial<typeof f>) =>
    updateLayer(layer.id, (l) => ({ ...l, filter: { ...l.filter, ...next } }), false);

  return (
    <div className="flex flex-col gap-2.5 p-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => patch({ blackAndWhite: !f.blackAndWhite })}
          className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold cursor-pointer ${
            f.blackAndWhite ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
          }`}
        >
          Black & White
        </button>
        <button
          type="button"
          onClick={() => updateLayer(layer.id, (l) => ({ ...l, filter: defaultFilterSettings() }), true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[var(--s5-recessed)] text-[11px] font-medium cursor-pointer"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        <PanelSlider label="Brightness" value={f.brightness} min={-0.6} max={0.6} step={0.02} displayValue={`${Math.round(f.brightness * 100)}`} onChange={(v) => patch({ brightness: v })} />
        <PanelSlider label="Contrast" value={f.contrast} min={0.3} max={2} step={0.02} displayValue={`${Math.round(f.contrast * 100)}%`} onChange={(v) => patch({ contrast: v })} />
        <PanelSlider label="Saturation" value={f.saturation} min={0} max={2.2} step={0.02} displayValue={`${Math.round(f.saturation * 100)}%`} onChange={(v) => patch({ saturation: v })} />
        <PanelSlider label="Warmth" value={f.warmth} min={0} max={1} step={0.02} displayValue={`${Math.round(f.warmth * 100)}%`} onChange={(v) => patch({ warmth: v })} />
        <PanelSlider label="Coolness" value={f.coolness} min={0} max={1} step={0.02} displayValue={`${Math.round(f.coolness * 100)}%`} onChange={(v) => patch({ coolness: v })} />
        <PanelSlider label="Blur" value={f.blur} min={0} max={1} step={0.02} displayValue={`${Math.round(f.blur * 100)}%`} onChange={(v) => patch({ blur: v })} />
      </div>
    </div>
  );
};
