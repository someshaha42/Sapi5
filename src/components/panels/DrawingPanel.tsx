import React from 'react';
import { Brush, Eraser, PaintBucket, Redo2, Sliders, Trash2, Undo2 } from 'lucide-react';
import { DrawingBrushType, DrawingToolTab } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { ColorRow, PanelSlider, STANDARD_SWATCHES } from '../ui/SharedControls';

const BRUSH_OPTIONS: Array<{ type: DrawingBrushType; label: string }> = [
  { type: DrawingBrushType.SOLID, label: 'Solid' },
  { type: DrawingBrushType.DASHED, label: 'Dashed' },
  { type: DrawingBrushType.NEON_GLOW, label: 'Neon' },
  { type: DrawingBrushType.MARKER, label: 'Marker' },
  { type: DrawingBrushType.FREEHAND_ARROW, label: 'Arrow' },
  { type: DrawingBrushType.LINE_ARROW, label: 'Line →' },
  { type: DrawingBrushType.DOUBLE_ARROW, label: '← →' },
  { type: DrawingBrushType.CROSS_X, label: 'Cross X' },
  { type: DrawingBrushType.RECT_OUTLINE, label: 'Rect' },
  { type: DrawingBrushType.RECT_FILLED, label: 'Rect Fill' },
  { type: DrawingBrushType.OVAL_OUTLINE, label: 'Oval' },
  { type: DrawingBrushType.OVAL_FILLED, label: 'Oval Fill' },
  { type: DrawingBrushType.BLUR, label: 'Blur' }
];

export const DrawingPanel: React.FC = () => {
  const { drawingState, setDrawingState } = useEditor();

  const undoDraw = () => {
    setDrawingState((prev) => {
      if (prev.undoStack.length === 0) return prev;
      const last = prev.undoStack[prev.undoStack.length - 1];
      return {
        ...prev,
        undoStack: prev.undoStack.slice(0, -1),
        redoStack: [...prev.redoStack, prev.draftData],
        draftData: last
      };
    });
  };

  const redoDraw = () => {
    setDrawingState((prev) => {
      if (prev.redoStack.length === 0) return prev;
      const next = prev.redoStack[prev.redoStack.length - 1];
      return {
        ...prev,
        redoStack: prev.redoStack.slice(0, -1),
        undoStack: [...prev.undoStack, prev.draftData],
        draftData: next
      };
    });
  };

  const clearDraw = () => {
    setDrawingState((prev) => ({
      ...prev,
      undoStack: [...prev.undoStack.slice(-24), prev.draftData],
      redoStack: [],
      draftData: { strokes: [], fillColorArgb: null }
    }));
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Top tab & history actions */}
      <div className="flex items-center gap-1.5">
        {([
          [DrawingToolTab.BRUSH, 'Brush', Brush],
          [DrawingToolTab.ERASER, 'Eraser', Eraser],
          [DrawingToolTab.FILL, 'Fill', PaintBucket],
          [DrawingToolTab.SETTINGS, 'Adjust', Sliders]
        ] as const).map(([tab, label, Icon]) => (
          <button
            key={tab}
            type="button"
            onClick={() => setDrawingState((p) => ({ ...p, activeTab: tab }))}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] text-[12px] font-semibold cursor-pointer ${
              drawingState.activeTab === tab
                ? 'bg-[var(--s5-accent)] text-white'
                : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'
            }`}
          >
            <Icon size={13} />
            <span>{label}</span>
          </button>
        ))}
        <div className="flex-1" />
        <button type="button" onClick={undoDraw} disabled={drawingState.undoStack.length === 0} className="p-1.5 rounded-[8px] bg-[var(--s5-recessed)] disabled:opacity-35 cursor-pointer" title="Undo stroke"><Undo2 size={14} /></button>
        <button type="button" onClick={redoDraw} disabled={drawingState.redoStack.length === 0} className="p-1.5 rounded-[8px] bg-[var(--s5-recessed)] disabled:opacity-35 cursor-pointer" title="Redo stroke"><Redo2 size={14} /></button>
        <button type="button" onClick={clearDraw} className="p-1.5 rounded-[8px] bg-[var(--s5-danger-surface)] text-[var(--s5-danger)] cursor-pointer" title="Clear canvas"><Trash2 size={14} /></button>
      </div>

      {drawingState.activeTab === DrawingToolTab.BRUSH && (
        <>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {BRUSH_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => setDrawingState((p) => ({ ...p, brushType: opt.type }))}
                className={`px-2.5 py-1.5 rounded-[9px] text-[11px] font-semibold whitespace-nowrap cursor-pointer border ${
                  drawingState.brushType === opt.type
                    ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                    : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <ColorRow
            valueArgb={drawingState.brushColorArgb}
            palette={STANDARD_SWATCHES}
            onChange={(c) => setDrawingState((p) => ({ ...p, brushColorArgb: c }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <PanelSlider label="Size" value={drawingState.brushSize} min={2} max={140} step={1} displayValue={`${Math.round(drawingState.brushSize)}px`} onChange={(v) => setDrawingState((p) => ({ ...p, brushSize: v }))} />
            <PanelSlider label="Opacity" value={drawingState.brushOpacity} min={0.1} max={1} step={0.05} displayValue={`${Math.round(drawingState.brushOpacity * 100)}%`} onChange={(v) => setDrawingState((p) => ({ ...p, brushOpacity: v }))} />
          </div>
        </>
      )}

      {drawingState.activeTab === DrawingToolTab.ERASER && (
        <PanelSlider label="Eraser Size" value={drawingState.eraserSize} min={8} max={180} step={2} displayValue={`${Math.round(drawingState.eraserSize)}px`} onChange={(v) => setDrawingState((p) => ({ ...p, eraserSize: v }))} />
      )}

      {drawingState.activeTab === DrawingToolTab.FILL && (
        <div className="flex flex-col gap-2">
          <p className="text-[12px] text-[var(--s5-text-muted)]">Select a color and tap the preview canvas to fill.</p>
          <ColorRow
            valueArgb={drawingState.brushColorArgb}
            palette={STANDARD_SWATCHES}
            onChange={(c) => setDrawingState((p) => ({ ...p, brushColorArgb: c }))}
          />
        </div>
      )}

      {drawingState.activeTab === DrawingToolTab.SETTINGS && (
        <div className="grid grid-cols-2 gap-3">
          <PanelSlider label="Hardness" value={drawingState.brushHardness} min={0.1} max={1} step={0.05} displayValue={`${Math.round(drawingState.brushHardness * 100)}%`} onChange={(v) => setDrawingState((p) => ({ ...p, brushHardness: v }))} />
          <PanelSlider label="Smoothing" value={drawingState.brushSmoothing} min={0} max={1} step={0.05} displayValue={`${Math.round(drawingState.brushSmoothing * 100)}%`} onChange={(v) => setDrawingState((p) => ({ ...p, brushSmoothing: v }))} />
        </div>
      )}
    </div>
  );
};
