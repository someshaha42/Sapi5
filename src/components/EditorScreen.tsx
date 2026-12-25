import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Gauge,
  ImagePlus,
  Layers,
  Move,
  Palette,
  Pause,
  PenTool,
  Play,
  Redo2,
  Scan,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Volume2
} from 'lucide-react';
import {
  OPTION_PANEL_TITLES,
  OptionPanelType,
  ProjectPanelMode
} from '../types/editor';
import { useEditor } from '../state/useEditorStore';
import { CanvasPreview } from './CanvasPreview';
import { TimelineBar } from './TimelineBar';
import { FullscreenPlayer } from './FullscreenPlayer';
import { MediaPanel } from './panels/MediaPanel';
import { TransformPanel } from './panels/TransformPanel';
import { MaskPanel } from './panels/MaskPanel';
import { DrawingPanel } from './panels/DrawingPanel';
import { ShadowPanel } from './panels/ShadowPanel';
import { EffectPanel } from './panels/EffectPanel';
import { SpeedPanel } from './panels/SpeedPanel';
import { CurveGraphPanel } from './panels/CurveGraphPanel';
import { TextPanel } from './panels/TextPanel';
import { FilterPanel } from './panels/FilterPanel';
import { VolumePanel } from './panels/VolumePanel';
import { CanvasBackgroundPanel } from './panels/CanvasBackgroundPanel';

interface ToolItem {
  id: string;
  label: string;
  icon: React.FC<{ size?: number; className?: string }>;
  onClick: () => void;
  active?: boolean;
}

