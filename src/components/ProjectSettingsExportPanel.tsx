import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Home,
  X
} from 'lucide-react';
import {
  AppRoute,
  AspectRatioPreset,
  BG_COLORS,
  CanvasBackgroundMode,
  CanvasBackgroundSettings,
  ProjectPanelMode,
  argbToHex,
  defaultLightGreyBackground
} from '../types/editor';
import { useEditor } from '../state/useEditorStore';

const RATIO_OPTIONS: Array<{ preset: AspectRatioPreset; label: string }> = [
  { preset: AspectRatioPreset.RATIO_9_16, label: '9:16' },
  { preset: AspectRatioPreset.RATIO_16_9, label: '16:9' },
  { preset: AspectRatioPreset.RATIO_4_5, label: '4:5' },
  { preset: AspectRatioPreset.RATIO_1_1, label: '1:1' },
  { preset: AspectRatioPreset.CUSTOM, label: 'Custom' }
];

const BG_SWATCHES: Array<{ label: string; argb: number }> = [
  { label: 'Pure Black', argb: BG_COLORS.PURE_BLACK },
  { label: 'Pure White', argb: BG_COLORS.PURE_WHITE },
  { label: 'Light Grey', argb: BG_COLORS.LIGHT_GREY },
  { label: 'Green', argb: BG_COLORS.GREEN }
];

