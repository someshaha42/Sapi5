export enum ThemeMode {
  DARK = 'DARK',
  LIGHT = 'LIGHT',
  SYSTEM = 'SYSTEM'
}

export const THEME_MODE_LABELS: Record<ThemeMode, string> = {
  [ThemeMode.DARK]: 'Dark',
  [ThemeMode.LIGHT]: 'Light',
  [ThemeMode.SYSTEM]: 'System Default'
};

export enum AspectRatioPreset {
  ORIGINAL = 'ORIGINAL',
  RATIO_9_16 = 'RATIO_9_16',
  RATIO_1_1 = 'RATIO_1_1',
  RATIO_16_9 = 'RATIO_16_9',
  RATIO_4_5 = 'RATIO_4_5',
  RATIO_5_8 = 'RATIO_5_8',
  RATIO_3_4 = 'RATIO_3_4',
  RATIO_4_3 = 'RATIO_4_3',
  CUSTOM = 'CUSTOM'
}

export const ASPECT_RATIO_META: Record<AspectRatioPreset, { label: string; ratio: number }> = {
  [AspectRatioPreset.ORIGINAL]: { label: 'Original', ratio: 9 / 16 },
  [AspectRatioPreset.RATIO_9_16]: { label: '9:16', ratio: 9 / 16 },
  [AspectRatioPreset.RATIO_1_1]: { label: '1:1', ratio: 1 },
  [AspectRatioPreset.RATIO_16_9]: { label: '16:9', ratio: 16 / 9 },
  [AspectRatioPreset.RATIO_4_5]: { label: '4:5', ratio: 4 / 5 },
  [AspectRatioPreset.RATIO_5_8]: { label: '5.8', ratio: 9 / 19.5 },
  [AspectRatioPreset.RATIO_3_4]: { label: '3:4', ratio: 3 / 4 },
  [AspectRatioPreset.RATIO_4_3]: { label: '4:3', ratio: 4 / 3 },
  [AspectRatioPreset.CUSTOM]: { label: 'Custom', ratio: 9 / 16 }
};

export interface ProjectExportConfig {
  widthPx: number;
  heightPx: number;
  frameRate: number;
  videoBitrateMbps: number;
  keyframeIntervalSec: number;
  bitrateMode: string;
  colorDepth: string;
  colorStandard: string;
  colorRange: string;
  chromaSubsampling: string;
  container: string;
  audioCodec: string;
  audioBitrateKbps: number;
  sampleRateKhz: number;
  audioChannels: string;
}

export function createFixedExportConfig(): ProjectExportConfig {
  return {
    widthPx: 1280,
    heightPx: 720,
    frameRate: 25,
    videoBitrateMbps: 5,
    keyframeIntervalSec: 5,
    bitrateMode: 'VBR',
    colorDepth: '8-bit YUV420',
    colorStandard: 'BT.709 (SDR)',
    colorRange: 'Limited 16-235',
    chromaSubsampling: 'YUV 4:2:0',
    container: 'MP4',
    audioCodec: 'AAC-LC',
    audioBitrateKbps: 96,
    sampleRateKhz: 44,
    audioChannels: 'Stereo'
  };
}

export enum ProjectPanelMode {
  CREATE_PROJECT = 'CREATE_PROJECT',
  EDITOR_EXPORT = 'EDITOR_EXPORT'
}

export enum LayerType {
  VIDEO = 'VIDEO',
  PHOTO = 'PHOTO',
  TEXT = 'TEXT',
  PNG = 'PNG',
  VECTOR = 'VECTOR',
  AUDIO = 'AUDIO',
  DRAWING = 'DRAWING'
}

export enum CurvePreset {
  LINEAR = 'LINEAR',
  EASE_IN = 'EASE_IN',
  EASE_OUT = 'EASE_OUT',
  EASE_IN_OUT = 'EASE_IN_OUT',
  CUSTOM = 'CUSTOM'
}

export const CURVE_PRESET_LABELS: Record<CurvePreset, string> = {
  [CurvePreset.LINEAR]: 'Linear',
  [CurvePreset.EASE_IN]: 'Ease In',
  [CurvePreset.EASE_OUT]: 'Ease Out',
  [CurvePreset.EASE_IN_OUT]: 'Ease In Out',
  [CurvePreset.CUSTOM]: 'Custom Curve'
};

export enum SpeedGraphPreset {
  CONSTANT = 'CONSTANT',
  SPEED_UP = 'SPEED_UP',
  SLOW_DOWN = 'SLOW_DOWN',
  FAST_START = 'FAST_START',
  SLOW_START = 'SLOW_START',
  FAST_MIDDLE = 'FAST_MIDDLE',
  SLOW_MIDDLE = 'SLOW_MIDDLE',
  FAST_END = 'FAST_END',
  CUSTOM = 'CUSTOM'
}

export const SPEED_GRAPH_PRESET_LABELS: Record<SpeedGraphPreset, string> = {
  [SpeedGraphPreset.CONSTANT]: 'Constant Speed',
  [SpeedGraphPreset.SPEED_UP]: 'Speed Up',
  [SpeedGraphPreset.SLOW_DOWN]: 'Slow Down',
  [SpeedGraphPreset.FAST_START]: 'Fast Start',
  [SpeedGraphPreset.SLOW_START]: 'Slow Start',
  [SpeedGraphPreset.FAST_MIDDLE]: 'Fast Middle',
  [SpeedGraphPreset.SLOW_MIDDLE]: 'Slow Middle',
  [SpeedGraphPreset.FAST_END]: 'Fast End',
  [SpeedGraphPreset.CUSTOM]: 'Custom Speed Graph'
};

export enum InterpolationMode {
  LINE_CURVE = 'LINE_CURVE',
  BEZIER_CURVE = 'BEZIER_CURVE',
  BOUNCE_CURVE = 'BOUNCE_CURVE',
  STEP_CURVE = 'STEP_CURVE',
  PRESET_STYLE_CURVE = 'PRESET_STYLE_CURVE',
  SPEED_GRAPH = 'SPEED_GRAPH'
}

