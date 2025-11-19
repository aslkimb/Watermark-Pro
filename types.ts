
export enum WatermarkType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  FRAME = 'FRAME',
}

export enum PositionAnchor {
  TOP_LEFT = 'TOP_LEFT',
  TOP_CENTER = 'TOP_CENTER',
  TOP_RIGHT = 'TOP_RIGHT',
  CENTER_LEFT = 'CENTER_LEFT',
  CENTER = 'CENTER',
  CENTER_RIGHT = 'CENTER_RIGHT',
  BOTTOM_LEFT = 'BOTTOM_LEFT',
  BOTTOM_CENTER = 'BOTTOM_CENTER',
  BOTTOM_RIGHT = 'BOTTOM_RIGHT',
  TILED = 'TILED',
}

export interface WatermarkSettings {
  type: WatermarkType;
  
  // Text Settings
  text: string;
  fontFamily: string;
  fontSize: number;
  textScale: number;
  fontWeight: string;
  textColor: string;
  textOutlineColor: string;
  textOutlineWidth: number;
  
  // Image Settings
  imageUrl: string | null;
  imageScale: number;

  // Frame Settings
  frameColor: string;
  frameThickness: number;
  framePadding: number;
  frameCornerRadius: number;
  frameStyle: 'solid' | 'dashed' | 'dotted';
  frameDashWidth: number;
  frameDashGap: number;
  
  // Double Frame (Inner Stroke)
  frameInnerStroke: boolean;
  frameInnerStrokeWidth: number;
  frameInnerStrokeColor: string;
  frameInnerStrokeGap: number;
  
  // Common Settings
  opacity: number;
  rotate: number;
  anchor: PositionAnchor;
  offsetX: number;
  offsetY: number;
  marginX: number;
  marginY: number;
  
  // Tiling
  tileGapX: number;
  tileGapY: number;
}

export interface WatermarkLayer extends WatermarkSettings {
  id: string;
  name: string;
  isVisible: boolean;
}

export interface Preset {
  id: string;
  name: string;
  layers: WatermarkLayer[];
  createdAt: number;
}

export interface ProcessedFile {
  id: string;
  file: File;
  previewUrl: string;
  type: 'image' | 'video';
  status: 'pending' | 'processing' | 'done' | 'error';
  resultUrl?: string;
}

export const DEFAULT_SETTINGS: WatermarkSettings = {
  type: WatermarkType.TEXT,
  text: 'Watermark Master',
  fontFamily: 'Roboto',
  fontSize: 48,
  textScale: 1.0,
  fontWeight: 'bold',
  textColor: '#ffffff',
  textOutlineColor: '#000000',
  textOutlineWidth: 0,
  
  imageUrl: null,
  imageScale: 0.5,

  frameColor: '#ffffff',
  frameThickness: 20,
  framePadding: 0,
  frameCornerRadius: 0,
  frameStyle: 'solid',
  frameDashWidth: 40,
  frameDashGap: 20,
  
  frameInnerStroke: false,
  frameInnerStrokeWidth: 5,
  frameInnerStrokeColor: '#F2CB05',
  frameInnerStrokeGap: 10,
  
  opacity: 0.8,
  rotate: 0,
  anchor: PositionAnchor.CENTER,
  offsetX: 0,
  offsetY: 0,
  marginX: 20,
  marginY: 20,
  tileGapX: 100,
  tileGapY: 100,
};

export const createLayer = (type: WatermarkType, count: number): WatermarkLayer => ({
  ...DEFAULT_SETTINGS,
  type,
  id: crypto.randomUUID(),
  name: `${type.charAt(0) + type.slice(1).toLowerCase()} ${count}`,
  isVisible: true,
  // Set reasonable defaults based on type
  text: type === WatermarkType.TEXT ? 'New Text' : '',
  framePadding: type === WatermarkType.FRAME ? 20 : 0,
});
