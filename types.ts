
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  WHITEBOARD = 'WHITEBOARD',
  SETTINGS = 'SETTINGS',
  VIDEO = 'VIDEO',
}

export enum WhiteboardTool {
  PEN = 'PEN',
  ERASER = 'ERASER',
  RECTANGLE = 'RECTANGLE',
  CIRCLE = 'CIRCLE',
  TEXT = 'TEXT',
}

export interface Point {
  x: number;
  y: number;
}

export interface DrawingElement {
  id: string;
  type: WhiteboardTool;
  points: Point[];
  color: string;
  width: number;
  text?: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isSpeaking?: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  accessToken?: string;
  role: 'admin' | 'user';
}

export interface AppConfig {
    kioskPin: string;
    adminPin: string;
}
