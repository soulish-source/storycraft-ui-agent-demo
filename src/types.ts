export type StatKind = 'bar' | 'meter' | 'counter' | 'badge';

export interface StoryStat {
  id: string;
  label: string;
  value: number | string;
  max?: number;
  unit?: string;
  kind: StatKind;
  tone?: 'primary' | 'danger' | 'success' | 'warning' | 'neutral';
  description?: string;
}

export interface StoryCharacter {
  name: string;
  role: string;
  mood: string;
  affinity?: number;
  monogram: string;
  quote: string;
}

export interface StoryMessage {
  id: string;
  speaker: string;
  isProtagonist?: boolean;
  isNarrator?: boolean;
  emotion?: string;
  timestamp?: string;
  content: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  tag?: string;
  statEffects?: Record<string, number>;
  nextNarration: string;
  nextSpeakerReply: string;
}

export interface StoryItem {
  id: string;
  name: string;
  rarity?: string;
  note: string;
}

export interface StorySpec {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  worldview: string;
  mechanics: string[];
  location: string;
  timeLabel: string;
  ambientTags: string[];
  character: StoryCharacter;
  stats: StoryStat[];
  messages: StoryMessage[];
  choices: StoryChoice[];
  inventory: StoryItem[];
}

export type ThemeArchetype =
  | 'cyber-noir'
  | 'gilded-gothic'
  | 'song-celadon'
  | 'orbital-telemetry';

export type SectionKey =
  | 'sceneHeader'
  | 'statusBar'
  | 'characterBanner'
  | 'dialogueStream'
  | 'choiceDeck'
  | 'quickInventory';

export interface ThemeTokens {
  archetype: ThemeArchetype;
  name: string;
  tagline: string;
  rationale: string;
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  borderSubtle: string;
  borderAccent: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentSoft: string;
  danger: string;
  success: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  radius: string;
  surfaceTexture: 'grid' | 'parchment' | 'celadon' | 'telemetry';
}

export interface LayoutConfig {
  statusPosition: 'top' | 'right-rail' | 'compact-strip';
  choiceLayout: 'stack' | 'two-col';
  density: 'balanced' | 'spacious';
}

export interface SectionStyles {
  sceneHeader: {
    titleScale: 'normal' | 'large';
    metallicStroke: boolean;
    showAmbientTicker: boolean;
    visible: boolean;
  };
  statusBar: {
    pulseAlert: boolean;
    showDescriptions: boolean;
    compactValues: boolean;
    visible: boolean;
  };
  characterBanner: {
    avatarShape: 'circle' | 'diamond' | 'hex';
    showQuote: boolean;
    visible: boolean;
  };
  dialogueStream: {
    bubbleStyle: 'solid' | 'glass' | 'bordered';
    fontSizePx: number;
    lineHeight: number;
    showTimestamps: boolean;
    visible: boolean;
  };
  choiceDeck: {
    showHints: boolean;
    numberedBadges: boolean;
    visible: boolean;
  };
  quickInventory: {
    visible: boolean;
    compactMode: boolean;
  };
}

export interface UIBlueprint {
  theme: ThemeTokens;
  layout: LayoutConfig;
  sections: SectionStyles;
}

export interface SectionFingerprints {
  sceneHeader: string;
  statusBar: string;
  characterBanner: string;
  dialogueStream: string;
  choiceDeck: string;
  quickInventory: string;
  theme: string;
  layout: string;
}

export interface PatchRecord {
  id: string;
  stepNo: number;
  timestamp: string;
  instruction: string;
  engine: 'deterministic-ast' | 'llm-structured-patch';
  targetScope: SectionKey | 'layout' | 'theme';
  summary: string;
  patchPayload: Record<string, unknown>;
  changedScopes: string[];
  unchangedCount: number;
  totalScopes: number;
  blueprintBefore: UIBlueprint;
  blueprintAfter: UIBlueprint;
  reverted?: boolean;
}

export interface ThemeDirection {
  id: string;
  title: string;
  archetype: ThemeArchetype;
  fitScore: number;
  designNotes: string;
  palettePreview: string[];
  blueprint: UIBlueprint;
}

export interface LLMConfig {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
}
