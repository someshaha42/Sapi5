import {
  CanvasBackgroundMode,
  EditorProject,
  LayerType,
  argbToRgba,
  getProjectAspectRatio,
  getProjectEndingPointUs,
  layerEndTimeUs
} from '../types/editor';
import { buildCssFilter, renderDrawingToCanvas } from './effectRenderer';
import { evaluateTrackAt } from './keyframeInterpolationService';

export interface ExportResult {
  blobUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function exportProjectToVideo(
  project: EditorProject,
  onProgress: (percent: number) => void,
  isCancelled: () => boolean
): Promise<ExportResult> {
  const ratio = getProjectAspectRatio(project);
  const height = 720;
  const width = Math.max(360, Math.round((height * ratio) / 2) * 2);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');

  const imageCache = new Map<string, HTMLImageElement>();
  for (const layer of project.layers) {
    if ((layer.type === LayerType.PHOTO || layer.type === LayerType.PNG || layer.type === LayerType.VECTOR) && layer.mediaUri) {
      const img = await loadImage(layer.mediaUri);
      if (img) imageCache.set(layer.id, img);
    }
  }

  const fps = 25;
  const durationUs = Math.min(getProjectEndingPointUs(project), 30_000_000);
  const totalFrames = Math.max(10, Math.round((durationUs / 1_000_000) * fps));

  const renderFrame = (timeUs: number) => {
    ctx.save();
    if (project.canvasBackground.mode === CanvasBackgroundMode.SOLID_COLOR) {
      ctx.fillStyle = argbToRgba(project.canvasBackground.colorArgb, 1);
      ctx.fillRect(0, 0, width, height);
    } else if (project.canvasBackground.mode === CanvasBackgroundMode.CHECKERBOARD) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = '#141418';
      ctx.fillRect(0, 0, width, height);
    }

    const sorted = [...project.layers]
      .filter((l) => !l.isHidden && timeUs >= l.startTimeUs && timeUs <= layerEndTimeUs(l))
      .sort((a, b) => a.trackIndex - b.trackIndex);

    for (const layer of sorted) {
      const t = evaluateTrackAt(project.keyframeTracks[layer.id], timeUs, layer.baseTransform);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, t.opacity));
      ctx.filter = buildCssFilter(layer.filter, layer.embossEffect, layer.depthEffect, layer.unifiedEffect);
      ctx.translate(width / 2 + t.positionX * (width / 360), height / 2 + t.positionY * (height / 640));
      ctx.rotate((t.rotationDeg * Math.PI) / 180);
      ctx.scale(t.scaleX * (t.flipX ? -1 : 1), t.scaleY * (t.flipY ? -1 : 1));

      if (layer.type === LayerType.TEXT && layer.textStyle) {
        const ts = layer.textStyle;
        const text = ts.caseMode === 'UPPER' ? ts.text.toUpperCase() : ts.caseMode === 'LOWER' ? ts.text.toLowerCase() : ts.text;
        const px = Math.max(16, ts.fontSizeSp * (width / 360));
        ctx.font = `${ts.isItalic ? 'italic ' : ''}${ts.isBold ? '700 ' : '400 '}${px}px "${ts.fontName}", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (ts.hasShadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.55)';
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 4;
        }
        ctx.fillStyle = argbToRgba(ts.colorArgb);
        ctx.fillText(text, 0, 0);
      } else if (layer.type === LayerType.DRAWING && layer.drawingData) {
        const drawCanvas = document.createElement('canvas');
        drawCanvas.width = width;
        drawCanvas.height = height;
        const dctx = drawCanvas.getContext('2d');
        if (dctx) {
          renderDrawingToCanvas(dctx, layer.drawingData, width, height);
          ctx.drawImage(drawCanvas, -width / 2, -height / 2);
        }
      } else {
        const img = imageCache.get(layer.id);
        if (img) {
          const imgRatio = img.width / Math.max(1, img.height);
          const drawW = width;
          const drawH = drawW / imgRatio;
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          ctx.fillStyle = '#2563EB';
          ctx.fillRect(-width * 0.35, -height * 0.25, width * 0.7, height * 0.5);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 28px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(layer.name, 0, 0);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  };

  if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
    renderFrame(0);
    onProgress(100);
    const dataUrl = canvas.toDataURL('image/png');
    const resp = await fetch(dataUrl);
    const blob = await resp.blob();
    return {
      blobUrl: URL.createObjectURL(blob),
      fileName: `${project.name}.png`,
      mimeType: 'image/png',
      sizeBytes: blob.size
    };
  }

  const stream = canvas.captureStream(fps);
  const preferredTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  const mimeType = preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 4_000_000 } : undefined);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start();
  const frameIntervalMs = 1000 / fps;
  for (let i = 0; i <= totalFrames; i++) {
    if (isCancelled()) {
      recorder.stop();
      throw new Error('Export cancelled');
    }
    const timeUs = Math.round((i / totalFrames) * durationUs);
    renderFrame(timeUs);
    onProgress(Math.min(99, Math.round((i / totalFrames) * 100)));
    await new Promise((r) => setTimeout(r, Math.max(8, frameIntervalMs * 0.45)));
  }

  recorder.stop();
  await stopped;

  const finalMime = mimeType || 'video/webm';
  const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
  const blob = new Blob(chunks, { type: finalMime });
  onProgress(100);
  return {
    blobUrl: URL.createObjectURL(blob),
    fileName: `${project.name}.${ext}`,
    mimeType: finalMime,
    sizeBytes: blob.size
  };
}
