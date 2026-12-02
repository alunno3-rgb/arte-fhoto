export type RoomFunctionId = string;

export type ModernStyleId =
  | 'minimalismo-organico'
  | 'moderno-milanese'
  | 'brutalismo-caldo'
  | 'nordico-chiaro';

export type RenderMode = 'fotografica' | 'acquerello' | 'schizzo' | 'materica';

export type ColorBlendMode = 'multiply' | 'soft-light' | 'color' | 'overlay';

export type ColorTargetZone = 'full' | 'focal-wall' | 'lower-band' | 'upper-band';

export type PerspectiveMode = 'one-point' | 'two-point' | 'golden' | 'functional';

export type ElementCategory = 'illuminazione' | 'parete' | 'arredo' | 'immagine';

export type InspectorTab = 'luce' | 'colore' | 'elementi' | 'prospettiva';

export interface FunctionalZone {
  id: string;
  label: string;
  note: string;
  x: number; // %
  y: number; // %
  width: number; // %
  height: number; // %
}

export interface ZoneBounds {
  left: number; // %
  right: number; // %
  top: number; // %
  bottom: number; // %
}

export interface RoomPreset {
  id: RoomFunctionId;
  name: string;
  functionTitle: string;
  description: string;
  imageUrl: string;
  isCustom?: boolean;
  recommendedKelvin: number;
  defaultVanishingPoint: { x: number; y: number };
  focalWallBounds: ZoneBounds;
  functionalZones: FunctionalZone[];
  architecturalGuidance: string;
}

export interface LightingSettings {
  brightness: number; // 40 - 160 (%)
  contrast: number; // 60 - 150 (%)
  kelvin: number; // 2200 - 6500 (K)
  vignette: number; // 0 - 80 (%)
  ambientFill: number; // 0 - 60 (%)
}

export type LightSourceType = 'diffusa' | 'faretto' | 'finestra' | 'lineare';

export interface LightSource {
  id: string;
  label: string;
  type?: LightSourceType;
  x: number; // % 0-100
  y: number; // % 0-100
  radius: number; // % 10-80
  intensity: number; // 0-150
  kelvin: number; // 2200-6500
  angle?: number; // 0-360 deg (0 = right, 90 = down, 180 = left, 270 = up)
  spread?: number; // 20-100 (%) beam width / cone openness
  enabled: boolean;
}

export interface ColorSettings {
  wallColor: string;
  wallOpacity: number; // 0 - 85 (%)
  blendMode: ColorBlendMode;
  targetZone: ColorTargetZone;
  zoneBounds: ZoneBounds;
  saturation: number; // 20 - 160 (%)
  shadowTint: string;
  shadowOpacity: number; // 0 - 45 (%)
}

export interface PerspectiveSettings {
  enabled: boolean;
  mode: PerspectiveMode;
  vpX: number; // % 0-100
  vpY: number; // % 0-100
  vp2X: number; // % 0-100 (for two-point)
  horizonY: number; // % 0-100
  gridOpacity: number; // 15 - 90 (%)
  showFunctionalZones: boolean;
}

export interface CatalogElementDef {
  id: string;
  name: string;
  category: ElementCategory;
  functionNote: string;
  defaultWidth: number; // px in 1000-unit virtual space or % width
  defaultHeight: number;
  aspectRatio: number;
  defaultColor: string;
  defaultSecondaryColor: string;
  supportsLight?: boolean;
  defaultRotateX?: number;
  defaultRotateY?: number;
}

export interface PlacedElement {
  id: string;
  catalogId: string;
  name: string;
  category: ElementCategory;
  x: number; // % center
  y: number; // % center
  scale: number; // 0.3 - 2.4
  rotation: number; // -180 to 180 deg
  rotateX: number; // -65 to 65 deg (perspective tilt)
  rotateY: number; // -65 to 65 deg (perspective turn)
  color: string;
  secondaryColor: string;
  opacity: number; // 15 - 100 (%)
  shadow: number; // 0 - 100 (%)
  lightOn: boolean;
  supportsLight?: boolean;
  customImageUrl?: string;
  customAspectRatio?: number;
  imageBlendMode?: 'normal' | 'multiply' | 'screen';
}

export interface ModernStylePreset {
  id: ModernStyleId;
  name: string;
  summary: string;
  lighting: Partial<LightingSettings>;
  color: Partial<ColorSettings>;
  renderMode: RenderMode;
  palette: { name: string; hex: string }[];
}

export interface DesignSnapshot {
  id: string;
  name: string;
  roomId: RoomFunctionId;
  styleId: ModernStyleId;
  renderMode: RenderMode;
  createdAt: string;
  lighting: LightingSettings;
  color: ColorSettings;
  perspective: PerspectiveSettings;
  lightSources: LightSource[];
  elements: PlacedElement[];
}
