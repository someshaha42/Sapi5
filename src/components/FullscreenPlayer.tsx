import React from 'react';
import { Minimize2, Pause, Play } from 'lucide-react';
import { useEditor } from '../state/useEditorStore';
import { CanvasPreview } from './CanvasPreview';
import { formatTimeUs, getProjectEndingPointUs } from '../types/editor';

export const FullscreenPlayer: React.FC = () => {
  const {
    isFullscreen,
    setIsFullscreen,
    isPlaying,
    togglePlayPause,
    currentTimeUs,
    seekTo,
    activeProject
  } = useEditor();

  if (!isFullscreen) return null;
  const dur = getProjectEndingPointUs(activeProject);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <CanvasPreview />
      </div>
      <div className="bg-black/90 text-white px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlayPause}
          className="w-10 h-10 rounded-full bg-[var(--s5-accent)] flex items-center justify-center shrink-0 cursor-pointer"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
        </button>
        <input
          type="range"
          min={0}
          max={dur}
          value={currentTimeUs}
          onChange={(e) => seekTo(Number(e.target.value))}
          className="flex-1 accent-[var(--s5-accent)] cursor-pointer"
        />
        <span className="text-[11px] font-mono-tabular whitespace-nowrap">
          {formatTimeUs(currentTimeUs)} / {formatTimeUs(dur)}
        </span>
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          className="w-9 h-9 rounded-[8px] bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
          aria-label="Exit fullscreen"
        >
          <Minimize2 size={16} />
        </button>
      </div>
    </div>
  );
};
