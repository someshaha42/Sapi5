import React, { useState } from 'react';
import { ShadowToolTab } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { ColorRow, PanelSlider, STANDARD_SWATCHES, SegmentedRow } from '../ui/SharedControls';

export const ShadowPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const [tab, setTab] = useState<ShadowToolTab>(ShadowToolTab.SHADOW);

  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) return null;

  const bundle = layer.shadowEffects;
  const patchBundle = (next: typeof bundle) => updateLayer(layer.id, (l) => ({ ...l, shadowEffects: next }), false);

  return (
    <div className="flex flex-col gap-3 p-3">
      <SegmentedRow
        activeId={tab}
        onSelect={(id) => setTab(id as ShadowToolTab)}
        options={[
          { id: ShadowToolTab.STROKE, label: 'Stroke' },
          { id: ShadowToolTab.BORDER, label: 'Border' },
          { id: ShadowToolTab.SHADOW, label: 'Shadow' }
        ]}
      />

      {tab === ShadowToolTab.STROKE && (
        <div className="flex flex-col gap-2.5">
          <ToggleHeader
            label="Enable Stroke"
            enabled={bundle.stroke.enabled}
            onToggle={() => patchBundle({ ...bundle, stroke: { ...bundle.stroke, enabled: !bundle.stroke.enabled } })}
          />
          <ColorRow
            valueArgb={bundle.stroke.colorArgb}
            palette={STANDARD_SWATCHES}
            onChange={(c) => patchBundle({ ...bundle, stroke: { ...bundle.stroke, enabled: true, colorArgb: c } })}
          />
          <PanelSlider
            label="Width"
            value={bundle.stroke.size}
            min={0}
            max={40}
            step={1}
            displayValue={`${Math.round(bundle.stroke.size)}px`}
            onChange={(v) => patchBundle({ ...bundle, stroke: { ...bundle.stroke, enabled: v > 0, size: v } })}
          />
        </div>
      )}

      {tab === ShadowToolTab.BORDER && (
        <div className="flex flex-col gap-2.5">
          <ToggleHeader
            label="Enable Border"
            enabled={bundle.border.enabled}
            onToggle={() => patchBundle({ ...bundle, border: { ...bundle.border, enabled: !bundle.border.enabled } })}
          />
          <ColorRow
            valueArgb={bundle.border.colorArgb}
            palette={STANDARD_SWATCHES}
            onChange={(c) => patchBundle({ ...bundle, border: { ...bundle.border, enabled: true, colorArgb: c } })}
          />
          <PanelSlider
            label="Size"
            value={bundle.border.size}
            min={0}
            max={40}
            step={1}
            displayValue={`${Math.round(bundle.border.size)}px`}
            onChange={(v) => patchBundle({ ...bundle, border: { ...bundle.border, enabled: v > 0, size: v } })}
          />
        </div>
      )}

      {tab === ShadowToolTab.SHADOW && (
        <div className="flex flex-col gap-2">
          <ToggleHeader
            label="Enable Shadow"
            enabled={bundle.shadow.enabled}
            onToggle={() => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: !bundle.shadow.enabled } })}
          />
          <ColorRow
            valueArgb={bundle.shadow.colorArgb}
            palette={STANDARD_SWATCHES}
            onChange={(c) => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: true, colorArgb: c } })}
          />
          <div className="grid grid-cols-2 gap-3">
            <PanelSlider label="Softness" value={bundle.shadow.size} min={0} max={24} step={0.5} displayValue={`${bundle.shadow.size.toFixed(1)}`} onChange={(v) => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: true, size: v } })} />
            <PanelSlider label="Opacity" value={bundle.shadow.alpha} min={0.05} max={1} step={0.05} displayValue={`${Math.round(bundle.shadow.alpha * 100)}%`} onChange={(v) => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: true, alpha: v } })} />
            <PanelSlider label="Offset X" value={bundle.shadow.offsetX} min={-20} max={20} step={0.5} displayValue={`${bundle.shadow.offsetX.toFixed(1)}`} onChange={(v) => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: true, offsetX: v } })} />
            <PanelSlider label="Offset Y" value={bundle.shadow.offsetY} min={-20} max={20} step={0.5} displayValue={`${bundle.shadow.offsetY.toFixed(1)}`} onChange={(v) => patchBundle({ ...bundle, shadow: { ...bundle.shadow, enabled: true, offsetY: v } })} />
          </div>
        </div>
      )}
    </div>
  );
};

const ToggleHeader: React.FC<{ label: string; enabled: boolean; onToggle: () => void }> = ({ label, enabled, onToggle }) => (
  <div className="flex items-center justify-between">
    <span className="text-[12px] font-semibold text-[var(--s5-text)]">{label}</span>
    <button
      type="button"
      onClick={onToggle}
      className={`px-3 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer ${
        enabled ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
      }`}
    >
      {enabled ? 'Active' : 'Off'}
    </button>
  </div>
);
