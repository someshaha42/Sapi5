import React from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { TextAlignMode, TextCaseMode, defaultTextStyle } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { ColorRow, PanelSlider, STANDARD_SWATCHES } from '../ui/SharedControls';

const FONTS = ['Bebas Neue', 'Inter', 'Permanent Marker', 'JetBrains Mono'];

export const TextPanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer, addTextLayer } = useEditor();
  const layer = activeProject.layers.find((l) => l.id === selectedLayerId && l.textStyle);

  if (!layer || !layer.textStyle) {
    return (
      <div className="p-4 flex flex-col items-center gap-3">
        <p className="text-[13px] text-[var(--s5-text-muted)]">No text layer selected.</p>
        <button
          type="button"
          onClick={addTextLayer}
          className="px-4 py-2 rounded-[10px] bg-[var(--s5-accent)] text-white text-[13px] font-semibold cursor-pointer"
        >
          Add Text Layer
        </button>
      </div>
    );
  }

  const ts = layer.textStyle;
  const patch = (next: Partial<typeof ts>) =>
    updateLayer(layer.id, (l) => ({ ...l, textStyle: { ...(l.textStyle ?? defaultTextStyle()), ...next } }), false);

  return (
    <div className="flex flex-col gap-2.5 p-3">
      <input
        type="text"
        value={ts.text}
        onChange={(e) => patch({ text: e.target.value })}
        placeholder="Enter text..."
        className="w-full px-3 py-2 rounded-[10px] bg-[var(--s5-recessed)] border border-[var(--s5-border)] text-[14px] text-[var(--s5-text)] focus:outline-none focus:border-[var(--s5-accent)]"
      />

      {/* Fonts */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {FONTS.map((font) => (
          <button
            key={font}
            type="button"
            onClick={() => patch({ fontName: font })}
            style={{ fontFamily: `"${font}", sans-serif` }}
            className={`px-3 py-1.5 rounded-[9px] text-[13px] whitespace-nowrap border cursor-pointer ${
              ts.fontName === font
                ? 'bg-[var(--s5-accent-surface)] border-[var(--s5-accent)] text-[var(--s5-accent)]'
                : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text)]'
            }`}
          >
            {font}
          </button>
        ))}
      </div>

      {/* Style Toggles */}
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => patch({ isBold: !ts.isBold })} className={`p-2 rounded-[8px] cursor-pointer ${ts.isBold ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)]'}`}><Bold size={14} /></button>
        <button type="button" onClick={() => patch({ isItalic: !ts.isItalic })} className={`p-2 rounded-[8px] cursor-pointer ${ts.isItalic ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)]'}`}><Italic size={14} /></button>
        <button type="button" onClick={() => patch({ isUnderline: !ts.isUnderline })} className={`p-2 rounded-[8px] cursor-pointer ${ts.isUnderline ? 'bg-[var(--s5-accent)] text-white' : 'bg-[var(--s5-recessed)]'}`}><Underline size={14} /></button>
        <div className="w-px h-5 bg-[var(--s5-divider)] mx-1" />
        {([TextCaseMode.UPPER, TextCaseMode.TITLE, TextCaseMode.LOWER]).map((cm) => (
          <button
            key={cm}
            type="button"
            onClick={() => patch({ caseMode: cm })}
            className={`px-2 py-1.5 rounded-[8px] text-[11px] font-semibold cursor-pointer ${ts.caseMode === cm ? 'bg-[var(--s5-accent-surface)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'}`}
          >
            {cm === TextCaseMode.UPPER ? 'AA' : cm === TextCaseMode.LOWER ? 'aa' : 'Aa'}
          </button>
        ))}
        <div className="flex-1" />
        {([TextAlignMode.START, TextAlignMode.CENTER, TextAlignMode.END]).map((al) => (
          <button
            key={al}
            type="button"
            onClick={() => patch({ alignMode: al })}
            className={`px-2 py-1.5 rounded-[8px] text-[11px] font-semibold cursor-pointer ${ts.alignMode === al ? 'bg-[var(--s5-accent-surface)] text-[var(--s5-accent)]' : 'bg-[var(--s5-recessed)] text-[var(--s5-text-secondary)]'}`}
          >
            {al[0]}
          </button>
        ))}
      </div>

      <ColorRow valueArgb={ts.colorArgb} palette={STANDARD_SWATCHES} onChange={(c) => patch({ colorArgb: c })} />
      <div className="grid grid-cols-2 gap-3">
        <PanelSlider label="Size" value={ts.fontSizeSp} min={12} max={96} step={1} displayValue={`${Math.round(ts.fontSizeSp)}`} onChange={(v) => patch({ fontSizeSp: v })} />
        <PanelSlider label="Spacing" value={ts.letterSpacing} min={-4} max={16} step={0.5} displayValue={`${ts.letterSpacing.toFixed(1)}`} onChange={(v) => patch({ letterSpacing: v })} />
      </div>
    </div>
  );
};
