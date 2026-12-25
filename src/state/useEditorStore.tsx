import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppRoute,
  AspectRatioPreset,
  CanvasBackgroundSettings,
  ClipSpeedCurveData,
  ClipSpeedMode,
  ClipSpeedPreset,
  DepthEffectData,
  DrawingBrushType,
  DrawingEditorState,
  DrawingEraseMode,
  DrawingLayerData,
  DrawingPressureMode,
  DrawingRulerType,
  DrawingToolTab,
  EditorLayer,
  EditorProject,
  EditorSettings,
  EmbossEffectData,
  ExportHistoryEntry,
  FilterSettings,
  KeyframeData,
  KeyframeGraphTab,
  LayerMaskData,
  LayerShadowBundle,
  LayerType,
  OptionPanelType,
  OverlayScreen,
  ProjectPanelMode,
  SpeedCurveCategory,
  ThemeMode,
  TransformState,
  UnifiedEffectData,
  defaultAudioSettings,
  defaultEditorSettings,
  defaultInterpolationSettings,
  defaultTextStyle,
  defaultTransform,
  getProjectEndingPointUs,
  layerEndTimeUs,
  uid
} from '../types/editor';
import { evaluateTrackAt } from '../services/keyframeInterpolationService';
import {
  DEMO_IMAGE_URL,
  createBaseLayer,
  createNewProject,
  loadExportHistory,
  loadProjects,
  loadSettings,
  saveExportHistory,
  saveProjects,
  saveSettings
} from '../services/projectRepository';
import { ExportResult, exportProjectToVideo } from '../services/exportService';

export interface ActiveExportJob {
  projectName: string;
  progress: number;
  status: 'EXPORTING' | 'DONE' | 'ERROR';
  errorMessage?: string;
  result?: ExportResult;
}

interface EditorContextValue {
  route: AppRoute;
  setRoute: (r: AppRoute) => void;
  projects: EditorProject[];
  activeProject: EditorProject;
  settings: EditorSettings;
  updateSettings: (patch: Partial<EditorSettings>) => void;
  resetSettings: () => void;
  exportHistory: ExportHistoryEntry[];
  openProject: (id: string) => void;
  createProjectAndOpen: (params: {
    name?: string;
    aspectRatio: AspectRatioPreset;
    customAspectWidth: number;
    customAspectHeight: number;
    canvasBackground: CanvasBackgroundSettings;
  }) => void;
  renameProject: (id: string, name: string) => void;
  duplicateProject: (id: string) => void;
  deleteProjects: (ids: string[]) => void;

  // Editor state
  selectedLayerId: string | null;
  setSelectedLayerId: (id: string | null) => void;
  currentTimeUs: number;
  seekTo: (timeUs: number) => void;
  isPlaying: boolean;
  togglePlayPause: () => void;
  setIsPlaying: (playing: boolean) => void;
  activeOptionPanel: OptionPanelType | null;
  openOptionPanel: (panel: OptionPanelType) => void;
  closeOptionPanel: (applyChanges?: boolean) => void;
  overlayScreen: OverlayScreen;
  setOverlayScreen: (screen: OverlayScreen) => void;
  isFullscreen: boolean;
  setIsFullscreen: (v: boolean) => void;
  projectPanelMode: ProjectPanelMode | null;
  setProjectPanelMode: (mode: ProjectPanelMode | null) => void;
  timelineZoom: number;
  setTimelineZoom: (z: number) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // History
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;

