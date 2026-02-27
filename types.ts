
export enum AssetType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  WORLD = 'WORLD'
}

export enum EfficiencyProfile {
  BACTERIA = 'BACTERIA', 
  OPTIMIZED = 'OPTIMIZED', 
  SUPERNOVA = 'SUPERNOVA'
}

export enum ProductionPhase {
  PLANNING = 'PLANNING',
  DECISION = 'DECISION', 
  SYNTHESIS = 'SYNTHESIS',
  MASTERING = 'MASTERING'
}

export interface HarmSetting {
  category: 'HARM_CATEGORY_HARASSMENT' | 'HARM_CATEGORY_HATE_SPEECH' | 'HARM_CATEGORY_SEXUALLY_EXPLICIT' | 'HARM_CATEGORY_DANGEROUS_CONTENT';
  threshold: 'BLOCK_NONE' | 'BLOCK_ONLY_HIGH' | 'BLOCK_MEDIUM_AND_ABOVE' | 'BLOCK_LOW_AND_ABOVE';
}

export interface ModelParameters {
  temperature: number;
  thinkingBudget: number;
  tokenSaverMode: boolean;
  topK: number;
  topP: number;
  seed: number;
  maxOutputTokens: number;
  presencePenalty: number;
  frequencyPenalty: number;
  systemInstruction: string;
  enableSearch: boolean;
  enableMaps: boolean;
  safetySettings: HarmSetting[];
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
}

export interface EngineState {
  thermalLoad: number; 
  efficiencyProfile: EfficiencyProfile;
  isGenerating: boolean;
  godMode: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'INFO' | 'WARN' | 'ERROR' | 'SYSTEM' | 'CRITICAL';
}

export interface StudioState {
  phase: ProductionPhase;
  assets: AssetMetadata[];
  selectedAssetIds: string[];
  engine: EngineState;
  modelParams: ModelParameters;
  logs: LogEntry[];
}

export interface AssetMetadata {
  id: string;
  type: AssetType;
  uri: string;
  prompt?: string;
  created: number;
  groundingUrls?: string[];
  thinking?: string;
}