export enum KeyframeGraphTab {
  LINE = 'LINE',
  BEZIER = 'BEZIER',
  BOUNCE = 'BOUNCE',
  STEP = 'STEP',
  EASE_IN = 'EASE_IN',
  EASE_OUT = 'EASE_OUT',
  EASE_IN_OUT = 'EASE_IN_OUT',
  EASE_OUT_IN = 'EASE_OUT_IN',
  BACK_OUT = 'BACK_OUT',
  BACK_IN_OUT = 'BACK_IN_OUT',
  ELASTIC_OUT = 'ELASTIC_OUT',
  ELASTIC_IN = 'ELASTIC_IN',
  BOUNCE_IN = 'BOUNCE_IN',
  CUBIC = 'CUBIC',
  CUBIC_IN = 'CUBIC_IN',
  CUBIC_OUT = 'CUBIC_OUT',
  QUART = 'QUART',
  QUART_IN = 'QUART_IN',
  QUART_OUT = 'QUART_OUT',
  CIRC = 'CIRC',
  CIRC_IN = 'CIRC_IN',
  CIRC_OUT = 'CIRC_OUT',
  BACK_IN = 'BACK_IN',
  STUTTER_1 = 'STUTTER_1',
  STUTTER_2 = 'STUTTER_2',
  STUTTER_3 = 'STUTTER_3',
  DAMP_1 = 'DAMP_1',
  DAMP_2 = 'DAMP_2',
  DAMP_3 = 'DAMP_3',
  DAMP_4 = 'DAMP_4',
  DAMP_5 = 'DAMP_5',
  DAMP_6 = 'DAMP_6'
}

export const KEYFRAME_GRAPH_TABS: Array<{
  tab: KeyframeGraphTab;
  label: string;
  supportsSliderAndKeypoints: boolean;
}> = [
  { tab: KeyframeGraphTab.LINE, label: 'Line', supportsSliderAndKeypoints: true },
  { tab: KeyframeGraphTab.BEZIER, label: 'Bezier', supportsSliderAndKeypoints: true },
  { tab: KeyframeGraphTab.BOUNCE, label: 'Bounce', supportsSliderAndKeypoints: true },
  { tab: KeyframeGraphTab.STEP, label: 'Step', supportsSliderAndKeypoints: true },
  { tab: KeyframeGraphTab.EASE_IN, label: 'Ease In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.EASE_OUT, label: 'Ease Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.EASE_IN_OUT, label: 'Ease In Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.EASE_OUT_IN, label: 'Ease Out In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.BACK_OUT, label: 'Back Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.BACK_IN_OUT, label: 'Back In Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.ELASTIC_OUT, label: 'Elastic Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.ELASTIC_IN, label: 'Elastic In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.BOUNCE_IN, label: 'Bounce In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CUBIC, label: 'Cubic', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CUBIC_IN, label: 'Cubic In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CUBIC_OUT, label: 'Cubic Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.QUART, label: 'Quart', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.QUART_IN, label: 'Quart In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.QUART_OUT, label: 'Quart Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CIRC, label: 'Circ', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CIRC_IN, label: 'Circ In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.CIRC_OUT, label: 'Circ Out', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.BACK_IN, label: 'Back In', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.STUTTER_1, label: 'Stutter 1', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.STUTTER_2, label: 'Stutter 2', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.STUTTER_3, label: 'Stutter 3', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_1, label: 'Damp 1', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_2, label: 'Damp 2', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_3, label: 'Damp 3', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_4, label: 'Damp 4', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_5, label: 'Damp 5', supportsSliderAndKeypoints: false },
  { tab: KeyframeGraphTab.DAMP_6, label: 'Damp 6', supportsSliderAndKeypoints: false }
];

export interface TransformState {
  positionX: number;
  positionY: number;
  positionZ: number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
  rotationXDeg: number;
  rotationYDeg: number;
  anchorX: number;
  anchorY: number;
  opacity: number;
  flipX: boolean;
  flipY: boolean;
}

export function defaultTransform(): TransformState {
  return {
    positionX: 0,
    positionY: 0,
    positionZ: 0,
    scaleX: 1,
    scaleY: 1,
    rotationDeg: 0,
    rotationXDeg: 0,
    rotationYDeg: 0,
    anchorX: 0.5,
    anchorY: 0.5,
    opacity: 1,
    flipX: false,
    flipY: false
  };
}

export enum TransformToolTab {
  MOVE = 'MOVE',
  ROTATE = 'ROTATE',
  SCALE = 'SCALE'
}

export enum TransformMoveAxis {
  XY = 'XY',
  Z = 'Z'
}

export enum TransformRotationAxis {
  X = 'X',
  Y = 'Y',
  Z = 'Z'
}

export interface BezierControlPoint {
  x: number;
  y: number;
}

export interface BezierCurveData {
  controlPoint1: BezierControlPoint;
  controlPoint2: BezierControlPoint;
}

export interface SpeedGraphPoint {
  id: string;
  x: number;
  speed: number;
}

export interface SpeedGraphData {
  points: SpeedGraphPoint[];
  maxSpeed: number;
  preset: SpeedGraphPreset;
}

export interface BounceCurveData {
  handleX: number;
  handleY: number;
}

export interface StepCurveData {
  stepCount: number;
  rampSmoothness: number;
  strength: number;
}

export interface GraphKeyframePoint {
  id: string;
  x: number;
  y: number;
}

export interface LineCurveData {
  point1: BezierControlPoint;
  point2: BezierControlPoint;
}

export interface PresetStyleCurveData {
  style: KeyframeGraphTab;
  handleX: number;
  handleY: number;
}

export interface InterpolationSettings {
  mode: InterpolationMode;
  curvePreset: CurvePreset;
  curve: BezierCurveData;
  lineCurve: LineCurveData;
  bounceCurve: BounceCurveData;
  stepCurve: StepCurveData;
  presetCurve: PresetStyleCurveData;
  presetStyleHandles: Partial<Record<KeyframeGraphTab, BezierControlPoint>>;
  linePoints: GraphKeyframePoint[];
  bezierPoints: GraphKeyframePoint[];
  bouncePoints: GraphKeyframePoint[];
  stepPoints: GraphKeyframePoint[];
  customPoints: GraphKeyframePoint[];
  speedGraph: SpeedGraphData;
}

export function defaultInterpolationSettings(): InterpolationSettings {
  return {
    mode: InterpolationMode.BEZIER_CURVE,
    curvePreset: CurvePreset.LINEAR,
    curve: {
      controlPoint1: { x: 0.25, y: 0.25 },
      controlPoint2: { x: 0.75, y: 0.75 }
    },
    lineCurve: {
      point1: { x: 0, y: 0.5 },
      point2: { x: 1, y: 0.5 }
    },
    bounceCurve: { handleX: 0.25, handleY: 0.25 },
    stepCurve: { stepCount: 4, rampSmoothness: 0, strength: 1 },
    presetCurve: { style: KeyframeGraphTab.EASE_IN, handleX: 0.55, handleY: 0.18 },
    presetStyleHandles: {},
    linePoints: [],
    bezierPoints: [],
    bouncePoints: [],
    stepPoints: [],
    customPoints: [],
    speedGraph: {
      points: [
        { id: 'sg_0', x: 0, speed: 1 },
        { id: 'sg_1', x: 1, speed: 1 }
      ],
      maxSpeed: 3,
      preset: SpeedGraphPreset.CONSTANT
    }
  };
}

