import React from 'react';
import { BG_COLORS, CanvasBackgroundMode } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { ColorRow, PanelSlider, SegmentedRow } from '../ui/SharedControls';

const BG_PALETTE = [
  BG_COLORS.LIGHT_GREY,
  BG_COLORS.PURE_WHITE,
  BG_COLORS.PURE_BLACK,
  BG_COLORS.GREEN,
  0xff2563eb,
  0xff6366f1,
  0xffef4444,
  0xfff59e0b
];

export const CanvasBackgroundPanel: React.FC = () => {
  const { activeProject, updateActiveProject } = useEditor();
  const bg = activeProject.canvasBackground;

  const setBg = (next: Partial<typeof bg>) => {
    updateActiveProject((p) => ({ ...p, canvasBackground: { ...p.canvasBackground, ...next } }), false);
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <SegmentedRow
        activeId={bg.mode}
        onSelect={(id) => setBg({ mode: id as CanvasBackgroundMode })}
        options={[
          { id: CanvasBackgroundMode.SOLID_COLOR, label: 'Color' },
          { id: CanvasBackgroundMode.BLUR, label: 'Blur' },
          { id: CanvasBackgroundMode.CHECKERBOARD, label: 'Transparent' }
        ]}
      />
      {bg.mode === CanvasBackgroundMode.SOLID_COLOR && (
        <ColorRow valueArgb={bg.colorArgb} palette={BG_PALETTE} onChange={(c) => setBg({ colorArgb: c })} />
      )}
      {bg.mode === CanvasBackgroundMode.BLUR && (
        <PanelSlider
          label="Blur Intensity"
          value={bg.blurIntensity}
          min={0.1}
          max={1}
          step={0.05}
          displayValue={`${Math.round(bg.blurIntensity * 100)}%`}
          onChange={(v) => setBg({ blurIntensity: v })}
        />
      )}
    </div>
  );
};
