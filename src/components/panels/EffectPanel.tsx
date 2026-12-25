import React, { useState } from 'react';
import {
  COLORED_SHADOW_PALETTE,
  DEPTH_EFFECT_LIST,
  DepthEffectType,
  EMBOSS_STYLE_LIST,
  EXTRUSION_PALETTE,
  EmbossStyle,
  UNIFIED_EFFECT_LIST,
  UnifiedEffectType
} from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { ColorRow, PanelSlider, SegmentedRow } from '../ui/SharedControls';

type EffectCat = 'UNIFIED' | 'DEPTH' | 'EMBOSS';

export const EffectPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const [cat, setCat] = useState<EffectCat>('UNIFIED');

  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) return null;

  const unified = layer.unifiedEffect ?? { type: null, intensity: 50, shadowColorArgb: 0xff2979ff };
  const depth = layer.depthEffect ?? { type: null, depth: 50, colorBlend: 0, solidColorArgb: 0xffe53935 };
  const emboss = layer.embossEffect ?? { style: null, depth: 50 };

  return (
    <div className="flex flex-col gap-3 p-3">
      <SegmentedRow
        activeId={cat}
        onSelect={(id) => setCat(id as EffectCat)}
        options={[
          { id: 'UNIFIED', label: 'Unified (12)' },
          { id: 'DEPTH', label: '3D Depth (4)' },
          { id: 'EMBOSS', label: 'Emboss (8)' }
        ]}
      />

      {cat === 'UNIFIED' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => updateLayer(layer.id, (l) => ({ ...l, unifiedEffect: null }), false)}
              className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                !unified.type ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
              }`}
            >
              None
            </button>
            {UNIFIED_EFFECT_LIST.map((ef) => (
              <button
                key={ef.type}
                type="button"
                onClick={() =>
                  updateLayer(
                    layer.id,
                    (l) => ({ ...l, unifiedEffect: { ...unified, type: ef.type } }),
                    false
                  )
                }
                className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                  unified.type === ef.type
                    ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                    : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                }`}
              >
                {ef.displayName}
              </button>
            ))}
          </div>
          {unified.type && (
            <>
              <PanelSlider
                label="Intensity"
                value={unified.intensity}
                min={0}
                max={100}
                step={1}
                displayValue={`${Math.round(unified.intensity)}%`}
                onChange={(v) =>
                  updateLayer(layer.id, (l) => ({ ...l, unifiedEffect: { ...unified, intensity: v } }), false)
                }
              />
              {unified.type === UnifiedEffectType.COLORED_SHADOW && (
                <ColorRow
                  label="Shadow Color"
                  valueArgb={unified.shadowColorArgb}
                  palette={COLORED_SHADOW_PALETTE}
                  onChange={(c) =>
                    updateLayer(layer.id, (l) => ({ ...l, unifiedEffect: { ...unified, shadowColorArgb: c } }), false)
                  }
                />
              )}
            </>
          )}
        </div>
      )}

      {cat === 'DEPTH' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => updateLayer(layer.id, (l) => ({ ...l, depthEffect: null }), false)}
              className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                !depth.type ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
              }`}
            >
              None
            </button>
            {DEPTH_EFFECT_LIST.map((ef) => (
              <button
                key={ef.type}
                type="button"
                onClick={() =>
                  updateLayer(layer.id, (l) => ({ ...l, depthEffect: { ...depth, type: ef.type } }), false)
                }
                className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                  depth.type === ef.type
                    ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                    : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                }`}
              >
                {ef.shortName}
              </button>
            ))}
          </div>
          {depth.type && (
            <>
              <PanelSlider
                label="Depth"
                value={depth.depth}
                min={0}
                max={100}
                step={1}
                displayValue={`${Math.round(depth.depth)}%`}
                onChange={(v) => updateLayer(layer.id, (l) => ({ ...l, depthEffect: { ...depth, depth: v } }), false)}
              />
              {depth.type === DepthEffectType.SOLID_COLOR_EXTRUSION && (
                <ColorRow
                  label="Extrusion Color"
                  valueArgb={depth.solidColorArgb}
                  palette={EXTRUSION_PALETTE}
                  onChange={(c) => updateLayer(layer.id, (l) => ({ ...l, depthEffect: { ...depth, solidColorArgb: c } }), false)}
                />
              )}
            </>
          )}
        </div>
      )}

      {cat === 'EMBOSS' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => updateLayer(layer.id, (l) => ({ ...l, embossEffect: null }), false)}
              className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                !emboss.style ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
              }`}
            >
              None
            </button>
            {EMBOSS_STYLE_LIST.map((st) => (
              <button
                key={st.style}
                type="button"
                onClick={() =>
                  updateLayer(layer.id, (l) => ({ ...l, embossEffect: { ...emboss, style: st.style as EmbossStyle } }), false)
                }
                className={`px-3 py-2 rounded-[10px] text-[11px] font-semibold whitespace-nowrap border cursor-pointer ${
                  emboss.style === st.style
                    ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                    : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                }`}
              >
                {st.shortName}
              </button>
            ))}
          </div>
          {emboss.style && (
            <PanelSlider
              label="Emboss Depth"
              value={emboss.depth}
              min={0}
              max={100}
              step={1}
              displayValue={`${Math.round(emboss.depth)}%`}
              onChange={(v) => updateLayer(layer.id, (l) => ({ ...l, embossEffect: { ...emboss, depth: v } }), false)}
            />
          )}
        </div>
      )}
    </div>
  );
};