export const EditorScreen: React.FC = () => {
  const {
    canUndo,
    canRedo,
    undo,
    redo,
    isPlaying,
    togglePlayPause,
    deleteSelectedLayer,
    splitSelectedLayer,
    selectedLayerId,
    activeOptionPanel,
    openOptionPanel,
    setProjectPanelMode,
    toastMessage
  } = useEditor();

  const [toolbarPage, setToolbarPage] = useState<0 | 1>(0);
  const [panelHeight, setPanelHeight] = useState<number>(218);

  const page0: ToolItem[] = [
    { id: 'export', label: 'Export', icon: Download, onClick: () => setProjectPanelMode(ProjectPanelMode.EDITOR_EXPORT) },
    { id: 'media', label: 'Media', icon: ImagePlus, onClick: () => openOptionPanel(OptionPanelType.MEDIA), active: activeOptionPanel === OptionPanelType.MEDIA },
    { id: 'speed', label: 'Speed', icon: Gauge, onClick: () => openOptionPanel(OptionPanelType.SPEED), active: activeOptionPanel === OptionPanelType.SPEED },
    { id: 'transform', label: 'Transform', icon: Move, onClick: () => openOptionPanel(OptionPanelType.TRANSFORM), active: activeOptionPanel === OptionPanelType.TRANSFORM },
    { id: 'mask', label: 'Mask', icon: Scan, onClick: () => openOptionPanel(OptionPanelType.MASK), active: activeOptionPanel === OptionPanelType.MASK },
    { id: 'drawing', label: 'Drawing', icon: PenTool, onClick: () => openOptionPanel(OptionPanelType.DRAWING), active: activeOptionPanel === OptionPanelType.DRAWING }
  ];

  const page1: ToolItem[] = [
    { id: 'shadow', label: 'Shadow', icon: Layers, onClick: () => openOptionPanel(OptionPanelType.SHADOW), active: activeOptionPanel === OptionPanelType.SHADOW },
    { id: 'effect', label: 'Effect', icon: Sparkles, onClick: () => openOptionPanel(OptionPanelType.EFFECT), active: activeOptionPanel === OptionPanelType.EFFECT },
    { id: 'text', label: 'Text', icon: Type, onClick: () => openOptionPanel(OptionPanelType.TEXT), active: activeOptionPanel === OptionPanelType.TEXT },
    { id: 'filter', label: 'Filter', icon: SlidersHorizontal, onClick: () => openOptionPanel(OptionPanelType.FILTER), active: activeOptionPanel === OptionPanelType.FILTER },
    { id: 'volume', label: 'Volume', icon: Volume2, onClick: () => openOptionPanel(OptionPanelType.VOLUME), active: activeOptionPanel === OptionPanelType.VOLUME },
    { id: 'bg', label: 'Canvas', icon: Palette, onClick: () => openOptionPanel(OptionPanelType.CANVAS_BACKGROUND), active: activeOptionPanel === OptionPanelType.CANVAS_BACKGROUND }
  ];

  const renderPanelContent = () => {
    switch (activeOptionPanel) {
      case OptionPanelType.MEDIA:
        return <MediaPanel />;
      case OptionPanelType.TRANSFORM:
        return <TransformPanel />;
      case OptionPanelType.MASK:
        return <MaskPanel />;
      case OptionPanelType.DRAWING:
        return <DrawingPanel />;
      case OptionPanelType.SHADOW:
        return <ShadowPanel />;
      case OptionPanelType.EFFECT:
        return <EffectPanel />;
      case OptionPanelType.SPEED:
        return <SpeedPanel />;
      case OptionPanelType.CURVE_GRAPH:
        return <CurveGraphPanel />;
      case OptionPanelType.TEXT:
        return <TextPanel />;
      case OptionPanelType.FILTER:
        return <FilterPanel />;
      case OptionPanelType.VOLUME:
        return <VolumePanel />;
      case OptionPanelType.CANVAS_BACKGROUND:
        return <CanvasBackgroundPanel />;
      default:
        return null;
    }
  };

  const handleResizeDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const startY = e.clientY;
    const startH = panelHeight;
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(150, Math.min(360, startH + (startY - ev.clientY)));
      setPanelHeight(next);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const items = toolbarPage === 0 ? page0 : page1;

  return (
    <div className="flex flex-col h-full w-full bg-[var(--s5-bg)] text-[var(--s5-text)] overflow-hidden">
      {/* Live Maximized Canvas Preview */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <CanvasPreview compact={Boolean(activeOptionPanel)} />
      </div>

      {/* 50px Transport Control Bar */}
      {!activeOptionPanel && (
        <div className="h-[50px] w-full bg-[var(--s5-bar)] border-t border-[var(--s5-divider)] px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            <ControlButton onClick={undo} disabled={!canUndo} label="Undo">
              <Undo2 size={18} />
            </ControlButton>
            <ControlButton onClick={redo} disabled={!canRedo} label="Redo">
              <Redo2 size={18} />
            </ControlButton>
          </div>

          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="w-10 h-10 rounded-full bg-[var(--s5-accent)] hover:bg-[var(--s5-accent-deep)] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>

          <div className="flex items-center gap-1.5">
            <ControlButton onClick={deleteSelectedLayer} disabled={!selectedLayerId} label="Delete layer" danger>
              <Trash2 size={18} />
            </ControlButton>
            <ControlButton onClick={splitSelectedLayer} disabled={!selectedLayerId} label="Split clip">
              <Scissors size={18} />
            </ControlButton>
          </div>
        </div>
      )}

      {/* Timeline (Full multi-track OR focused single-layer strip) */}
      <TimelineBar />

      {/* Active Option Panel Drawer */}
      {activeOptionPanel && (
        <div
          style={{ height: panelHeight }}
          className="w-full bg-[var(--s5-bar)] flex flex-col overflow-hidden shrink-0"
        >
          {/* Resize Handle */}
          <div
            onPointerDown={handleResizeDrag}
            className="h-5 w-full flex items-center justify-center cursor-ns-resize shrink-0"
          >
            <span className="w-10 h-1 rounded-full bg-[var(--s5-border)]" />
          </div>
          <div className="px-3 pb-1 flex items-center justify-between shrink-0">
            <span className="text-[12px] font-semibold text-[var(--s5-text-secondary)]">
              {OPTION_PANEL_TITLES[activeOptionPanel]}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto no-scrollbar">
            {renderPanelContent()}
          </div>
        </div>
      )}

      {/* 2-Page Bottom Toolbar */}
      <nav className="h-[64px] w-full bg-[var(--s5-bar)] border-t border-[var(--s5-divider)] px-1.5 flex items-center gap-1 shrink-0">
        {toolbarPage === 1 && (
          <button
            type="button"
            onClick={() => setToolbarPage(0)}
            aria-label="Previous tools"
            className="w-7 h-11 rounded-[10px] hover:bg-[var(--s5-elevated)] flex items-center justify-center text-[var(--s5-text-muted)] shrink-0 cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
        )}

        <div className="flex-1 grid grid-cols-6 gap-1">
          {items.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={tool.onClick}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-[12px] transition-colors cursor-pointer ${
                  tool.active
                    ? 'bg-[var(--s5-accent-surface)] text-[var(--s5-accent)]'
                    : 'hover:bg-[var(--s5-elevated)] text-[var(--s5-text-secondary)]'
                }`}
              >
                <Icon size={18} />
                <span className="text-[10px] font-semibold leading-none truncate max-w-full">{tool.label}</span>
              </button>
            );
          })}
        </div>

        {toolbarPage === 0 && (
          <button
            type="button"
            onClick={() => setToolbarPage(1)}
            aria-label="More tools"
            className="w-7 h-11 rounded-[10px] hover:bg-[var(--s5-elevated)] flex items-center justify-center text-[var(--s5-text-muted)] shrink-0 cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </nav>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-[12px] bg-[var(--s5-text)] text-[var(--s5-bar)] text-[12px] font-semibold shadow-lg pointer-events-none">
          {toastMessage}
        </div>
      )}

      <FullscreenPlayer />
    </div>
  );
};

const ControlButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label: string;
  danger?: boolean;
  children: React.ReactNode;
}> = ({ onClick, disabled, label, danger, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className={`w-9 h-9 rounded-[10px] flex items-center justify-center transition-colors disabled:opacity-30 cursor-pointer ${
      danger
        ? 'hover:bg-[var(--s5-danger-surface)] hover:text-[var(--s5-danger)] text-[var(--s5-text-secondary)]'
        : 'hover:bg-[var(--s5-elevated)] text-[var(--s5-text-secondary)]'
    }`}
  >
    {children}
  </button>
);
