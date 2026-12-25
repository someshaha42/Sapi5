import React, { useRef } from 'react';
import { FileAudio, ImagePlus, Sparkles, Type, Video } from 'lucide-react';
import { LayerType } from '../../types/editor';
import { useEditor } from '../../state/useEditorStore';
import { DEMO_IMAGE_URL } from '../../services/projectRepository';

export const MediaPanel: React.FC = () => {
  const { addMediaLayer, addTextLayer, closeOptionPanel } = useEditor();
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const vidInputRef = useRef<HTMLInputElement | null>(null);
  const audInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (files: FileList | null, type: LayerType) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      addMediaLayer(type, file.name, url, false);
    });
    closeOptionPanel(true);
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => imgInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 py-4 rounded-[12px] bg-[var(--s5-recessed)] hover:bg-[var(--s5-elevated)] transition-colors cursor-pointer"
        >
          <ImagePlus size={20} className="text-[var(--s5-accent)]" />
          <span className="text-[12px] font-medium">Photo</span>
        </button>
        <button
          type="button"
          onClick={() => vidInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 py-4 rounded-[12px] bg-[var(--s5-recessed)] hover:bg-[var(--s5-elevated)] transition-colors cursor-pointer"
        >
          <Video size={20} className="text-[var(--s5-accent)]" />
          <span className="text-[12px] font-medium">Video</span>
        </button>
        <button
          type="button"
          onClick={() => audInputRef.current?.click()}
          className="flex flex-col items-center justify-center gap-1.5 py-4 rounded-[12px] bg-[var(--s5-recessed)] hover:bg-[var(--s5-elevated)] transition-colors cursor-pointer"
        >
          <FileAudio size={20} className="text-[var(--s5-audio-clip)]" />
          <span className="text-[12px] font-medium">Audio</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            addMediaLayer(LayerType.PHOTO, 'GoldenValley.jpg', DEMO_IMAGE_URL, true);
            closeOptionPanel(true);
          }}
          className="flex items-center justify-center gap-2 py-2.5 rounded-[12px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] hover:bg-[var(--s5-elevated)] text-[12px] font-semibold cursor-pointer"
        >
          <Sparkles size={15} className="text-[var(--s5-accent)]" />
          Sample Clip
        </button>
        <button
          type="button"
          onClick={addTextLayer}
          className="flex items-center justify-center gap-2 py-2.5 rounded-[12px] bg-[var(--s5-surface)] border border-[var(--s5-divider)] hover:bg-[var(--s5-elevated)] text-[12px] font-semibold cursor-pointer"
        >
          <Type size={15} className="text-[var(--s5-text-clip)]" />
          Add Text
        </button>
      </div>

      <input
        ref={imgInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files, LayerType.PHOTO)}
      />
      <input
        ref={vidInputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files, LayerType.VIDEO)}
      />
      <input
        ref={audInputRef}
        type="file"
        accept="audio/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files, LayerType.AUDIO)}
      />
    </div>
  );
};