  // Project & Layer mutations
  updateActiveProject: (fn: (p: EditorProject) => EditorProject, pushUndo?: boolean) => void;
  updateLayer: (layerId: string, fn: (l: EditorLayer) => EditorLayer, pushUndo?: boolean) => void;
  updateLayerTransform: (layerId: string, transform: TransformState, recordKeyframe?: boolean, pushUndo?: boolean) => void;
  getEvaluatedTransform: (layer: EditorLayer, timeUs?: number) => TransformState;
  addMediaLayer: (type: LayerType, name: string, uri: string, useDemoArt?: boolean) => void;
  addTextLayer: () => void;
  addDrawingLayer: () => string;
  deleteSelectedLayer: () => void;
  splitSelectedLayer: () => void;
  toggleKeyframeAtPlayhead: () => void;
  hasKeyframeAtPlayhead: boolean;
  updateSegmentInterpolation: (kfId: string, fn: (kf: KeyframeData) => KeyframeData) => void;

  // Live drawing draft state
  drawingState: DrawingEditorState;
  setDrawingState: React.Dispatch<React.SetStateAction<DrawingEditorState>>;
  commitDrawingDraft: () => void;

  // Live filter/shadow/mask/bg/effect/speed draft updates write directly with undo snapshot on panel open
  panelSnapshotRef: React.MutableRefObject<EditorProject | null>;
  activeExport: ActiveExportJob | null;
  startExport: (project: EditorProject) => void;
  cancelExport: () => void;
  clearExportBanner: () => void;
  isDarkTheme: boolean;
}

const EditorContext = createContext<EditorContextValue | null>(null);

function initialDrawingState(): DrawingEditorState {
  return {
    activeTab: DrawingToolTab.BRUSH,
    brushColorArgb: 0xffff1a1a,
    brushSize: 28,
    brushOpacity: 1,
    brushHardness: 1,
    brushSmoothing: 0,
    pressureMode: DrawingPressureMode.OFF,
    brushType: DrawingBrushType.SOLID,
    spacing: 0,
    flow: 1,
    grain: 0,
    ruler: {
      type: DrawingRulerType.OFF,
      centerX: 0.5,
      centerY: 0.5,
      angleDeg: 0,
      radiusNorm: 0.22,
      ellipseRadiusX: 0.17,
      ellipseRadiusY: 0.3,
      radialRayCount: 24
    },
    eraserSize: 64,
    eraseMode: DrawingEraseMode.PIXELS,
    eraserHardness: 1,
    isEyedropperActive: false,
    draftData: { strokes: [], fillColorArgb: null },
    undoStack: [],
    redoStack: []
  };
}

