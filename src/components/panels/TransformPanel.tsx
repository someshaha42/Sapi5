import React, { useState } from 'react';
import { FlipHorizontal2, FlipVertical2, Link2, RotateCcw, Unlink2 } from 'lucide-react';
import {
  TransformMoveAxis,
  TransformRotationAxis,
  TransformToolTab,
  defaultTransform
} from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { PanelSlider, SegmentedRow } from '../ui/SharedControls';

export const TransformPanel: React.FC = () => {
  const { activeProject, selectedLayerId, getEvaluatedTransform, updateLayerTransform } = useEditor();
  const [tab, setTab] = useState<TransformToolTab>(TransformToolTab.MOVE);
  const [moveAxis, setMoveAxis] = useState<TransformMoveAxis>(TransformMoveAxis.XY);
  const [rotAxis, setRotAxis] = useState<TransformRotationAxis>(TransformRotationAxis.Z);
  const [linkedScale, setLinkedScale] = useState(true);

  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) {
    return <div className="p-4 text-center text-[13px] text-[var(--s5-text-muted)]">Select a layer to transform.</div>;
  }

  const t = getEvaluatedTransform(layer);
  const patch = (next: Partial<typeof t>) => updateLayerTransform(layer.id, { ...t, ...next }, true, false);

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2">
        <SegmentedRow
          className="flex-1"
          activeId={tab}
          onSelect={(id) => setTab(id as TransformToolTab)}
          options={[
            { id: TransformToolTab.MOVE, label: 'Move' },
            { id: TransformToolTab.ROTATE, label: 'Rotate' },
            { id: TransformToolTab.SCALE, label: 'Scale' }
          ]}
        />
        <button
          type="button"
          onClick={() => updateLayerTransform(layer.id, defaultTransform(), true, true)}
          className="w-8 h-8 rounded-[10px] bg-[var(--s5-recessed)] hover:bg-[var(--s5-elevated)] flex items-center justify-center text-[var(--s5-text-secondary)] cursor-pointer"
          title="Reset transform"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {tab === TransformToolTab.MOVE && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMoveAxis(TransformMoveAxis.XY)}
              className={`px-3 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer ${
                moveAxis === TransformMoveAxis.XY ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
              }`}
            >
              XY
            </button>
            <button
              type="button"
              onClick={() => setMoveAxis(TransformMoveAxis.Z)}
              className={`px-3 py-1 rounded-[8px] text-[11px] font-semibold cursor-pointer ${
                moveAxis === TransformMoveAxis.Z ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
              }`}
            >
              Z Depth
            </button>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => patch({ flipX: !t.flipX })}
              className={`p-1.5 rounded-[8px] cursor-pointer ${t.flipX ? 'bg-[var(--s5-accent-surface)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'}`}
              title="Flip Horizontal"
            >
              <FlipHorizontal2 size={14} />
            </button>
            <button
              type="button"
              onClick={() => patch({ flipY: !t.flipY })}
              className={`p-1.5 rounded-[8px] cursor-pointer ${t.flipY ? 'bg-[var(--s5-accent-surface)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'}`}
              title="Flip Vertical"
            >
              <FlipVertical2 size={14} />
            </button>
          </div>

          {moveAxis === TransformMoveAxis.XY ? (
            <div className="grid grid-cols-2 gap-3">
              <PanelSlider label="Position X" value={t.positionX} min={-240} max={240} step={1} displayValue={`${Math.round(t.positionX)}px`} onChange={(v) => patch({ positionX: v })} />
              <PanelSlider label="Position Y" value={t.positionY} min={-320} max={320} step={1} displayValue={`${Math.round(t.positionY)}px`} onChange={(v) => patch({ positionY: v })} />
            </div>
          ) : (
            <PanelSlider label="Position Z" value={t.positionZ} min={-500} max={1200} step={5} displayValue={`${Math.round(t.positionZ)}`} onChange={(v) => patch({ positionZ: v })} />
          )}

          <PanelSlider label="Opacity" value={t.opacity} min={0} max={1} step={0.01} displayValue={`${Math.round(t.opacity * 100)}%`} onChange={(v) => patch({ opacity: v })} />
        </div>
      )}

      {tab === TransformToolTab.ROTATE && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-1.5">
            {([TransformRotationAxis.Z, TransformRotationAxis.X, TransformRotationAxis.Y]).map((axis) => (
              <button
                key={axis}
                type="button"
                onClick={() => setRotAxis(axis)}
                className={`px-3.5 py-1 rounded-[8px] text-[12px] font-semibold cursor-pointer ${
                  rotAxis === axis ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
                }`}
              >
                {axis} Axis
              </button>
            ))}
          </div>
          {rotAxis === TransformRotationAxis.Z && (
            <PanelSlider label="Rotation Z" value={t.rotationDeg} min={-360} max={360} step={1} displayValue={`${Math.round(t.rotationDeg)}°`} onChange={(v) => patch({ rotationDeg: v })} />
          )}
          {rotAxis === TransformRotationAxis.X && (
            <PanelSlider label="Tilt X" value={t.rotationXDeg} min={-90} max={90} step={1} displayValue={`${Math.round(t.rotationXDeg)}°`} onChange={(v) => patch({ rotationXDeg: v })} />
          )}
          {rotAxis === TransformRotationAxis.Y && (
            <PanelSlider label="Tilt Y" value={t.rotationYDeg} min={-90} max={90} step={1} displayValue={`${Math.round(t.rotationYDeg)}°`} onChange={(v) => patch({ rotationYDeg: v })} />
          )}
        </div>
      )}

      {tab === TransformToolTab.SCALE && (
        <div className="flex flex-col gap-2.5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setLinkedScale((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-[8px] bg-[var(--s5-recessed)] text-[11px] font-semibold text-[var(--s5-text-secondary)] cursor-pointer"
            >
              {linkedScale ? <Link2 size={13} className="text-[var(--s5-accent)]" /> : <Unlink2 size={13} />}
              <span>{linkedScale ? 'Linked' : 'Unlinked'}</span>
            </button>
          </div>
          <PanelSlider
            label={linkedScale ? 'Scale' : 'Scale X'}
            value={t.scaleX}
            min={0.1}
            max={4}
            step={0.01}
            displayValue={`${Math.round(t.scaleX * 100)}%`}
            onChange={(v) => patch(linkedScale ? { scaleX: v, scaleY: v } : { scaleX: v })}
          />
          {!linkedScale && (
            <PanelSlider
              label="Scale Y"
              value={t.scaleY}
              min={0.1}
              max={4}
              step={0.01}
              displayValue={`${Math.round(t.scaleY * 100)}%`}
              onChange={(v) => patch({ scaleY: v })}
            />
          )}
        </div>
      )}
    </div>
  );
};
