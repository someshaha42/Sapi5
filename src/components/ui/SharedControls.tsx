import React from 'react';
import { argbToHex, hexToArgb } from '../../types/editor';

export const PanelSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (value: number) => void;
}> = ({ label, value, min, max, step = 0.01, displayValue, onChange }) => (
  <div className="flex flex-col gap-0.5">
    <div className="flex items-center justify-between text-[12px]">
      <span className="text-[var(--s5-text-secondary)] font-medium">{label}</span>
      <span className="font-mono-tabular text-[var(--s5-text)] font-semibold">
        {displayValue ?? value.toFixed(2)}
      </span>
    </div>
    <input
      type="range"
      className="s5-slider"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

export const ColorRow: React.FC<{
  valueArgb: number;
  palette: number[];
  onChange: (argb: number) => void;
  label?: string;
}> = ({ valueArgb, palette, onChange, label }) => (
  <div className="flex flex-col gap-1.5">
    {label && <span className="text-[12px] font-medium text-[var(--s5-text-secondary)]">{label}</span>}
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
      <label className="w-7 h-7 rounded-full border border-[var(--s5-border)] overflow-hidden shrink-0 cursor-pointer relative" title="Custom color">
        <input
          type="color"
          value={argbToHex(valueArgb)}
          onChange={(e) => onChange(hexToArgb(e.target.value))}
          className="absolute inset-0 w-10 h-10 -top-1 -left-1 cursor-pointer opacity-0"
        />
        <span
          className="block w-full h-full"
          style={{
            background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)'
          }}
        />
      </label>
      {palette.map((c) => {
        const active = (c >>> 0) === (valueArgb >>> 0);
        return (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            className={`w-7 h-7 rounded-full shrink-0 border-2 transition-transform cursor-pointer ${
              active ? 'border-[var(--s5-accent)] scale-110' : 'border-black/15'
            }`}
            style={{ backgroundColor: argbToHex(c) }}
            aria-label={`Color ${argbToHex(c)}`}
          />
        );
      })}
    </div>
  </div>
);

export const SegmentedRow: React.FC<{
  options: Array<{ id: string; label: string }>;
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}> = ({ options, activeId, onSelect, className = '' }) => (
  <div className={`flex items-center gap-1 p-1 rounded-[10px] bg-[var(--s5-recessed)] ${className}`}>
    {options.map((opt) => (
      <button
        key={opt.id}
        type="button"
        onClick={() => onSelect(opt.id)}
        className={`flex-1 py-1.5 px-2.5 rounded-[8px] text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
          activeId === opt.id
            ? 'bg-[var(--s5-bar)] text-[var(--s5-accent)] shadow-xs'
            : 'text-[var(--s5-text-secondary)] hover:text-[var(--s5-text)]'
        }`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export const STANDARD_SWATCHES: number[] = [
  0xffffffff,
  0xff000000,
  0xffff1a1a,
  0xff2563eb,
  0xff16a34a,
  0xfff59e0b,
  0xff9333ea,
  0xffec4899,
  0xff06b6d4,
  0xff64748b
];