export const EditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<AppRoute>(AppRoute.HOME);
  const [projects, setProjects] = useState<EditorProject[]>(() => loadProjects());
  const [activeProjectId, setActiveProjectId] = useState<string>(() => loadProjects()[0]?.id ?? 'starter_golden_valley');
  const [settings, setSettings] = useState<EditorSettings>(() => loadSettings());
  const [exportHistory, setExportHistory] = useState<ExportHistoryEntry[]>(() => loadExportHistory());

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [currentTimeUs, setCurrentTimeUs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeOptionPanel, setActiveOptionPanel] = useState<OptionPanelType | null>(null);
  const [overlayScreen, setOverlayScreen] = useState<OverlayScreen>(OverlayScreen.NONE);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [projectPanelMode, setProjectPanelMode] = useState<ProjectPanelMode | null>(null);
  const [timelineZoom, setTimelineZoom] = useState<number>(1.0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [undoStack, setUndoStack] = useState<EditorProject[]>([]);
  const [redoStack, setRedoStack] = useState<EditorProject[]>([]);
  const panelSnapshotRef = useRef<EditorProject | null>(null);
  const [drawingState, setDrawingState] = useState<DrawingEditorState>(initialDrawingState);

  const [activeExport, setActiveExport] = useState<ActiveExportJob | null>(null);
  const exportCancelledRef = useRef(false);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  // Determine dark theme & apply `.dark` class on <html>
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDarkTheme =
    settings.themeMode === ThemeMode.DARK ||
    (settings.themeMode === ThemeMode.SYSTEM && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkTheme);
  }, [isDarkTheme]);

  // Persist changes
  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveExportHistory(exportHistory);
  }, [exportHistory]);

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  // Playback loop via requestAnimationFrame
  const lastFrameRef = useRef<number | null>(null);
  const durationUs = getProjectEndingPointUs(activeProject);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      } else {
        const dtMs = now - lastFrameRef.current;
        lastFrameRef.current = now;
        setCurrentTimeUs((prev) => {
          const next = prev + Math.round(dtMs * 1000);
          if (next >= durationUs) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, durationUs]);

  const seekTo = useCallback(
    (timeUs: number) => {
      setCurrentTimeUs(Math.max(0, Math.min(durationUs, Math.round(timeUs))));
    },
    [durationUs]
  );

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && currentTimeUs >= durationUs - 10_000) {
        setCurrentTimeUs(0);
      }
      return !prev;
    });
  }, [currentTimeUs, durationUs]);

  const pushUndoSnapshot = useCallback((snapshot: EditorProject) => {
    setUndoStack((prev) => [...prev.slice(-49), snapshot]);
    setRedoStack([]);
  }, []);

  const updateActiveProject = useCallback(
    (fn: (p: EditorProject) => EditorProject, pushUndo = false) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== activeProjectId) return p;
          if (pushUndo) {
            pushUndoSnapshot(p);
          }
          return { ...fn(p), modifiedAtMillis: Date.now() };
        })
      );
    },
    [activeProjectId, pushUndoSnapshot]
  );

  const updateLayer = useCallback(
    (layerId: string, fn: (l: EditorLayer) => EditorLayer, pushUndo = false) => {
      updateActiveProject(
        (p) => ({
          ...p,
          layers: p.layers.map((l) => (l.id === layerId ? fn(l) : l))
        }),
        pushUndo
      );
    },
    [updateActiveProject]
  );

  const getEvaluatedTransform = useCallback(
    (layer: EditorLayer, timeUs = currentTimeUs): TransformState => {
      const track = activeProject.keyframeTracks[layer.id];
      return evaluateTrackAt(track, timeUs, layer.baseTransform);
    },
    [activeProject.keyframeTracks, currentTimeUs]
  );

  const updateLayerTransform = useCallback(
    (layerId: string, transform: TransformState, recordKeyframe = true, pushUndo = false) => {
      updateActiveProject((p) => {
        const layer = p.layers.find((l) => l.id === layerId);
        if (!layer) return p;
        const nextLayers = p.layers.map((l) =>
          l.id === layerId ? { ...l, baseTransform: transform } : l
        );
        let nextTracks = p.keyframeTracks;
        if (recordKeyframe) {
          const existingTrack = p.keyframeTracks[layerId];
          if (existingTrack && existingTrack.keyframes.length > 0) {
            const snapTolerance = 120_000;
            const matchIdx = existingTrack.keyframes.findIndex(
              (kf) => Math.abs(kf.timestampUs - currentTimeUs) <= snapTolerance
            );
            let nextKfs: KeyframeData[];
            if (matchIdx >= 0) {
              nextKfs = existingTrack.keyframes.map((kf, i) =>
                i === matchIdx ? { ...kf, transform } : kf
              );
            } else {
              nextKfs = [
                ...existingTrack.keyframes,
                {
                  id: uid('kf'),
                  objectId: layerId,
                  timestampUs: currentTimeUs,
                  transform,
                  interpolation: defaultInterpolationSettings(),
                  isAutomatic: true
                }
              ].sort((a, b) => a.timestampUs - b.timestampUs);
            }
            nextTracks = { ...p.keyframeTracks, [layerId]: { objectId: layerId, keyframes: nextKfs } };
          }
        }
        return { ...p, layers: nextLayers, keyframeTracks: nextTracks };
      }, pushUndo);
    },
    [updateActiveProject, currentTimeUs]
  );

  const undo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r.slice(-49), activeProject]);
      setProjects((ps) => ps.map((p) => (p.id === activeProject.id ? last : p)));
      return prev.slice(0, -1);
    });
  }, [activeProject]);

  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[prev.length - 1];
      setUndoStack((u) => [...u.slice(-49), activeProject]);
      setProjects((ps) => ps.map((p) => (p.id === activeProject.id ? next : p)));
      return prev.slice(0, -1);
    });
  }, [activeProject]);

  const openProject = useCallback((id: string) => {
    setActiveProjectId(id);
    setSelectedLayerId(null);
    setCurrentTimeUs(0);
    setIsPlaying(false);
    setActiveOptionPanel(null);
    setOverlayScreen(OverlayScreen.NONE);
    setUndoStack([]);
    setRedoStack([]);
    setRoute(AppRoute.EDITOR);
  }, []);

  const createProjectAndOpen = useCallback(
    (params: {
      name?: string;
      aspectRatio: AspectRatioPreset;
      customAspectWidth: number;
      customAspectHeight: number;
      canvasBackground: CanvasBackgroundSettings;
    }) => {
      const proj = createNewProject({
        ...params,
        includeStarterLayer: true
      });
      setProjects((prev) => [proj, ...prev]);
      setActiveProjectId(proj.id);
      setSelectedLayerId(proj.layers[0]?.id ?? null);
      setCurrentTimeUs(0);
      setIsPlaying(false);
      setActiveOptionPanel(null);
      setProjectPanelMode(null);
      setUndoStack([]);
      setRedoStack([]);
      setRoute(AppRoute.EDITOR);
    },
    []
  );

  const renameProject = useCallback((id: string, name: string) => {
    if (!name.trim()) return;
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: name.trim(), modifiedAtMillis: Date.now() } : p))
    );
  }, []);

  const duplicateProject = useCallback((id: string) => {
    setProjects((prev) => {
      const orig = prev.find((p) => p.id === id);
      if (!orig) return prev;
      const copy: EditorProject = {
        ...JSON.parse(JSON.stringify(orig)),
        id: uid('proj'),
        name: `${orig.name} Copy`,
        createdAtMillis: Date.now(),
        modifiedAtMillis: Date.now()
      };
      return [copy, ...prev];
    });
  }, []);

  const deleteProjects = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      setProjects((prev) => {
        const next = prev.filter((p) => !idSet.has(p.id));
        if (next.length === 0) return prev;
        if (idSet.has(activeProjectId)) {
          setActiveProjectId(next[0].id);
        }
        return next;
      });
    },
    [activeProjectId]
  );

  const updateSettings = useCallback((patch: Partial<EditorSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(defaultEditorSettings());
    showToast('Settings reset to defaults');
  }, [showToast]);

  const addMediaLayer = useCallback(
    (type: LayerType, name: string, uri: string, useDemoArt = false) => {
      const durUs = Math.round(settings.objectDurationSec * 1_000_000);
      const nextTrack = activeProject.layers.reduce((m, l) => Math.max(m, l.trackIndex), -1) + 1;
      const newLayer = createBaseLayer({
        name,
        type,
        mediaUri: uri,
        useDemoArt,
        startTimeUs: currentTimeUs,
        durationUs: durUs,
        trackIndex: nextTrack,
        accentColorHex: type === LayerType.AUDIO ? 0xff3b82f6 : 0xff9ca3af
      });
      updateActiveProject(
        (p) => ({
          ...p,
          coverUri: p.coverUri ?? (type === LayerType.PHOTO || type === LayerType.VIDEO ? uri : p.coverUri),
          layers: [...p.layers, newLayer]
        }),
        true
      );
      setSelectedLayerId(newLayer.id);
      showToast(`Added ${name}`);
    },
    [settings.objectDurationSec, activeProject.layers, currentTimeUs, updateActiveProject, showToast]
  );

  const addTextLayer = useCallback(() => {
    const durUs = Math.round(settings.objectDurationSec * 1_000_000);
    const nextTrack = activeProject.layers.reduce((m, l) => Math.max(m, l.trackIndex), -1) + 1;
    const newLayer = createBaseLayer({
      name: 'Text',
      type: LayerType.TEXT,
      startTimeUs: currentTimeUs,
      durationUs: durUs,
      trackIndex: nextTrack,
      textStyle: defaultTextStyle(),
      accentColorHex: 0xff6366f1
    });
    updateActiveProject((p) => ({ ...p, layers: [...p.layers, newLayer] }), true);
    setSelectedLayerId(newLayer.id);
    setActiveOptionPanel(OptionPanelType.TEXT);
  }, [settings.objectDurationSec, activeProject.layers, currentTimeUs, updateActiveProject]);

  const addDrawingLayer = useCallback((): string => {
    const durUs = Math.round(settings.objectDurationSec * 1_000_000);
    const nextTrack = activeProject.layers.reduce((m, l) => Math.max(m, l.trackIndex), -1) + 1;
    const newLayer = createBaseLayer({
      name: 'Drawing',
      type: LayerType.DRAWING,
      startTimeUs: currentTimeUs,
      durationUs: durUs,
      trackIndex: nextTrack,
      drawingData: { strokes: [], fillColorArgb: null },
      accentColorHex: 0xff2563eb
    });
    updateActiveProject((p) => ({ ...p, layers: [...p.layers, newLayer] }), true);
    setSelectedLayerId(newLayer.id);
    return newLayer.id;
  }, [settings.objectDurationSec, activeProject.layers, currentTimeUs, updateActiveProject]);

  const deleteSelectedLayer = useCallback(() => {
    if (!selectedLayerId) return;
    updateActiveProject((p) => {
      const nextTracks = { ...p.keyframeTracks };
      delete nextTracks[selectedLayerId];
      return {
        ...p,
        layers: p.layers.filter((l) => l.id !== selectedLayerId),
        keyframeTracks: nextTracks
      };
    }, true);
    setSelectedLayerId(null);
    setActiveOptionPanel(null);
    showToast('Layer deleted');
  }, [selectedLayerId, updateActiveProject, showToast]);

  const splitSelectedLayer = useCallback(() => {
    if (!selectedLayerId) {
      showToast('Select a clip to split');
      return;
    }
    const target = activeProject.layers.find((l) => l.id === selectedLayerId);
    if (!target) return;
    const endUs = layerEndTimeUs(target);
    if (currentTimeUs <= target.startTimeUs + 100_000 || currentTimeUs >= endUs - 100_000) {
      showToast('Move playhead inside the clip to split');
      return;
    }
    const leftDur = currentTimeUs - target.startTimeUs;
    const rightDur = endUs - currentTimeUs;
    const rightLayer: EditorLayer = {
      ...JSON.parse(JSON.stringify(target)),
      id: uid('layer'),
      startTimeUs: currentTimeUs,
      durationUs: rightDur,
      baseDurationUs: rightDur
    };
    updateActiveProject(
      (p) => ({
        ...p,
        layers: p.layers.flatMap((l) =>
          l.id === target.id ? [{ ...l, durationUs: leftDur, baseDurationUs: leftDur }, rightLayer] : [l]
        )
      }),
      true
    );
    setSelectedLayerId(rightLayer.id);
    showToast('Clip split');
  }, [selectedLayerId, activeProject.layers, currentTimeUs, updateActiveProject, showToast]);

  const hasKeyframeAtPlayhead = useMemo(() => {
    if (!selectedLayerId) return false;
    const track = activeProject.keyframeTracks[selectedLayerId];
    if (!track) return false;
    return track.keyframes.some((kf) => Math.abs(kf.timestampUs - currentTimeUs) <= 120_000);
  }, [selectedLayerId, activeProject.keyframeTracks, currentTimeUs]);

  const toggleKeyframeAtPlayhead = useCallback(() => {
    if (!selectedLayerId) {
      showToast('Select a layer first');
      return;
    }
    const layer = activeProject.layers.find((l) => l.id === selectedLayerId);
    if (!layer) return;
    updateActiveProject((p) => {
      const existing = p.keyframeTracks[selectedLayerId]?.keyframes ?? [];
      const match = existing.find((kf) => Math.abs(kf.timestampUs - currentTimeUs) <= 120_000);
      let nextKfs: KeyframeData[];
      if (match) {
        nextKfs = existing.filter((kf) => kf.id !== match.id);
      } else {
        const evalT = evaluateTrackAt(p.keyframeTracks[selectedLayerId], currentTimeUs, layer.baseTransform);
        nextKfs = [
          ...existing,
          {
            id: uid('kf'),
            objectId: selectedLayerId,
            timestampUs: currentTimeUs,
            transform: evalT,
            interpolation: defaultInterpolationSettings(),
            isAutomatic: false
          }
        ].sort((a, b) => a.timestampUs - b.timestampUs);
      }
      return {
        ...p,
        keyframeTracks: {
          ...p.keyframeTracks,
          [selectedLayerId]: { objectId: selectedLayerId, keyframes: nextKfs }
        }
      };
    }, true);
  }, [selectedLayerId, activeProject.layers, currentTimeUs, updateActiveProject, showToast]);

  const updateSegmentInterpolation = useCallback(
    (kfId: string, fn: (kf: KeyframeData) => KeyframeData) => {
      if (!selectedLayerId) return;
      updateActiveProject((p) => {
        const track = p.keyframeTracks[selectedLayerId];
        if (!track) return p;
        return {
          ...p,
          keyframeTracks: {
            ...p.keyframeTracks,
            [selectedLayerId]: {
              ...track,
              keyframes: track.keyframes.map((kf) => (kf.id === kfId ? fn(kf) : kf))
            }
          }
        };
      }, false);
    },
    [selectedLayerId, updateActiveProject]
  );

  const openOptionPanel = useCallback(
    (panel: OptionPanelType) => {
      if (panel === OptionPanelType.DRAWING) {
        const existingDraw = activeProject.layers.find((l) => l.id === selectedLayerId && l.type === LayerType.DRAWING);
        const layer = existingDraw ?? activeProject.layers.find((l) => l.type === LayerType.DRAWING);
        if (existingDraw) {
          setDrawingState((prev) => ({
            ...prev,
            draftData: existingDraw.drawingData ? JSON.parse(JSON.stringify(existingDraw.drawingData)) : { strokes: [], fillColorArgb: null },
            undoStack: [],
            redoStack: []
          }));
        } else if (layer && selectedLayerId === layer.id) {
          setDrawingState((prev) => ({
            ...prev,
            draftData: layer.drawingData ? JSON.parse(JSON.stringify(layer.drawingData)) : { strokes: [], fillColorArgb: null },
            undoStack: [],
            redoStack: []
          }));
        } else {
          setDrawingState((prev) => ({
            ...prev,
            draftData: { strokes: [], fillColorArgb: null },
            undoStack: [],
            redoStack: []
          }));
        }
      }
      panelSnapshotRef.current = JSON.parse(JSON.stringify(activeProject));
      setActiveOptionPanel(panel);
    },
    [activeProject, selectedLayerId]
  );

  const commitDrawingDraft = useCallback(() => {
    const selected = activeProject.layers.find((l) => l.id === selectedLayerId);
    if (selected && selected.type === LayerType.DRAWING) {
      updateLayer(selected.id, (l) => ({ ...l, drawingData: drawingState.draftData }), true);
    } else if (drawingState.draftData.strokes.length > 0 || drawingState.draftData.fillColorArgb !== null) {
      const id = addDrawingLayer();
      updateLayer(id, (l) => ({ ...l, drawingData: drawingState.draftData }), false);
    }
  }, [activeProject.layers, selectedLayerId, drawingState.draftData, updateLayer, addDrawingLayer]);

  const closeOptionPanel = useCallback(
    (applyChanges = true) => {
      if (!applyChanges && panelSnapshotRef.current) {
        const snap = panelSnapshotRef.current;
        setProjects((prev) => prev.map((p) => (p.id === snap.id ? snap : p)));
      } else if (applyChanges && activeOptionPanel === OptionPanelType.DRAWING) {
        commitDrawingDraft();
      } else if (applyChanges && panelSnapshotRef.current) {
        pushUndoSnapshot(panelSnapshotRef.current);
      }
      panelSnapshotRef.current = null;
      setActiveOptionPanel(null);
    },
    [activeOptionPanel, commitDrawingDraft, pushUndoSnapshot]
  );

  const startExport = useCallback(
    async (project: EditorProject) => {
      exportCancelledRef.current = false;
      setActiveExport({ projectName: project.name, progress: 0, status: 'EXPORTING' });
      try {
        const result = await exportProjectToVideo(
          project,
          (progress) => setActiveExport((prev) => (prev ? { ...prev, progress } : prev)),
          () => exportCancelledRef.current
        );
        setActiveExport({ projectName: project.name, progress: 100, status: 'DONE', result });
        setExportHistory((prev) => [
          {
            id: uid('exp'),
            projectName: project.name,
            resolution: `${project.exportConfig.widthPx}x${project.exportConfig.heightPx}`,
            fps: project.exportConfig.frameRate,
            format: result.mimeType.includes('png') ? 'PNG' : result.mimeType.includes('mp4') ? 'MP4' : 'WEBM',
            exportedAtMillis: Date.now(),
            sizeMb: Math.max(0.01, +(result.sizeBytes / (1024 * 1024)).toFixed(2)),
            backgroundMode: project.canvasBackground.mode
          },
          ...prev
        ]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Export failed';
        if (msg === 'Export cancelled') {
          setActiveExport(null);
        } else {
          setActiveExport({ projectName: project.name, progress: 0, status: 'ERROR', errorMessage: msg });
        }
      }
    },
    []
  );

  const cancelExport = useCallback(() => {
    exportCancelledRef.current = true;
    setActiveExport(null);
  }, []);

  const clearExportBanner = useCallback(() => {
    setActiveExport(null);
  }, []);

  return (
    <EditorContext.Provider
      value={{
        route,
        setRoute,
        projects,
        activeProject,
        settings,
        updateSettings,
        resetSettings,
        exportHistory,
        openProject,
        createProjectAndOpen,
        renameProject,
        duplicateProject,
        deleteProjects,
        selectedLayerId,
        setSelectedLayerId,
        currentTimeUs,
        seekTo,
        isPlaying,
        togglePlayPause,
        setIsPlaying,
        activeOptionPanel,
        openOptionPanel,
        closeOptionPanel,
        overlayScreen,
        setOverlayScreen,
        isFullscreen,
        setIsFullscreen,
        projectPanelMode,
        setProjectPanelMode,
        timelineZoom,
        setTimelineZoom,
        toastMessage,
        showToast,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        undo,
        redo,
        updateActiveProject,
        updateLayer,
        updateLayerTransform,
        getEvaluatedTransform,
        addMediaLayer,
        addTextLayer,
        addDrawingLayer,
        deleteSelectedLayer,
        splitSelectedLayer,
        toggleKeyframeAtPlayhead,
        hasKeyframeAtPlayhead,
        updateSegmentInterpolation,
        drawingState,
        setDrawingState,
        commitDrawingDraft,
        panelSnapshotRef,
        activeExport,
        startExport,
        cancelExport,
        clearExportBanner,
        isDarkTheme
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export function useEditor(): EditorContextValue {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used inside EditorProvider');
  return ctx;
}