export interface SegmentInterpolationData {
  startKeyframeId: string;
  endKeyframeId: string;
  curve: BezierCurveData;
  preset: CurvePreset;
}

export interface CurveEvaluationResult {
  normalizedTime: number;
  solvedU: number;
  progress: number;
}

export interface KeyframeData {
  id: string;
  objectId: string;
  timestampUs: number;
  transform: TransformState;
  interpolation: InterpolationSettings;
  isAutomatic: boolean;
}

export interface KeyframeTrack {
  objectId: string;
  keyframes: KeyframeData[];
}

export interface FilterSettings {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  coolness: number;
  blur: number;
  sharpen: number;
  blackAndWhite: boolean;
}

export function defaultFilterSettings(): FilterSettings {
  return {
    brightness: 0,
    contrast: 1,
    saturation: 1,
    warmth: 0,
    coolness: 0,
    blur: 0,
    sharpen: 0,
    blackAndWhite: false
  };
}

export enum TextAnimationType {
  NONE = 'NONE',
  FADE_IN = 'FADE_IN',
  SLIDE = 'SLIDE',
  POP = 'POP'
}

export enum TextCaseMode {
  UPPER = 'UPPER',
  TITLE = 'TITLE',
  LOWER = 'LOWER'
}

export enum TextAlignMode {
  START = 'START',
  CENTER = 'CENTER',
  END = 'END'
}

export interface TextStyleSettings {
  text: string;
  fontName: string;
  colorArgb: number;
  fontSizeSp: number;
  lineSpacing: number;
  letterSpacing: number;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  hasShadow: boolean;
  caseMode: TextCaseMode;
  alignMode: TextAlignMode;
  animation: TextAnimationType;
}

export function defaultTextStyle(): TextStyleSettings {
  return {
    text: 'Hello S5',
    fontName: 'Bebas Neue',
    colorArgb: 0xffffffff,
    fontSizeSp: 36,
    lineSpacing: 0,
    letterSpacing: 0,
    isBold: true,
    isItalic: false,
    isUnderline: false,
    hasShadow: true,
    caseMode: TextCaseMode.UPPER,
    alignMode: TextAlignMode.CENTER,
    animation: TextAnimationType.NONE
  };
}

export interface AudioFxChain {
  noiseGate: {
    enabled: boolean;
    mix: number;
    thresholdDb: number;
    attackMs: number;
    holdMs: number;
    releaseMs: number;
    rangeDb: number;
  };
  lowPass: {
    enabled: boolean;
    mix: number;
    cutoffHz: number;
    resonance: number;
    slope24Db: boolean;
  };
  highPass: {
    enabled: boolean;
    mix: number;
    cutoffHz: number;
    resonance: number;
    slope24Db: boolean;
  };
  reverb: {
    enabled: boolean;
    mix: number;
    roomSize: number;
    decayTimeSec: number;
    damping: number;
    wet: number;
    dry: number;
    width: number;
    preDelayMs: number;
  };
  echo: {
    enabled: boolean;
    mix: number;
    timeMs: number;
    feedback: number;
    echoLevel: number;
    pingPong: boolean;
    lowCutHz: number;
  };
  hall: {
    enabled: boolean;
    echo: number;
    reverberation: number;
  };
}

export interface AudioSettings {
  volume: number;
  isMuted: boolean;
  fadeInSec: number;
  fadeOutSec: number;
  keepPitch: boolean;
  pitchSemitones: number;
  eqBandsDb: number[];
  fxChain: AudioFxChain;
}

export function defaultAudioSettings(): AudioSettings {
  return {
    volume: 1,
    isMuted: false,
    fadeInSec: 0,
    fadeOutSec: 0,
    keepPitch: true,
    pitchSemitones: 0,
    eqBandsDb: Array(10).fill(0),
    fxChain: {
      noiseGate: { enabled: false, mix: 100, thresholdDb: -50, attackMs: 5, holdMs: 50, releaseMs: 100, rangeDb: 80 },
      lowPass: { enabled: false, mix: 100, cutoffHz: 5000, resonance: 0.71, slope24Db: false },
      highPass: { enabled: false, mix: 100, cutoffHz: 200, resonance: 0.71, slope24Db: false },
      reverb: { enabled: false, mix: 81, roomSize: 50, decayTimeSec: 1.6, damping: 50, wet: 30, dry: 100, width: 100, preDelayMs: 0 },
      echo: { enabled: false, mix: 60, timeMs: 250, feedback: 35, echoLevel: 30, pingPong: false, lowCutHz: 80 },
      hall: { enabled: false, echo: 55, reverberation: 71 }
    }
  };
}

export interface MaskStrokePoint {
  x: number;
  y: number;
}

export interface MaskStroke {
  points: MaskStrokePoint[];
  brushSize: number;
  opacity: number;
  hardness: number;
  smoothing: number;
  isRestore: boolean;
}

export interface EraserMaskData {
  enabled: boolean;
  inverted: boolean;
  strokes: MaskStroke[];
  colorEraseArgb: number | null;
  colorEraseTolerance: number;
}

export function defaultEraserMask(): EraserMaskData {
  return {
    enabled: false,
    inverted: false,
    strokes: [],
    colorEraseArgb: null,
    colorEraseTolerance: 0.22
  };
}

export enum LayerMaskShape {
  NONE = 'NONE',
  SPLIT = 'SPLIT',
  MIRROR = 'MIRROR',
  ROUND_SQUARE = 'ROUND_SQUARE',
  CIRCLE = 'CIRCLE'
}

export const MASK_SHAPE_LABELS: Record<LayerMaskShape, string> = {
  [LayerMaskShape.NONE]: 'None',
  [LayerMaskShape.SPLIT]: 'Split',
  [LayerMaskShape.MIRROR]: 'Mirror',
  [LayerMaskShape.ROUND_SQUARE]: 'Rectangle',
  [LayerMaskShape.CIRCLE]: 'Circle'
};

export interface LayerMaskItem {
  shape: LayerMaskShape;
  centerX: number;
  centerY: number;
  widthFrac: number;
  heightFrac: number;
  rotationDeg: number;
  cornerRadiusFrac: number;
  circleSquashX: number;
  circleSquashY: number;
  feather: number;
  inverted: boolean;
  borderWidth: number;
  borderColorArgb: number;
}

export interface LayerMaskData extends LayerMaskItem {
  autoFittedShapes: LayerMaskShape[];
  stackedMasks: LayerMaskItem[];
  hasPendingMask: boolean;
}

