export enum SystemState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  ANALYZING = 'ANALYZING',
  DESIGN = 'DESIGN',
  PRINTING = 'PRINTING',
  COMPLETE = 'COMPLETE'
}

export type Language = 'en' | 'zh';

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

export interface DiagnosticData {
  integrity: number;
  energy: number;
  cpu: number;
  status: string;
}

export interface GestureControl {
  isActive: boolean;
  mode: 'IDLE' | 'ROTATE' | 'ZOOM';
  rotation: { x: number; y: number };
  scale: number;
}