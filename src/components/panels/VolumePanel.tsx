import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useEditor } from '../../state/useEditorStore';
import { PanelSlider } from '../ui/SharedControls';

export const VolumePanel: React.FC = () => {
  const { activeProject, selectedLayerId, updateLayer } = useEditor();
  const layer = activeProject.layers.find((l) => l.id === selectedLayerId) ?? activeProject.layers[0];
  if (!layer) return null;

  const a = layer.audio;
  const patchAudio = (next: Partial<typeof a>) =>
    updateLayer(layer.id, (l) => ({ ...l, audio: { ...l.audio, ...next } }), false);

  const toggleFx = (key: keyof typeof a.fxChain) => {
    patchAudio({
      fxChain: {
        ...a.fxChain,
        [key]: { ...a.fxChain[key], enabled: !a.fxChain[key].enabled }
      }
    });
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => patchAudio({ isMuted: !a.isMuted })}
          className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 cursor-pointer ${
            a.isMuted ? 'bg-[var(--s5-danger-surface)] text-[var(--s5-danger)]' : 'bg-[var(--s5-recessed)] text-[var(--s5-text)]'
          }`}
          title="Toggle Mute"
        >
          {a.isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
        </button>
        <div className="flex-1">
          <PanelSlider
            label="Volume"
            value={a.isMuted ? 0 : a.volume}
            min={0}
            max={2}
            step={0.05}
            displayValue={`${Math.round((a.isMuted ? 0 : a.volume) * 100)}%`}
            onChange={(v) => patchAudio({ volume: v, isMuted: v === 0 })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <PanelSlider label="Fade In" value={a.fadeInSec} min={0} max={5} step={0.1} displayValue={`${a.fadeInSec.toFixed(1)}s`} onChange={(v) => patchAudio({ fadeInSec: v })} />
        <PanelSlider label="Fade Out" value={a.fadeOutSec} min={0} max={5} step={0.1} displayValue={`${a.fadeOutSec.toFixed(1)}s`} onChange={(v) => patchAudio({ fadeOutSec: v })} />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-semibold text-[var(--s5-text-muted)] uppercase tracking-wide">Audio FX Chain</span>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['noiseGate', 'Noise Gate'],
            ['lowPass', 'Low Pass'],
            ['highPass', 'High Pass'],
            ['reverb', 'Reverb'],
            ['echo', 'Echo'],
            ['hall', 'Hall']
          ] as Array<[keyof typeof a.fxChain, string]>).map(([key, label]) => {
            const on = a.fxChain[key].enabled;
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleFx(key)}
                className={`px-3 py-1.5 rounded-[9px] text-[11px] font-semibold border cursor-pointer ${
                  on
                    ? 'bg-[var(--s5-accent)] border-[var(--s5-accent)] text-white'
                    : 'bg-[var(--s5-recessed)] border-transparent text-[var(--s5-text-secondary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