export function defaultMaskItemFor(shape: LayerMaskShape): LayerMaskItem {
  switch (shape) {
    case LayerMaskShape.SPLIT:
      return { shape, centerX: 0.5, centerY: 0.5, widthFrac: 0.56, heightFrac: 0.56, rotationDeg: 0, cornerRadiusFrac: 0, circleSquashX: 1, circleSquashY: 1, feather: 0, inverted: false, borderWidth: 0, borderColorArgb: 0xffffffff };
    case LayerMaskShape.MIRROR:
      return { shape, centerX: 0.5, centerY: 0.5, widthFrac: 0.56, heightFrac: 0.42, rotationDeg: 0, cornerRadiusFrac: 0, circleSquashX: 1, circleSquashY: 1, feather: 0, inverted: false, borderWidth: 0, borderColorArgb: 0xffffffff };
    case LayerMaskShape.CIRCLE:
      return { shape, centerX: 0.5, centerY: 0.5, widthFrac: 0.56, heightFrac: 0.56, rotationDeg: 0, cornerRadiusFrac: 0, circleSquashX: 1, circleSquashY: 1, feather: 0, inverted: false, borderWidth: 0, borderColorArgb: 0xffffffff };
    case LayerMaskShape.ROUND_SQUARE:
      return { shape, centerX: 0.5, centerY: 0.5, widthFrac: 0.56, heightFrac: 0.56, rotationDeg: 0, cornerRadiusFrac: 0.14, circleSquashX: 1, circleSquashY: 1, feather: 0, inverted: false, borderWidth: 0, borderColorArgb: 0xffffffff };
    default:
      return { shape: LayerMaskShape.NONE, centerX: 0.5, centerY: 0.5, widthFrac: 0.56, heightFrac: 0.56, rotationDeg: 0, cornerRadiusFrac: 0.14, circleSquashX: 1, circleSquashY: 1, feather: 0, inverted: false, borderWidth: 0, borderColorArgb: 0xffffffff };
  }
}

export function defaultLayerMaskData(): LayerMaskData {
  return {
    ...defaultMaskItemFor(LayerMaskShape.NONE),
    autoFittedShapes: [],
    stackedMasks: [],
    hasPendingMask: false
  };
}

export function maskToItem(m: LayerMaskData): LayerMaskItem {
  return {
    shape: m.shape,
    centerX: m.centerX,
    centerY: m.centerY,
    widthFrac: m.widthFrac,
    heightFrac: m.heightFrac,
    rotationDeg: m.rotationDeg,
    cornerRadiusFrac: m.cornerRadiusFrac,
    circleSquashX: m.circleSquashX,
    circleSquashY: m.circleSquashY,
    feather: m.feather,
    inverted: m.inverted,
    borderWidth: m.borderWidth,
    borderColorArgb: m.borderColorArgb
  };
}

export function getEffectiveMasks(mask: LayerMaskData): LayerMaskItem[] {
  const validStack = (mask.stackedMasks ?? []).filter((m) => m.shape !== LayerMaskShape.NONE);
  let committed = validStack;
  if (committed.length === 0 && !mask.hasPendingMask && mask.shape !== LayerMaskShape.NONE) {
    committed = [maskToItem(mask)];
  }
  if (!mask.hasPendingMask && mask.shape !== LayerMaskShape.NONE) {
    const idx = committed.findIndex((m) => m.shape === mask.shape);
    if (idx >= 0) {
      committed = committed.map((item, i) => (i === idx ? maskToItem(mask) : item));
    } else {
      committed = [...committed, maskToItem(mask)];
    }
  }
  if (mask.hasPendingMask && mask.shape !== LayerMaskShape.NONE && !committed.some((m) => m.shape === mask.shape)) {
    return [...committed, maskToItem(mask)];
  }
  return committed;
}

export enum ShadowToolTab {
  STROKE = 'STROKE',
  BORDER = 'BORDER',
  SHADOW = 'SHADOW'
}

export enum EffectPlacement {
  INSIDE = 'INSIDE',
  CENTER = 'CENTER',
  OUTSIDE = 'OUTSIDE'
}

export enum StrokeCornerStyle {
  MITER = 'MITER',
  ROUND = 'ROUND',
  BEVEL = 'BEVEL'
}

export interface StrokeEffectData {
  enabled: boolean;
  placement: EffectPlacement;
  colorArgb: number;
  size: number;
  cornerStyle: StrokeCornerStyle;
}

export interface BorderEffectData {
  enabled: boolean;
  placement: EffectPlacement;
  colorArgb: number;
  size: number;
}

export interface ShadowEffectData {
  enabled: boolean;
  placement: EffectPlacement;
  colorArgb: number;
  size: number;
  alpha: number;
  offsetX: number;
  offsetY: number;
}

export interface LayerShadowBundle {
  stroke: StrokeEffectData;
  border: BorderEffectData;
  shadow: ShadowEffectData;
}

export function defaultShadowBundle(): LayerShadowBundle {
  return {
    stroke: { enabled: false, placement: EffectPlacement.CENTER, colorArgb: 0xff000000, size: 4, cornerStyle: StrokeCornerStyle.MITER },
    border: { enabled: false, placement: EffectPlacement.CENTER, colorArgb: 0xff000000, size: 6 },
    shadow: { enabled: false, placement: EffectPlacement.OUTSIDE, colorArgb: 0xff000000, size: 4, alpha: 1, offsetX: 3, offsetY: 3 }
  };
}

export enum UnifiedEffectType {
  MULTI_SOFT_SHADOW = 'MULTI_SOFT_SHADOW',
  PERSPECTIVE_SHADOW = 'PERSPECTIVE_SHADOW',
  COLORED_SHADOW = 'COLORED_SHADOW',
  CONTACT_SHADOW = 'CONTACT_SHADOW',
  AMBIENT_SHADOW = 'AMBIENT_SHADOW',
  LONG_SHADOW = 'LONG_SHADOW',
  SOFT_DROP_SHADOW = 'SOFT_DROP_SHADOW',
  GLASS_DEPTH = 'GLASS_DEPTH',
  NEUMORPHISM = 'NEUMORPHISM',
  GLOSSY_PLASTIC = 'GLOSSY_PLASTIC',
  CHROME_DEPTH = 'CHROME_DEPTH',
  PERSPECTIVE_DEPTH = 'PERSPECTIVE_DEPTH'
}

