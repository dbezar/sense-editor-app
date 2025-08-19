// Core Types for Sense Editor
export interface SensoryExperience {
  id: string;
  name: string;
  description: string;
  modules: SensoryModule[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface SensoryModule {
  id: string;
  type: SensoryType;
  name: string;
  parameters: SensoryParameters;
  deviceBindings: DeviceBinding[];
  isEnabled: boolean;
}

export type SensoryType =
  | 'visual'
  | 'audio'
  | 'haptic'
  | 'thermal'
  | 'olfactory'
  | 'environmental';

export interface SensoryParameters {
  intensity: number; // 0-100
  duration: number; // milliseconds
  pattern: PatternType;
  customSettings: Record<string, any>;
}

export type PatternType =
  | 'constant'
  | 'pulse'
  | 'wave'
  | 'random'
  | 'rumble'
  | 'vibrate'
  | 'custom';

// Smart Device Integration Types
export interface SmartDevice {
  id: string;
  name: string;
  type: DeviceType;
  connectionType: ConnectionType;
  status: DeviceStatus;
  capabilities: DeviceCapability[];
  lastSeen: Date;
  batteryLevel?: number;
}

export type DeviceType =
  | 'smart_bulb'
  | 'haptic_device'
  | 'speaker'
  | 'fan'
  | 'heater'
  | 'water_mister'
  | 'humidifier'
  | 'air_purifier'
  | 'vibration_motor'
  | 'tactile_transducer'
  | 'diffuser'
  | 'wearable'
  | 'iot_sensor';

export type ConnectionType =
  | 'bluetooth'
  | 'wifi'
  | 'zigbee'
  | 'matter'
  | 'usb'
  | 'serial';

export type DeviceStatus =
  | 'connected'
  | 'disconnected'
  | 'connecting'
  | 'error'
  | 'sleeping';

export interface DeviceCapability {
  type: SensoryType;
  parameters: string[];
  range: [number, number];
}

export interface DeviceBinding {
  deviceId: string;
  parameterMap: Record<string, string>;
  transformFunction?: string;
}

// Real-time Control Types
export interface RealTimeSession {
  id: string;
  experienceId: string;
  startTime: Date;
  isLive: boolean;
  connectedDevices: string[];
  metrics: SessionMetrics;
}

export interface SessionMetrics {
  latency: number;
  deviceResponseTimes: Record<string, number>;
  errorCount: number;
  successRate: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface TimelineEvent {
  id: string;
  moduleId: string;
  startTime: number; // milliseconds
  duration: number; // milliseconds
}