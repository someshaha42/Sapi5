import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { AppRoute, THEME_MODE_LABELS, ThemeMode } from '../types/editor';
import { useEditor } from '../state/useEditorStore';

export const SettingsScreen: React.FC = () => {
  const { setRoute, settings, updateSettings, resetSettings } = useEditor();

  return (
    <div className="flex flex-col h-full w-full bg-[var(--s5-bg)] text-[var(--s5-text)] overflow-hidden">
      <header className="w-full max-w-xl mx-auto flex items-center justify-between px-4 h-14 border-b border-[var(--s5-divider)] bg-[var(--s5-bar)] shrink-0">
        <button
          type="button"
          onClick={() => setRoute(AppRoute.HOME)}
          className="w-9 h-9 rounded-[10px] hover:bg-[var(--s5-elevated)] flex items-center justify-center cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-[16px] font-semibold">Settings</h1>
        <button
          type="button"
          onClick={resetSettings}
          className="w-9 h-9 rounded-[10px] hover:bg-[var(--s5-elevated)] flex items-center justify-center text-[var(--s5-text-secondary)] cursor-pointer"
          aria-label="Reset settings"
          title="Reset to defaults"
        >
          <RotateCcw size={17} />
        </button>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto overflow-y-auto px-4 py-5 flex flex-col gap-3">
        <div className="rounded-[16px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-4 flex flex-col gap-5">
          <SettingSlider
            label="Object duration"
            valueText={`${settings.objectDurationSec.toFixed(1)}s`}
            value={settings.objectDurationSec}
            min={0.5}
            max={15}
            step={0.5}
            onChange={(v) => updateSettings({ objectDurationSec: v })}
          />
          <SettingSlider
            label="Timeline speed"
            valueText={`${settings.timelineSpeedScale.toFixed(2)}x`}
            value={settings.timelineSpeedScale}
            min={0.5}
            max={1.8}
            step={0.05}
            onChange={(v) => updateSettings({ timelineSpeedScale: v })}
          />
          <SettingSlider
            label="Touch sensitivity"
            valueText={`${settings.timelineSensitivity.toFixed(2)}x`}
            value={settings.timelineSensitivity}
            min={0.5}
            max={1.8}
            step={0.05}
            onChange={(v) => updateSettings({ timelineSensitivity: v })}
          />
          <SettingSlider
            label="Touch response time"
            valueText={`${settings.timelineTouchResponseMs}ms`}
            value={settings.timelineTouchResponseMs}
            min={100}
            max={300}
            step={10}
            onChange={(v) => updateSettings({ timelineTouchResponseMs: Math.round(v) })}
          />
        </div>

        <div className="rounded-[16px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-medium">Theme</div>
            <div className="text-[12px] text-[var(--s5-text-muted)]">Choose workspace appearance</div>
          </div>
          <select
            value={settings.themeMode}
            onChange={(e) => updateSettings({ themeMode: e.target.value as ThemeMode })}
            className="px-3 py-2 rounded-[10px] bg-[var(--s5-recessed)] border border-[var(--s5-border)] text-[13px] font-medium text-[var(--s5-text)] focus:outline-none focus:border-[var(--s5-accent)] cursor-pointer"
          >
            {Object.values(ThemeMode).map((mode) => (
              <option key={mode} value={mode}>
                {THEME_MODE_LABELS[mode]}
              </option>
            ))}
          </select>
        </div>
      </main>
    </div>
  );
};

const SettingSlider: React.FC<{
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}> = ({ label, valueText, value, min, max, step, onChange }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between text-[13px]">
      <span className="font-medium text-[var(--s5-text)]">{label}</span>
      <span className="font-mono-tabular text-[var(--s5-accent)] font-semibold">{valueText}</span>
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