export const UNIFIED_EFFECT_LIST: Array<{
  type: UnifiedEffectType;
  displayName: string;
  description: string;
  supportsColorPalette?: boolean;
}> = [
  { type: UnifiedEffectType.MULTI_SOFT_SHADOW, displayName: 'Multi-Soft Shadow', description: 'Three layered softness profiles blended into one broad smooth shadow' },
  { type: UnifiedEffectType.PERSPECTIVE_SHADOW, displayName: 'Perspective Shadow', description: 'Projective matrix ground shadow receding across a tilted plane' },
  { type: UnifiedEffectType.COLORED_SHADOW, displayName: 'Colored Shadow', description: 'Tinted directional shadow cast cleanly behind the original object', supportsColorPalette: true },
  { type: UnifiedEffectType.CONTACT_SHADOW, displayName: 'Contact Shadow', description: 'Distance-field ambient occlusion concentrated along contact edges' },
  { type: UnifiedEffectType.AMBIENT_SHADOW, displayName: 'Ambient Shadow', description: 'Expanded halo silhouette softened into a broad low-opacity shadow' },
  { type: UnifiedEffectType.LONG_SHADOW, displayName: 'Long Shadow', description: 'Continuous sub-pixel directional shadow with zero stacked copies' },
  { type: UnifiedEffectType.SOFT_DROP_SHADOW, displayName: 'Soft Drop Shadow', description: 'Offset silhouette softened by separable Gaussian blur' },
  { type: UnifiedEffectType.GLASS_DEPTH, displayName: 'Glass Depth', description: 'Normal-based pixel refraction with cool optical edge highlights' },
  { type: UnifiedEffectType.NEUMORPHISM, displayName: 'Neumorphism', description: 'Dual directional light and shade for soft tactile surface relief' },
  { type: UnifiedEffectType.GLOSSY_PLASTIC, displayName: 'Glossy Plastic', description: 'Domed height relief finished with crisp high-smoothness specular sheen' },
  { type: UnifiedEffectType.CHROME_DEPTH, displayName: 'Chrome Depth', description: 'High-contrast reflective metallic gradient and dual specular lighting' },
  { type: UnifiedEffectType.PERSPECTIVE_DEPTH, displayName: 'Perspective Depth', description: 'Projective tilt warp with depth shading and clean alpha edges' }
];

export const COLORED_SHADOW_PALETTE: number[] = [
  0xff2979ff,
  0xffff3d57,
  0xff00c853,
  0xffffab00,
  0xffaa00ff,
  0xff00b8d4,
  0xffff4081,
  0xff1a1f2c
];

export interface UnifiedEffectData {
  type: UnifiedEffectType | null;
  intensity: number;
  shadowColorArgb: number;
}

export enum DepthEffectType {
  SOLID_COLOR_EXTRUSION = 'SOLID_COLOR_EXTRUSION',
  INSET_DEPTH = 'INSET_DEPTH',
  INFLATED_3D = 'INFLATED_3D',
  DROP_SHADOW_3D = 'DROP_SHADOW_3D'
}

export const DEPTH_EFFECT_LIST: Array<{
  type: DepthEffectType;
  displayName: string;
  shortName: string;
  description: string;
  depthLabel: string;
}> = [
  { type: DepthEffectType.SOLID_COLOR_EXTRUSION, displayName: 'Solid Color Extrusion', shortName: 'Solid Extrusion', description: 'Continuous 3D solid extrusion', depthLabel: 'Extrusion Depth' },
  { type: DepthEffectType.INSET_DEPTH, displayName: 'Inset Depth', shortName: 'Inset Depth', description: 'Recessed inward 3D relief', depthLabel: 'Inset Depth' },
  { type: DepthEffectType.INFLATED_3D, displayName: 'Inflated 3D', shortName: 'Inflated 3D', description: 'Rounded puffy inflated surface', depthLabel: 'Inflated Depth' },
  { type: DepthEffectType.DROP_SHADOW_3D, displayName: '3D Drop Shadow', shortName: '3D Drop Shadow', description: 'Elevated soft drop shadow', depthLabel: 'Shadow Depth' }
];

export const EXTRUSION_PALETTE: number[] = [
  0xffe53935,
  0xff1e88e5,
  0xff00acc1,
  0xff43a047,
  0xfffb8c00,
  0xfffdd835,
  0xff8e24aa,
  0xffd81b60,
  0xff263238,
  0xffffffff
];

export interface DepthEffectData {
  type: DepthEffectType | null;
  depth: number;
  colorBlend: number;
  solidColorArgb: number;
}

export enum EmbossStyle {
  CLASSIC_DIRECTIONAL_EMBOSS = 'CLASSIC_DIRECTIONAL_EMBOSS',
  SMOOTH_INNER_BEVEL = 'SMOOTH_INNER_BEVEL',
  OUTER_BEVEL_RAISED_EMBOSS = 'OUTER_BEVEL_RAISED_EMBOSS',
  PILLOW_EMBOSS = 'PILLOW_EMBOSS',
  CHISEL_EMBOSS = 'CHISEL_EMBOSS',
  DEEP_DEBOSS = 'DEEP_DEBOSS',
  ROUND_BEVEL_BUBBLE_EMBOSS = 'ROUND_BEVEL_BUBBLE_EMBOSS',
  METALLIC_EMBOSS = 'METALLIC_EMBOSS'
}

export const EMBOSS_STYLE_LIST: Array<{
  style: EmbossStyle;
  displayName: string;
  shortName: string;
  description: string;
}> = [
  { style: EmbossStyle.CLASSIC_DIRECTIONAL_EMBOSS, displayName: 'Classic Directional Emboss', shortName: 'Classic Emboss', description: '3x3 directional kernel shading' },
  { style: EmbossStyle.SMOOTH_INNER_BEVEL, displayName: 'Smooth Inner Bevel', shortName: 'Smooth Inner', description: 'Rounded inward distance bevel' },
  { style: EmbossStyle.OUTER_BEVEL_RAISED_EMBOSS, displayName: 'Outer Bevel / Raised Emboss', shortName: 'Outer Bevel', description: 'Raised outward bevel contour' },
  { style: EmbossStyle.PILLOW_EMBOSS, displayName: 'Pillow Emboss', shortName: 'Pillow Emboss', description: 'Curved dome with soft valley' },
  { style: EmbossStyle.CHISEL_EMBOSS, displayName: 'Chisel Emboss', shortName: 'Chisel Emboss', description: 'Sharp angular linear facets' },
  { style: EmbossStyle.DEEP_DEBOSS, displayName: 'Deep Deboss', shortName: 'Deep Deboss', description: 'Inverted recessed relief' },
  { style: EmbossStyle.ROUND_BEVEL_BUBBLE_EMBOSS, displayName: 'Round Bevel / Bubble Emboss', shortName: 'Round Bubble', description: 'Inflated rounded bubble edge' },
  { style: EmbossStyle.METALLIC_EMBOSS, displayName: 'Metallic Emboss', shortName: 'Metallic Emboss', description: 'High-contrast metallic sheen' }
];

