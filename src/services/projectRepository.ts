import {
  AspectRatioPreset,
  ClipSpeedMode,
  ClipSpeedPreset,
  EditorLayer,
  EditorProject,
  EditorSettings,
  ExportHistoryEntry,
  LayerType,
  SpeedCurveCategory,
  createFixedExportConfig,
  defaultAudioSettings,
  defaultClipSpeedCurve,
  defaultEditorSettings,
  defaultEraserMask,
  defaultFilterSettings,
  defaultLayerMaskData,
  defaultLightGreyBackground,
  defaultShadowBundle,
  defaultTransform,
  makeDateProjectName,
  uid
} from '../types/editor';

const PROJECTS_KEY = 's5_editor_projects_v1';
const SETTINGS_KEY = 's5_editor_settings_v1';
const EXPORTS_KEY = 's5_editor_exports_v1';

export const DEMO_IMAGE_URL = '/assets/img_demo_scene.jpg';
export const APP_ICON_URL = '/assets/ic_launcher_s5_art.jpg';

export function createBaseLayer(overrides: Partial<EditorLayer> = {}): EditorLayer {
  const durationUs = overrides.durationUs ?? 4_500_000;
  return {
    id: overrides.id ?? uid('layer'),
    name: overrides.name ?? 'Layer',
    type: overrides.type ?? LayerType.PHOTO,
    mediaUri: overrides.mediaUri ?? null,
    useDemoArt: overrides.useDemoArt ?? false,
    startTimeUs: overrides.startTimeUs ?? 0,
    durationUs,
    trackIndex: overrides.trackIndex ?? 0,
    isBaseLayer: overrides.isBaseLayer ?? false,
    isLocked: overrides.isLocked ?? false,
    isHidden: overrides.isHidden ?? false,
    speedMultiplier: overrides.speedMultiplier ?? 1,
    speedMode: overrides.speedMode ?? ClipSpeedMode.SPEED,
    speedCurve: overrides.speedCurve ?? defaultClipSpeedCurve(),
    activeSpeedPreset: overrides.activeSpeedPreset ?? ClipSpeedPreset.NONE,
    speedCurveCategory: overrides.speedCurveCategory ?? SpeedCurveCategory.SPEED,
    speedRateActivePreset: overrides.speedRateActivePreset ?? ClipSpeedPreset.NONE,
    speedRateCurve: overrides.speedRateCurve ?? defaultClipSpeedCurve(),
    timeRemapActivePreset: overrides.timeRemapActivePreset ?? ClipSpeedPreset.DIRECT,
    timeRemapCurve: overrides.timeRemapCurve ?? null,
    baseDurationUs: overrides.baseDurationUs ?? durationUs,
    fadeInSec: overrides.fadeInSec ?? 0,
    fadeOutSec: overrides.fadeOutSec ?? 0,
    baseTransform: overrides.baseTransform ?? defaultTransform(),
    filter: overrides.filter ?? defaultFilterSettings(),
    textStyle: overrides.textStyle ?? null,
    audio: overrides.audio ?? defaultAudioSettings(),
    eraserMask: overrides.eraserMask ?? defaultEraserMask(),
    mask: overrides.mask ?? defaultLayerMaskData(),
    background: overrides.background ?? null,
    shadowEffects: overrides.shadowEffects ?? defaultShadowBundle(),
    embossEffect: overrides.embossEffect ?? null,
    depthEffect: overrides.depthEffect ?? null,
    unifiedEffect: overrides.unifiedEffect ?? null,
    drawingData: overrides.drawingData ?? null,
    accentColorHex: overrides.accentColorHex ?? 0xff9ca3af
  };
}

export function createStarterProject(): EditorProject {
  const now = Date.now();
  return {
    id: 'starter_golden_valley',
    name: makeDateProjectName(now),
    createdAtMillis: now,
    modifiedAtMillis: now,
    aspectRatio: AspectRatioPreset.RATIO_9_16,
    customAspectWidth: 1080,
    customAspectHeight: 1920,
    coverUri: DEMO_IMAGE_URL,
    layers: [
      createBaseLayer({
        id: 'layer_demo_photo',
        name: 'GoldenValley.jpg',
        type: LayerType.PHOTO,
        mediaUri: DEMO_IMAGE_URL,
        useDemoArt: true,
        startTimeUs: 0,
        durationUs: 4_500_000,
        trackIndex: 0,
        isBaseLayer: true
      })
    ],
    keyframeTracks: {},
    canvasBackground: defaultLightGreyBackground(),
    exportConfig: createFixedExportConfig(),
    sizeKb: 1.8
  };
}

export function loadProjects(): EditorProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) {
      const starter = [createStarterProject()];
      saveProjects(starter);
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const starter = [createStarterProject()];
      saveProjects(starter);
      return starter;
    }
    return parsed as EditorProject[];
  } catch {
    return [createStarterProject()];
  }
}

export function saveProjects(projects: EditorProject[]): void {
  try {
    const sanitized = projects.map((p) => ({
      ...p,
      layers: p.layers.map((l) => ({
        ...l,
        // Drop volatile blob URLs on reload? Keep in memory; persist if not oversized data URL
        mediaUri: l.mediaUri && l.mediaUri.startsWith('blob:') ? (l.useDemoArt ? DEMO_IMAGE_URL : l.mediaUri) : l.mediaUri
      }))
    }));
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSettings(): EditorSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultEditorSettings();
    const parsed = JSON.parse(raw);
    return { ...defaultEditorSettings(), ...parsed };
  } catch {
    return defaultEditorSettings();
  }
}

export function saveSettings(settings: EditorSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors
  }
}

export function loadExportHistory(): ExportHistoryEntry[] {
  try {
    const raw = localStorage.getItem(EXPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExportHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveExportHistory(entries: ExportHistoryEntry[]): void {
  try {
    localStorage.setItem(EXPORTS_KEY, JSON.stringify(entries.slice(0, 40)));
  } catch {
    // Ignore quota errors
  }
}

export function createNewProject(params: {
  name?: string;
  aspectRatio: AspectRatioPreset;
  customAspectWidth: number;
  customAspectHeight: number;
  canvasBackground: EditorProject['canvasBackground'];
  exportConfig?: EditorProject['exportConfig'];
  includeStarterLayer?: boolean;
}): EditorProject {
  const now = Date.now();
  return {
    id: uid('proj'),
    name: params.name?.trim() || makeDateProjectName(now),
    createdAtMillis: now,
    modifiedAtMillis: now,
    aspectRatio: params.aspectRatio,
    customAspectWidth: params.customAspectWidth,
    customAspectHeight: params.customAspectHeight,
    coverUri: params.includeStarterLayer ? DEMO_IMAGE_URL : null,
    layers: params.includeStarterLayer
      ? [
          createBaseLayer({
            name: 'GoldenValley.jpg',
            type: LayerType.PHOTO,
            mediaUri: DEMO_IMAGE_URL,
            useDemoArt: true,
            durationUs: 4_500_000,
            isBaseLayer: true
          })
        ]
      : [],
    keyframeTracks: {},
    canvasBackground: params.canvasBackground,
    exportConfig: params.exportConfig ?? createFixedExportConfig(),
    sizeKb: 1.8
  };
}
