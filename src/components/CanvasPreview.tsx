import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, RotateCw } from 'lucide-react';
import {
  CanvasBackgroundMode,
  DRAG_SHAPE_BRUSHES,
  DrawingPoint,
  DrawingStroke,
  DrawingToolTab,
  EditorLayer,
  LayerType,
  OptionPanelType,
  TransformState,
  argbToRgba,
  getProjectAspectRatio,
  layerEndTimeUs,
  uid
} from '../types/editor';
import { useEditor } from '../state/useEditorStore';
import {
  buildCssFilter,
  buildShadowStyle,
  getLayerMaskClipStyle,
  renderDrawingToCanvas
} from '../services/effectRenderer';
import {
  clampPositionToCanvas,
  findTopHitLayerId
} from '../services/selectionService';
import { DEMO_IMAGE_URL } from '../services/projectRepository';

const DrawingLayerCanvas: React.FC<{ data: EditorLayer['drawingData'] }> = ({ data }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderDrawingToCanvas(ctx, data, canvas.width, canvas.height);
  }, [data]);
  return (
    <canvas
      ref={ref}
      width={720}
      height={1280}
      className="w-full h-full pointer-events-none"
    />
  );
};

export const CanvasPreview: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    activeProject,
    currentTimeUs,
    isPlaying,
    selectedLayerId,
    setSelectedLayerId,
    getEvaluatedTransform,
    updateLayerTransform,
    activeOptionPanel,
    openOptionPanel,
    drawingState,
    setDrawingState,
    setIsFullscreen
  } = useEditor();

  const frameRef = useRef<HTMLDivElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameSize, setFrameSize] = useState({ width: 280, height: 498 });
  const dragRef = useRef<{
    mode: 'MOVE' | 'SCALE' | 'ROTATE';
    layerId: string;
    startX: number;
    startY: number;
    baseTransform: TransformState;
    baseAngle: number;
    baseDist: number;
  } | null>(null);

  const activeStrokeRef = useRef<DrawingStroke | null>(null);
  const ratio = getProjectAspectRatio(activeProject);

  // Measure preview frame size
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio, compact]);

  // Visible layers sorted back-to-front
  const visibleLayers = useMemo(
    () =>
      activeProject.layers
        .filter((l) => !l.isHidden && currentTimeUs >= l.startTimeUs && currentTimeUs <= layerEndTimeUs(l))
        .sort((a, b) => a.trackIndex - b.trackIndex),
    [activeProject.layers, currentTimeUs]
  );

  // Render active drawing draft overlay
  const isDrawingMode = activeOptionPanel === OptionPanelType.DRAWING;
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderDrawingToCanvas(ctx, drawingState.draftData, canvas.width, canvas.height);
  }, [drawingState.draftData, isDrawingMode]);

  const bgStyle = useMemo<React.CSSProperties>(() => {
    const bg = activeProject.canvasBackground;
    if (bg.mode === CanvasBackgroundMode.SOLID_COLOR) {
      return { backgroundColor: argbToRgba(bg.colorArgb, 1) };
    }
    if (bg.mode === CanvasBackgroundMode.IMAGE && bg.imageUri) {
      return {
        backgroundImage: `url(${bg.imageUri})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      };
    }
    return {};
  }, [activeProject.canvasBackground]);

  const firstVisualUri = useMemo(() => {
    const v = visibleLayers.find(
      (l) => l.type === LayerType.PHOTO || l.type === LayerType.PNG || l.type === LayerType.VECTOR
    );
    return v?.mediaUri || (v?.useDemoArt ? DEMO_IMAGE_URL : null);
  }, [visibleLayers]);

  // Pointer helpers for canvas selection & drag
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDrawingMode) {
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      if (drawingState.activeTab === DrawingToolTab.FILL) {
        setDrawingState((prev) => ({
          ...prev,
          undoStack: [...prev.undoStack.slice(-24), prev.draftData],
          redoStack: [],
          draftData: { ...prev.draftData, fillColorArgb: prev.brushColorArgb }
        }));
        return;
      }
      const pt: DrawingPoint = { x: nx, y: ny, pressure: e.pressure || 1, timestampMs: Date.now() };
      const stroke: DrawingStroke = {
        id: uid('str'),
        points: [pt],
        colorArgb: drawingState.brushColorArgb,
        sizePx: drawingState.activeTab === DrawingToolTab.ERASER ? drawingState.eraserSize : drawingState.brushSize,
        opacity: drawingState.brushOpacity,
        hardness: drawingState.activeTab === DrawingToolTab.ERASER ? drawingState.eraserHardness : drawingState.brushHardness,
        smoothing: drawingState.brushSmoothing,
        pressureMode: drawingState.pressureMode,
        brushType: drawingState.brushType,
        spacing: drawingState.spacing,
        flow: drawingState.flow,
        grain: drawingState.grain,
        isEraser: drawingState.activeTab === DrawingToolTab.ERASER,
        isMaskCut: false,
        rotationDeg: 0
      };
      activeStrokeRef.current = stroke;
      setDrawingState((prev) => ({
        ...prev,
        undoStack: [...prev.undoStack.slice(-24), prev.draftData],
        redoStack: [],
        draftData: { ...prev.draftData, strokes: [...prev.draftData.strokes, stroke] }
      }));
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const hitId = findTopHitLayerId(
      { x: px, y: py },
      { width: rect.width, height: rect.height },
      visibleLayers
        .filter((l) => l.type !== LayerType.AUDIO)
        .map((l) => ({
          id: l.id,
          trackIndex: l.trackIndex,
          baseSize:
            l.type === LayerType.TEXT
              ? { width: rect.width * 0.72, height: 64 }
              : { width: rect.width, height: rect.height * 0.65 },
          transform: getEvaluatedTransform(l),
          isLocked: l.isLocked
        }))
    );

    if (!hitId) {
      setSelectedLayerId(null);
      return;
    }
    setSelectedLayerId(hitId);
    const layer = visibleLayers.find((l) => l.id === hitId);
    if (!layer || layer.isLocked) return;

    dragRef.current = {
      mode: 'MOVE',
      layerId: hitId,
      startX: e.clientX,
      startY: e.clientY,
      baseTransform: getEvaluatedTransform(layer),
      baseAngle: 0,
      baseDist: 1
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDrawingMode && activeStrokeRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const pt: DrawingPoint = { x: nx, y: ny, pressure: e.pressure || 1, timestampMs: Date.now() };
      const curr = activeStrokeRef.current;
      const nextPoints = DRAG_SHAPE_BRUSHES.has(curr.brushType) ? [curr.points[0], pt] : [...curr.points, pt];
      const updated = { ...curr, points: nextPoints };
      activeStrokeRef.current = updated;
      setDrawingState((prev) => ({
        ...prev,
        draftData: {
          ...prev.draftData,
          strokes: prev.draftData.strokes.map((s) => (s.id === updated.id ? updated : s))
        }
      }));
      return;
    }

    const drag = dragRef.current;
    if (!drag) return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (drag.mode === 'MOVE') {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const next = clampPositionToCanvas(
        {
          ...drag.baseTransform,
          positionX: drag.baseTransform.positionX + dx,
          positionY: drag.baseTransform.positionY + dy
        },
        { width: rect.width, height: rect.height },
        { width: rect.width * 0.7, height: rect.height * 0.6 }
      );
      updateLayerTransform(drag.layerId, next, true, false);
    } else if (drag.mode === 'SCALE') {
      const cx = rect.left + rect.width / 2 + drag.baseTransform.positionX;
      const cy = rect.top + rect.height / 2 + drag.baseTransform.positionY;
      const dist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
      const factor = dist / drag.baseDist;
      updateLayerTransform(
        drag.layerId,
        {
          ...drag.baseTransform,
          scaleX: Math.max(0.1, Math.min(6, drag.baseTransform.scaleX * factor)),
          scaleY: Math.max(0.1, Math.min(6, drag.baseTransform.scaleY * factor))
        },
        true,
        false
      );
    } else if (drag.mode === 'ROTATE') {
      const cx = rect.left + rect.width / 2 + drag.baseTransform.positionX;
      const cy = rect.top + rect.height / 2 + drag.baseTransform.positionY;
      const angle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      updateLayerTransform(
        drag.layerId,
        {
          ...drag.baseTransform,
          rotationDeg: drag.baseTransform.rotationDeg + (angle - drag.baseAngle)
        },
        true,
        false
      );
    }
  };

  const handleCanvasPointerUp = () => {
    dragRef.current = null;
    activeStrokeRef.current = null;
  };

  const startHandleDrag = (
    e: React.PointerEvent,
    mode: 'SCALE' | 'ROTATE',
    layer: EditorLayer
  ) => {
    e.stopPropagation();
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const t = getEvaluatedTransform(layer);
    const cx = rect.left + rect.width / 2 + t.positionX;
    const cy = rect.top + rect.height / 2 + t.positionY;
    dragRef.current = {
      mode,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      baseTransform: t,
      baseAngle: (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI,
      baseDist: Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy))
    };
    frameRef.current?.setPointerCapture(e.pointerId);
  };

  const selectedVisible = visibleLayers.find((l) => l.id === selectedLayerId);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[var(--s5-deep)] overflow-hidden p-2.5 select-none">
      {/* Aspect-Ratio Locked Canvas Frame */}
      <div
        ref={frameRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        style={{
          aspectRatio: `${ratio}`,
          maxHeight: '100%',
          maxWidth: '100%',
          ...bgStyle
        }}
        className={`relative h-full shadow-lg overflow-hidden touch-none ${
          activeProject.canvasBackground.mode === CanvasBackgroundMode.CHECKERBOARD ? 'checkerboard-bg' : ''
        } ${isDrawingMode ? 'cursor-crosshair' : 'cursor-default'}`}
      >
        {/* Blur background layer */}
        {activeProject.canvasBackground.mode === CanvasBackgroundMode.BLUR && firstVisualUri && (
          <img
            src={firstVisualUri}
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none scale-110"
            style={{ filter: `blur(${Math.round(activeProject.canvasBackground.blurIntensity * 28)}px)` }}
          />
        )}

        {/* Active Layers */}
        {visibleLayers.map((layer) => {
          if (layer.type === LayerType.AUDIO) return null;
          const t = getEvaluatedTransform(layer);
          const filterStr = buildCssFilter(layer.filter, layer.embossEffect, layer.depthEffect, layer.unifiedEffect);
          const shadow = buildShadowStyle(layer.shadowEffects, layer.unifiedEffect, layer.depthEffect, layer.embossEffect);
          const clipPath = getLayerMaskClipStyle(layer);
          const isSelected = layer.id === selectedLayerId && !isDrawingMode && !isPlaying;

          const transformStyle = `translate(${t.positionX}px, ${t.positionY}px) perspective(900px) translateZ(${t.positionZ * 0.2}px) rotateX(${t.rotationXDeg}deg) rotateY(${t.rotationYDeg}deg) rotate(${t.rotationDeg}deg) scale(${t.scaleX * (t.flipX ? -1 : 1)}, ${t.scaleY * (t.flipY ? -1 : 1)})`;

          const combinedFilter = [
            filterStr !== 'none' ? filterStr : '',
            shadow.dropShadowFilter ?? ''
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={layer.id}
              onDoubleClick={() => {
                if (layer.type === LayerType.TEXT) {
                  setSelectedLayerId(layer.id);
                  openOptionPanel(OptionPanelType.TEXT);
                }
              }}
              style={{
                transform: transformStyle,
                opacity: t.opacity,
                zIndex: layer.trackIndex + 1
              }}
              className="absolute inset-0 flex items-center justify-center pointer-events-auto"
            >
              <div
                style={{
                  filter: combinedFilter || undefined,
                  clipPath,
                  boxShadow: layer.type !== LayerType.TEXT ? shadow.boxShadow : undefined
                }}
                className="relative flex items-center justify-center max-w-full max-h-full"
              >
                {layer.type === LayerType.TEXT && layer.textStyle ? (
                  <div
                    style={{
                      fontFamily: `"${layer.textStyle.fontName}", sans-serif`,
                      fontSize: `${Math.max(12, layer.textStyle.fontSizeSp * (frameSize.width / 320))}px`,
                      color: argbToRgba(layer.textStyle.colorArgb),
                      fontWeight: layer.textStyle.isBold ? 700 : 400,
                      fontStyle: layer.textStyle.isItalic ? 'italic' : 'normal',
                      textDecoration: layer.textStyle.isUnderline ? 'underline' : 'none',
                      letterSpacing: `${layer.textStyle.letterSpacing}px`,
                      lineHeight: 1.15 + layer.textStyle.lineSpacing * 0.05,
                      textAlign:
                        layer.textStyle.alignMode === 'START'
                          ? 'left'
                          : layer.textStyle.alignMode === 'END'
                          ? 'right'
                          : 'center',
                      textShadow: layer.textStyle.hasShadow ? '0 3px 10px rgba(0,0,0,0.55)' : 'none'
                    }}
                    className="px-3 py-1 whitespace-pre-wrap select-none"
                  >
                    {layer.textStyle.caseMode === 'UPPER'
                      ? layer.textStyle.text.toUpperCase()
                      : layer.textStyle.caseMode === 'LOWER'
                      ? layer.textStyle.text.toLowerCase()
                      : layer.textStyle.text}
                  </div>
                ) : layer.type === LayerType.DRAWING ? (
                  <div
                    style={{ width: frameSize.width, height: frameSize.height }}
                    className="pointer-events-none"
                  >
                    {isDrawingMode && layer.id === selectedLayerId ? null : (
                      <DrawingLayerCanvas data={layer.drawingData} />
                    )}
                  </div>
                ) : layer.type === LayerType.VIDEO && layer.mediaUri && !layer.useDemoArt ? (
                  <video
                    src={layer.mediaUri}
                    className="max-w-full max-h-full object-contain pointer-events-none"
                    muted
                    playsInline
                  />
                ) : (
                  <img
                    src={layer.mediaUri || (layer.useDemoArt ? DEMO_IMAGE_URL : DEMO_IMAGE_URL)}
                    alt={layer.name}
                    draggable={false}
                    className="w-full h-auto max-h-full object-contain pointer-events-none"
                    style={{ width: frameSize.width }}
                  />
                )}
              </div>

              {/* Selection Overlay */}
              {isSelected && selectedVisible?.id === layer.id && (
                <div className="absolute inset-4 border-2 border-[var(--s5-accent)] rounded-[2px] pointer-events-none">
                  {/* Corner scale handle */}
                  <button
                    type="button"
                    onPointerDown={(e) => startHandleDrag(e, 'SCALE', layer)}
                    aria-label="Scale layer"
                    className="pointer-events-auto absolute -right-2.5 -bottom-2.5 w-5 h-5 rounded-full bg-white border-2 border-[var(--s5-accent)] shadow cursor-nwse-resize"
                  />
                  {/* Corner rotate handle */}
                  <button
                    type="button"
                    onPointerDown={(e) => startHandleDrag(e, 'ROTATE', layer)}
                    aria-label="Rotate layer"
                    className="pointer-events-auto absolute -top-3.5 -right-3.5 w-6 h-6 rounded-full bg-[var(--s5-accent)] text-white flex items-center justify-center shadow cursor-grab"
                  >
                    <RotateCw size={12} />
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Active Drawing Overlay */}
        {isDrawingMode && (
          <canvas
            ref={drawCanvasRef}
            width={720}
            height={1280}
            className="absolute inset-0 w-full h-full z-40 touch-none"
          />
        )}

        {/* Fullscreen button overlay */}
        {!isDrawingMode && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(true);
            }}
            aria-label="Fullscreen preview"
            className="absolute bottom-2 right-2 z-30 w-7 h-7 rounded-[8px] bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Maximize2 size={13} />
          </button>
        )}
      </div>
    </div>
  );
};