export interface EmbossEffectData {
  style: EmbossStyle | null;
  depth: number;
}

export enum DrawingToolTab {
  BRUSH = 'BRUSH',
  ERASER = 'ERASER',
  FILL = 'FILL',
  SETTINGS = 'SETTINGS'
}

export enum DrawingEraseMode {
  PIXELS = 'PIXELS',
  WHOLE_STROKES = 'WHOLE_STROKES'
}

export enum DrawingPressureMode {
  OFF = 'OFF',
  STYLUS = 'STYLUS',
  SPEED = 'SPEED'
}

export enum DrawingBrushType {
  SOLID = 'SOLID',
  DASHED = 'DASHED',
  FREEHAND_ARROW = 'FREEHAND_ARROW',
  NEON_GLOW = 'NEON_GLOW',
  MARKER = 'MARKER',
  CRAYON = 'CRAYON',
  LINE_ARROW = 'LINE_ARROW',
  DOUBLE_ARROW = 'DOUBLE_ARROW',
  CROSS_X = 'CROSS_X',
  RECT_FILLED = 'RECT_FILLED',
  OVAL_FILLED = 'OVAL_FILLED',
  RECT_OUTLINE = 'RECT_OUTLINE',
  OVAL_OUTLINE = 'OVAL_OUTLINE',
  MOSAIC = 'MOSAIC',
  BLUR = 'BLUR',
  DIP_PEN = 'DIP_PEN'
}

export const DRAG_SHAPE_BRUSHES = new Set<DrawingBrushType>([
  DrawingBrushType.LINE_ARROW,
  DrawingBrushType.DOUBLE_ARROW,
  DrawingBrushType.CROSS_X,
  DrawingBrushType.RECT_FILLED,
  DrawingBrushType.OVAL_FILLED,
  DrawingBrushType.RECT_OUTLINE,
  DrawingBrushType.OVAL_OUTLINE
]);

export interface DrawingPoint {
  x: number;
  y: number;
  pressure: number;
  timestampMs: number;
}

export interface DrawingStroke {
  id: string;
  points: DrawingPoint[];
  colorArgb: number;
  sizePx: number;
  opacity: number;
  hardness: number;
  smoothing: number;
  pressureMode: DrawingPressureMode;
  brushType: DrawingBrushType;
  spacing: number;
  flow: number;
  grain: number;
  isEraser: boolean;
  isMaskCut: boolean;
  rotationDeg: number;
}

export enum DrawingRulerType {
  OFF = 'OFF',
  STRAIGHT = 'STRAIGHT',
  CIRCULAR = 'CIRCULAR',
  ELLIPTICAL = 'ELLIPTICAL',
  RADIAL = 'RADIAL'
}

export interface DrawingRulerState {
  type: DrawingRulerType;
  centerX: number;
  centerY: number;
  angleDeg: number;
  radiusNorm: number;
  ellipseRadiusX: number;
  ellipseRadiusY: number;
  radialRayCount: number;
}

export interface DrawingLayerData {
  strokes: DrawingStroke[];
  fillColorArgb: number | null;
}

export interface DrawingEditorState {
  activeTab: DrawingToolTab;
  brushColorArgb: number;
  brushSize: number;
  brushOpacity: number;
  brushHardness: number;
  brushSmoothing: number;
  pressureMode: DrawingPressureMode;
  brushType: DrawingBrushType;
  spacing: number;
  flow: number;
  grain: number;
  ruler: DrawingRulerState;
  eraserSize: number;
  eraseMode: DrawingEraseMode;
  eraserHardness: number;
  isEyedropperActive: boolean;
  draftData: DrawingLayerData;
  undoStack: DrawingLayerData[];
  redoStack: DrawingLayerData[];
}

export enum ClipSpeedMode {
  SPEED = 'SPEED',
  GRAPH = 'GRAPH',
  PINCH = 'PINCH'
}

export enum SpeedCurveCategory {
  SPEED = 'SPEED',
  TIME_REMAP = 'TIME_REMAP'
}

export enum ClipSpeedPreset {
  NONE = 'NONE',
  MONTAGE = 'MONTAGE',
  HERO_TIME = 'HERO_TIME',
  BULLET_TIME = 'BULLET_TIME',
  JUMP_CUT = 'JUMP_CUT',
  FAST_IN = 'FAST_IN',
  FAST_OUT = 'FAST_OUT',
  DIRECT = 'DIRECT',
  REVERSE = 'REVERSE',
  SMOOTH_REVERSE = 'SMOOTH_REVERSE',
  BOOMERANG = 'BOOMERANG',
  PING_PONG = 'PING_PONG',
  REWIND = 'REWIND',
  SPEED_RAMP = 'SPEED_RAMP',
  SLOW_DOWN = 'SLOW_DOWN',
  SPEED_UP = 'SPEED_UP',
  PULSE = 'PULSE',
  TIME_BULLET_TIME = 'TIME_BULLET_TIME',
  IMPACT = 'IMPACT',
  REPLAY = 'REPLAY',
  FREEZE_FRAME = 'FREEZE_FRAME',
  STUTTER = 'STUTTER',
  CUSTOM = 'CUSTOM'
}

export const CLIP_SPEED_PRESET_LABELS: Record<ClipSpeedPreset, string> = {
  [ClipSpeedPreset.NONE]: 'Normal',
  [ClipSpeedPreset.MONTAGE]: 'Montage',
  [ClipSpeedPreset.HERO_TIME]: 'Hero Time',
  [ClipSpeedPreset.BULLET_TIME]: 'Bullet Time',
  [ClipSpeedPreset.JUMP_CUT]: 'Jump Cut',
  [ClipSpeedPreset.FAST_IN]: 'Fast In',
  [ClipSpeedPreset.FAST_OUT]: 'Fast Out',
  [ClipSpeedPreset.DIRECT]: 'Direct',
  [ClipSpeedPreset.REVERSE]: 'Reverse',
  [ClipSpeedPreset.SMOOTH_REVERSE]: 'Smooth reverse',
  [ClipSpeedPreset.BOOMERANG]: 'Boomerang',
  [ClipSpeedPreset.PING_PONG]: 'Ping-pong',
  [ClipSpeedPreset.REWIND]: 'Rewind',
  [ClipSpeedPreset.SPEED_RAMP]: 'Speed ramp',
  [ClipSpeedPreset.SLOW_DOWN]: 'Slow down',
  [ClipSpeedPreset.SPEED_UP]: 'Speed up',
  [ClipSpeedPreset.PULSE]: 'Pulse',
  [ClipSpeedPreset.TIME_BULLET_TIME]: 'Bullet time',
  [ClipSpeedPreset.IMPACT]: 'Impact',
  [ClipSpeedPreset.REPLAY]: 'Replay',
  [ClipSpeedPreset.FREEZE_FRAME]: 'Freeze frame',
  [ClipSpeedPreset.STUTTER]: 'Stutter',
  [ClipSpeedPreset.CUSTOM]: 'Custom'
};