export const ProjectSettingsExportPanel: React.FC = () => {
  const {
    projectPanelMode,
    setProjectPanelMode,
    activeProject,
    updateActiveProject,
    createProjectAndOpen,
    setRoute,
    activeExport,
    startExport,
    cancelExport,
    clearExportBanner
  } = useEditor();

  const isCreate = projectPanelMode === ProjectPanelMode.CREATE_PROJECT;

  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>(
    isCreate ? AspectRatioPreset.RATIO_9_16 : activeProject.aspectRatio
  );
  const [customW, setCustomW] = useState<string>(String(isCreate ? 1080 : activeProject.customAspectWidth));
  const [customH, setCustomH] = useState<string>(String(isCreate ? 1920 : activeProject.customAspectHeight));
  const [canvasBg, setCanvasBg] = useState<CanvasBackgroundSettings>(
    isCreate ? defaultLightGreyBackground() : activeProject.canvasBackground
  );

  if (!projectPanelMode) return null;

  const handleClose = () => {
    if (activeExport?.status === 'EXPORTING') return;
    clearExportBanner();
    setProjectPanelMode(null);
  };

  const handlePrimaryAction = () => {
    const w = Math.max(100, parseInt(customW, 10) || 1080);
    const h = Math.max(100, parseInt(customH, 10) || 1920);
    if (isCreate) {
      createProjectAndOpen({
        aspectRatio,
        customAspectWidth: w,
        customAspectHeight: h,
        canvasBackground: canvasBg
      });
    } else {
      const updated = {
        ...activeProject,
        aspectRatio,
        customAspectWidth: w,
        customAspectHeight: h,
        canvasBackground: canvasBg
      };
      updateActiveProject(() => updated, true);
      startExport(updated);
    }
  };

  const specs = [
    ['Resolution', '1280 × 720'],
    ['Frame Rate', '25 FPS'],
    ['Video Bitrate', '5 Mbps'],
    ['Bitrate Mode', 'VBR'],
    ['Keyframe Interval', '5 sec'],
    ['Color Depth', '8-bit YUV420'],
    ['Color Standard', 'BT.709 (SDR)'],
    ['Color Range', 'Limited 16-235'],
    ['Chroma', 'YUV 4:2:0'],
    ['Container', 'MP4 / WebM'],
    ['Audio Codec', 'AAC-LC'],
    ['Audio Bitrate', '96 kbps'],
    ['Sample Rate', '44 kHz'],
    ['Channels', 'Stereo (L/R)'],
    ['Encoder', 'Browser MediaRecorder']
  ];

  // Progress / Done / Error View during Editor Export
  if (!isCreate && activeExport) {
    const pct = activeExport.progress;
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ - (pct / 100) * circ;

    return (
      <div className="fixed inset-0 z-50 bg-[var(--s5-bg)] text-[var(--s5-text)] flex flex-col items-center justify-center p-6">
        {activeExport.status === 'EXPORTING' && (
          <div className="flex flex-col items-center text-center max-w-xs w-full">
            <div className="relative w-36 h-36 flex items-center justify-center mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--s5-elevated)" strokeWidth="8" />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="var(--s5-accent)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-150"
                />
              </svg>
              <span className="absolute text-[26px] font-bold font-mono-tabular">{pct}%</span>
            </div>
            <h2 className="text-[18px] font-semibold">Exporting {activeExport.projectName}</h2>
            <p className="text-[13px] text-[var(--s5-text-muted)] mt-1">
              Rendering frames in your browser…
            </p>
            <button
              type="button"
              onClick={cancelExport}
              className="mt-8 px-6 py-2.5 rounded-[12px] bg-[var(--s5-elevated)] hover:bg-[var(--s5-pressed)] text-[14px] font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        {activeExport.status === 'DONE' && activeExport.result && (
          <div className="flex flex-col items-center text-center max-w-xs w-full">
            <div className="w-16 h-16 rounded-full bg-[var(--s5-success-surface)] text-[var(--s5-success)] flex items-center justify-center mb-4">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-[19px] font-semibold">Export Complete</h2>
            <p className="text-[13px] text-[var(--s5-text-muted)] mt-1">
              {activeExport.result.fileName} ({(activeExport.result.sizeBytes / 1024 / 1024).toFixed(2)} MB)
            </p>
            <a
              href={activeExport.result.blobUrl}
              download={activeExport.result.fileName}
              className="mt-6 w-full py-3 rounded-[12px] bg-[var(--s5-accent)] hover:bg-[var(--s5-accent-deep)] text-white text-[14px] font-semibold flex items-center justify-center gap-2"
            >
              <Download size={17} /> Download Video
            </a>
            <button
              type="button"
              onClick={handleClose}
              className="mt-3 w-full py-2.5 rounded-[12px] bg-[var(--s5-elevated)] text-[14px] font-medium cursor-pointer"
            >
              Back to Editor
            </button>
          </div>
        )}

        {activeExport.status === 'ERROR' && (
          <div className="flex flex-col items-center text-center max-w-xs w-full">
            <div className="w-16 h-16 rounded-full bg-[var(--s5-danger-surface)] text-[var(--s5-danger)] flex items-center justify-center mb-4">
              <AlertCircle size={36} />
            </div>
            <h2 className="text-[18px] font-semibold">Export Failed</h2>
            <p className="text-[13px] text-[var(--s5-text-muted)] mt-1">
              {activeExport.errorMessage || 'An unexpected error occurred.'}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full py-2.5 rounded-[12px] bg-[var(--s5-elevated)] text-[14px] font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[var(--s5-bg)] text-[var(--s5-text)] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="w-full max-w-xl mx-auto flex items-center justify-between px-4 h-14 border-b border-[var(--s5-divider)] bg-[var(--s5-bar)] shrink-0">
        <div className="flex items-center gap-2">
          {!isCreate && (
            <button
              type="button"
              onClick={() => {
                setProjectPanelMode(null);
                setRoute(AppRoute.HOME);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] bg-[var(--s5-elevated)] hover:bg-[var(--s5-pressed)] text-[13px] font-medium cursor-pointer"
              title="Back to Home"
            >
              <Home size={15} />
              <span>Home</span>
            </button>
          )}
        </div>
        <h1 className="text-[16px] font-semibold">
          {isCreate ? 'New Project' : 'Export & Settings'}
        </h1>
        <button
          type="button"
          onClick={handleClose}
          className="w-9 h-9 rounded-[10px] hover:bg-[var(--s5-elevated)] flex items-center justify-center cursor-pointer"
          aria-label="Close"
        >
          <X size={20} />
        </button>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto overflow-y-auto px-4 py-5 flex flex-col gap-4 pb-24">
        {/* Aspect Ratio */}
        <section className="rounded-[16px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-4">
          <h2 className="text-[13px] font-semibold text-[var(--s5-text-secondary)] mb-3">Aspect Ratio</h2>
          <div className="grid grid-cols-5 gap-2">
            {RATIO_OPTIONS.map((opt) => (
              <button
                key={opt.preset}
                type="button"
                onClick={() => setAspectRatio(opt.preset)}
                className={`py-2.5 rounded-[10px] text-[13px] font-semibold border transition-colors cursor-pointer ${
                  aspectRatio === opt.preset
                    ? 'bg-[var(--s5-accent)] text-white border-[var(--s5-accent)]'
                    : 'bg-[var(--s5-recessed)] text-[var(--s5-text)] border-transparent hover:border-[var(--s5-border)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {aspectRatio === AspectRatioPreset.CUSTOM && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <label className="flex flex-col gap-1 text-[12px] text-[var(--s5-text-muted)]">
                Width (px)
                <input
                  type="number"
                  value={customW}
                  onChange={(e) => setCustomW(e.target.value)}
                  className="px-3 py-2 rounded-[10px] bg-[var(--s5-recessed)] border border-[var(--s5-border)] text-[13px] text-[var(--s5-text)] font-mono-tabular"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] text-[var(--s5-text-muted)]">
                Height (px)
                <input
                  type="number"
                  value={customH}
                  onChange={(e) => setCustomH(e.target.value)}
                  className="px-3 py-2 rounded-[10px] bg-[var(--s5-recessed)] border border-[var(--s5-border)] text-[13px] text-[var(--s5-text)] font-mono-tabular"
                />
              </label>
            </div>
          )}
        </section>

        {/* Canvas Background */}
        <section className="rounded-[16px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-4">
          <h2 className="text-[13px] font-semibold text-[var(--s5-text-secondary)] mb-3">Canvas Background</h2>
          <div className="grid grid-cols-5 gap-2">
            {BG_SWATCHES.map((sw) => {
              const active = canvasBg.mode === CanvasBackgroundMode.SOLID_COLOR && canvasBg.colorArgb === sw.argb;
              return (
                <button
                  key={sw.label}
                  type="button"
                  onClick={() => setCanvasBg({ ...canvasBg, mode: CanvasBackgroundMode.SOLID_COLOR, colorArgb: sw.argb })}
                  className={`flex flex-col items-center gap-1.5 py-2 rounded-[10px] border cursor-pointer ${
                    active ? 'border-[var(--s5-accent)] bg-[var(--s5-accent-surface)]' : 'border-transparent bg-[var(--s5-recessed)]'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full border border-black/15"
                    style={{ backgroundColor: argbToHex(sw.argb) }}
                  />
                  <span className="text-[10px] font-medium truncate w-full text-center px-1">{sw.label.split(' ').pop()}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCanvasBg({ ...canvasBg, mode: CanvasBackgroundMode.BLUR })}
              className={`flex flex-col items-center gap-1.5 py-2 rounded-[10px] border cursor-pointer ${
                canvasBg.mode === CanvasBackgroundMode.BLUR
                  ? 'border-[var(--s5-accent)] bg-[var(--s5-accent-surface)]'
                  : 'border-transparent bg-[var(--s5-recessed)]'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 blur-[1px]" />
              <span className="text-[10px] font-medium">Blur</span>
            </button>
          </div>

          {canvasBg.mode === CanvasBackgroundMode.BLUR && (
            <div className="mt-4 flex flex-col gap-1">
              <div className="flex justify-between text-[12px]">
                <span className="text-[var(--s5-text-secondary)]">Blur intensity</span>
                <span className="font-mono-tabular font-semibold">{Math.round(canvasBg.blurIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                className="s5-slider"
                min={0.1}
                max={1}
                step={0.05}
                value={canvasBg.blurIntensity}
                onChange={(e) => setCanvasBg({ ...canvasBg, blurIntensity: parseFloat(e.target.value) })}
              />
            </div>
          )}
        </section>

        {/* Fixed Output Specs */}
        <section className="rounded-[16px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] p-4">
          <h2 className="text-[13px] font-semibold text-[var(--s5-text-secondary)] mb-3">Output Specifications</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
            {specs.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-1 border-b border-[var(--s5-divider)]/60">
                <span className="text-[var(--s5-text-muted)]">{k}</span>
                <span className="font-mono-tabular font-medium text-[var(--s5-text)]">{v}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Primary Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-[var(--s5-bar)] border-t border-[var(--s5-divider)] px-4 py-3">
        <div className="max-w-xl mx-auto flex gap-2.5">
          {!isCreate && (
            <button
              type="button"
              onClick={() => {
                const w = Math.max(100, parseInt(customW, 10) || 1080);
                const h = Math.max(100, parseInt(customH, 10) || 1920);
                updateActiveProject(
                  (p) => ({ ...p, aspectRatio, customAspectWidth: w, customAspectHeight: h, canvasBackground: canvasBg }),
                  true
                );
                setProjectPanelMode(null);
              }}
              className="px-4 py-3 rounded-[12px] bg-[var(--s5-elevated)] hover:bg-[var(--s5-pressed)] text-[14px] font-semibold cursor-pointer"
            >
              Apply
            </button>
          )}
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="flex-1 py-3 rounded-[12px] bg-[var(--s5-accent)] hover:bg-[var(--s5-accent-deep)] text-white text-[14px] font-semibold cursor-pointer"
          >
            {isCreate ? 'Create Project' : 'Export Video'}
          </button>
        </div>
      </div>
    </div>
  );
};