export interface ClipSpeedPoint {
  id: string;
  x: number;
  speed: number;
  frameProgress?: number | null;
  inTangentDx: number;
  inTangentDy: number;
  outTangentDx: number;
  outTangentDy: number;
  tangentLinked: boolean;
}

export interface ClipSpeedCurveData {
  points: ClipSpeedPoint[];
  preset: ClipSpeedPreset;
  isTimeRemap: boolean;
  durationFactor: number;
  baseTravel: number;
  sourceTimePreset?: ClipSpeedPreset | null;
  smoothness: number;
  turnPoint: number;
  repeats: number;
}

export function defaultClipSpeedCurve(): ClipSpeedCurveData {
  return {
    points: [
      { id: 'speed_start', x: 0, speed: 1, frameProgress: null, inTangentDx: -0.08, inTangentDy: 0, outTangentDx: 0.08, outTangentDy: 0, tangentLinked: true },
      { id: 'speed_end', x: 1, speed: 1, frameProgress: null, inTangentDx: -0.08, inTangentDy: 0, outTangentDx: 0.08, outTangentDy: 0, tangentLinked: true }
    ],
    preset: ClipSpeedPreset.NONE,
    isTimeRemap: false,
    durationFactor: 1,
    baseTravel: 1,
    sourceTimePreset: null,
    smoothness: 0.7,
    turnPoint: 0.5,
    repeats: 3
  };
}

export enum CanvasBackgroundMode {
  CHECKERBOARD = 'CHECKERBOARD',
  SOLID_COLOR = 'SOLID_COLOR',
  BLUR = 'BLUR',
  IMAGE = 'IMAGE'
}

export interface CanvasBackgroundSettings {
  mode: CanvasBackgroundMode;
  colorArgb: number;
  blurLevel: number;
  blurIntensity: number;
  imageUri: string | null;
}

export const BG_COLORS = {
  PURE_BLACK: 0xff000000,
  PURE_WHITE: 0xffffffff,
  LIGHT_GREY: 0xffd9d9d9,
  GREEN: 0xff00b13e
};

export function defaultLightGreyBackground(): CanvasBackgroundSettings {
  return {
    mode: CanvasBackgroundMode.SOLID_COLOR,
    colorArgb: BG_COLORS.LIGHT_GREY,
    blurLevel: 2,
    blurIntensity: 0.5,
    imageUri: null
  };
}

export interface EditorLayer {
  id: string;
  name: string;
  type: LayerType;
  mediaUri: string | null;
  useDemoArt: boolean;
  startTimeUs: number;
  durationUs: number;
  trackIndex: number;
  isBaseLayer: boolean;
  isLocked: boolean;
  isHidden: boolean;
  speedMultiplier: number;
  speedMode: ClipSpeedMode;
  speedCurve: ClipSpeedCurveData;
  activeSpeedPreset: ClipSpeedPreset;
  speedCurveCategory: SpeedCurveCategory;
  speedRateActivePreset: ClipSpeedPreset;
  speedRateCurve: ClipSpeedCurveData;
  timeRemapActivePreset: ClipSpeedPreset;
  timeRemapCurve: ClipSpeedCurveData | null;
  baseDurationUs: number | null;
  fadeInSec: number;
  fadeOutSec: number;
  baseTransform: TransformState;
  filter: FilterSettings;
  textStyle: TextStyleSettings | null;
  audio: AudioSettings;
  eraserMask: EraserMaskData;
  mask: LayerMaskData;
  background: CanvasBackgroundSettings | null;
  shadowEffects: LayerShadowBundle;
  embossEffect: EmbossEffectData | null;
  depthEffect: DepthEffectData | null;
  unifiedEffect: UnifiedEffectData | null;
  drawingData: DrawingLayerData | null;
  accentColorHex: number;
}

export function layerEndTimeUs(layer: EditorLayer): number {
  return layer.startTimeUs + layer.durationUs;
}

export function resolveBaseDurationUs(layer: EditorLayer): number {
  if (layer.baseDurationUs && layer.baseDurationUs >= 50_000) return layer.baseDurationUs;
  const safeMult = Number.isFinite(layer.speedMultiplier) && layer.speedMultiplier > 0 ? layer.speedMultiplier : 1;
  return Math.max(50_000, Math.round(layer.durationUs * safeMult));
}

export interface EditorProject {
  id: string;
  name: string;
  createdAtMillis: number;
  modifiedAtMillis: number;
  aspectRatio: AspectRatioPreset;
  customAspectWidth: number;
  customAspectHeight: number;
  coverUri: string | null;
  layers: EditorLayer[];
  keyframeTracks: Record<string, KeyframeTrack>;
  canvasBackground: CanvasBackgroundSettings;
  exportConfig: ProjectExportConfig;
  sizeKb: number;
}

export function getProjectEndingPointUs(project: EditorProject): number {
  if (project.layers.length === 0) return 4_500_000;
  return Math.max(1_000_000, ...project.layers.map(layerEndTimeUs));
}

export function getProjectAspectRatio(project: EditorProject): number {
  if (project.aspectRatio === AspectRatioPreset.CUSTOM) {
    const w = Math.max(1, project.customAspectWidth);
    const h = Math.max(1, project.customAspectHeight);
    return Math.min(3, Math.max(0.3, w / h));
  }
  return Math.min(3, Math.max(0.3, ASPECT_RATIO_META[project.aspectRatio]?.ratio ?? 9 / 16));
}

export interface ExportHistoryEntry {
  id: string;
  projectName: string;
  resolution: string;
  fps: number;
  format: string;
  exportedAtMillis: number;
  sizeMb: number;
  backgroundMode: string;
}

export interface EditorSettings {
  objectDurationSec: number;
  themeMode: ThemeMode;
  timelineSpeedScale: number;
  timelineSensitivity: number;
  timelineTouchResponseMs: number;
}

export function defaultEditorSettings(): EditorSettings {
  return {
    objectDurationSec: 5.0,
    themeMode: ThemeMode.LIGHT,
    timelineSpeedScale: 1.0,
    timelineSensitivity: 1.0,
    timelineTouchResponseMs: 160
  };
}

export enum OptionPanelType {
  MEDIA = 'MEDIA',
  TRANSFORM = 'TRANSFORM',
  TEXT = 'TEXT',
  MASK = 'MASK',
  DRAWING = 'DRAWING',
  SHADOW = 'SHADOW',
  EFFECT = 'EFFECT',
  FILTER = 'FILTER',
  SPEED = 'SPEED',
  VOLUME = 'VOLUME',
  CANVAS_BACKGROUND = 'CANVAS_BACKGROUND',
  CURVE_GRAPH = 'CURVE_GRAPH'
}

export const OPTION_PANEL_TITLES: Record<OptionPanelType, string> = {
  [OptionPanelType.MEDIA]: 'Media',
  [OptionPanelType.TRANSFORM]: 'Transform',
  [OptionPanelType.TEXT]: 'Text',
  [OptionPanelType.MASK]: 'Mask',
  [OptionPanelType.DRAWING]: 'Drawing',
  [OptionPanelType.SHADOW]: 'Shadow',
  [OptionPanelType.EFFECT]: 'Effect',
  [OptionPanelType.FILTER]: 'Filter',
  [OptionPanelType.SPEED]: 'Speed',
  [OptionPanelType.VOLUME]: 'Volume',
  [OptionPanelType.CANVAS_BACKGROUND]: 'Background',
  [OptionPanelType.CURVE_GRAPH]: 'Graph'
};

export enum AppRoute {
  HOME = 'HOME',
  EDITOR = 'EDITOR',
  SETTINGS = 'SETTINGS'
}

export enum OverlayScreen {
  NONE = 'NONE',
  SPEED_GRAPH = 'SPEED_GRAPH',
  ERASER = 'ERASER'
}

export interface GraphEditorState {
  segment: SegmentInterpolationData | null;
  activeTab: KeyframeGraphTab;
  draftCurve: BezierCurveData;
  draftPreset: CurvePreset;
  draftLine: LineCurveData;
  draftBounce: BounceCurveData;
  draftStep: StepCurveData;
  draftPresetStyleHandles: Partial<Record<KeyframeGraphTab, BezierControlPoint>>;
  linePoints: GraphKeyframePoint[];
  bezierPoints: GraphKeyframePoint[];
  bouncePoints: GraphKeyframePoint[];
  stepPoints: GraphKeyframePoint[];
  linePlayheadX: number;
  bezierPlayheadX: number;
  bouncePlayheadX: number;
  stepPlayheadX: number;
  selectedPointId: string | null;
  segmentProgress: number | null;
}

export const DEFAULT_PRESET_HANDLES: Partial<Record<KeyframeGraphTab, BezierControlPoint>> = {
  [KeyframeGraphTab.EASE_IN]: { x: 0.5, y: 0.16 },
  [KeyframeGraphTab.EASE_OUT]: { x: 0.5, y: 0.84 },
  [KeyframeGraphTab.EASE_IN_OUT]: { x: 0.25, y: 0.07 },
  [KeyframeGraphTab.EASE_OUT_IN]: { x: 0.25, y: 0.43 },
  [KeyframeGraphTab.BACK_OUT]: { x: 0.49, y: 1.27 },
  [KeyframeGraphTab.BACK_IN_OUT]: { x: 0.73, y: 1.28 },
  [KeyframeGraphTab.ELASTIC_OUT]: { x: 0.24, y: 1.38 },
  [KeyframeGraphTab.ELASTIC_IN]: { x: 0.76, y: -0.38 },
  [KeyframeGraphTab.BOUNCE_IN]: { x: 0.74, y: 0.44 },
  [KeyframeGraphTab.CUBIC]: { x: 0.25, y: 0.0625 },
  [KeyframeGraphTab.CUBIC_IN]: { x: 0.5, y: 0.125 },
  [KeyframeGraphTab.CUBIC_OUT]: { x: 0.5, y: 0.875 },
  [KeyframeGraphTab.QUART]: { x: 0.25, y: 0.031 },
  [KeyframeGraphTab.QUART_IN]: { x: 0.5, y: 0.0625 },
  [KeyframeGraphTab.QUART_OUT]: { x: 0.5, y: 0.9375 },
  [KeyframeGraphTab.CIRC]: { x: 0.25, y: 0.067 },
  [KeyframeGraphTab.CIRC_IN]: { x: 0.5, y: 0.134 },
  [KeyframeGraphTab.CIRC_OUT]: { x: 0.5, y: 0.866 },
  [KeyframeGraphTab.BACK_IN]: { x: 0.51, y: -0.27 },
  [KeyframeGraphTab.STUTTER_1]: { x: 0.25, y: 0.59 },
  [KeyframeGraphTab.STUTTER_2]: { x: 0.25, y: 0.81 },
  [KeyframeGraphTab.STUTTER_3]: { x: 0.17, y: 0.57 },
  [KeyframeGraphTab.DAMP_1]: { x: 0.17, y: 1.32 },
  [KeyframeGraphTab.DAMP_2]: { x: 0.14, y: 1.34 },
  [KeyframeGraphTab.DAMP_3]: { x: 0.11, y: 1.35 },
  [KeyframeGraphTab.DAMP_4]: { x: 0.09, y: 1.36 },
  [KeyframeGraphTab.DAMP_5]: { x: 0.08, y: 1.37 },
  [KeyframeGraphTab.DAMP_6]: { x: 0.07, y: 1.38 }
};

export function argbToHex(argb: number): string {
  const rgb = (argb >>> 0) & 0xffffff;
  return `#${rgb.toString(16).padStart(6, '0')}`;
}

export function argbToRgba(argb: number, alphaOverride?: number): string {
  const u = argb >>> 0;
  const a = alphaOverride !== undefined ? alphaOverride : ((u >>> 24) & 0xff) / 255;
  const r = (u >>> 16) & 0xff;
  const g = (u >>> 8) & 0xff;
  const b = u & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function hexToArgb(hex: string, alpha = 0xff): number {
  const cleaned = hex.replace('#', '').trim();
  const num = parseInt(cleaned.length === 3
    ? cleaned.split('').map((c) => c + c).join('')
    : cleaned.slice(0, 6), 16);
  if (Number.isNaN(num)) return 0xff000000;
  return (((alpha & 0xff) << 24) | (num & 0xffffff)) >>> 0;
}

export function formatTimeUs(timeUs: number): string {
  const safeMs = Math.max(0, Math.floor(timeUs / 1000));
  const mins = Math.floor(safeMs / 60_000);
  const secs = Math.floor((safeMs % 60_000) / 1000);
  const ms = safeMs % 1000;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

export function formatShortTimeUs(timeUs: number): string {
  const safeSec = Math.max(0, Math.floor(timeUs / 1_000_000));
  const hrs = Math.floor(safeSec / 3600);
  const mins = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFileDate(millis: number): string {
  const d = new Date(millis);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function makeDateProjectName(millis = Date.now()): string {
  const d = new Date(millis);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
