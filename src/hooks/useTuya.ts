import { useState, useCallback, useEffect } from 'react';
import { TuyaService, type TuyaDevice } from '../services/tuya';
import { type SmartDevice } from '../types';

interface UseTuyaReturn {
  devices: SmartDevice[];
  isScanning: boolean;
  isAuthenticated: boolean;
  connectionErrors: Record<string, string>;
  setCredentials: (accessId: string, accessSecret: string) => void;
  scanDevices: () => Promise<void>;
  controlDevice: (deviceId: string, params: any) => Promise<boolean>;
  getDeviceStatus: (deviceId: string) => Promise<any>;
}

export const useTuya = (): UseTuyaReturn => {
  const [devices, setDevices] = useState<SmartDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [connectionErrors, setConnectionErrors] = useState<Record<string, string>>({});
  const [tuyaService] = useState(() => new TuyaService());

  // Check authentication status on mount
  useEffect(() => {
    const accessId = localStorage.getItem('tuya_access_id');
    const accessSecret = localStorage.getItem('tuya_access_secret');
    const token = localStorage.getItem('tuya_access_token');
    const expiry = localStorage.getItem('tuya_token_expiry');
    
    const isTokenValid = token && expiry && Date.now() < parseInt(expiry);
    setIsAuthenticated(!!(accessId && accessSecret && isTokenValid));
  }, []);

  const setCredentials = useCallback((accessId: string, accessSecret: string): void => {
    tuyaService.setCredentials(accessId, accessSecret);
    setIsAuthenticated(true);
    setConnectionErrors({});
  }, [tuyaService]);

  const scanDevices = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) {
      setConnectionErrors({ scan: 'Please set Tuya credentials first' });
      return;
    }

    setIsScanning(true);
    setConnectionErrors({});

    try {
      // First authenticate if needed
      const authSuccess = await tuyaService.authenticate();
      if (!authSuccess) {
        throw new Error('Authentication failed. Please check your credentials.');
      }

      const tuyaDevices = await tuyaService.discoverDevices();
      const convertedDevices = tuyaDevices.map(device => 
        tuyaService.convertToSmartDevice(device)
      );
      
      setDevices(convertedDevices);
      setIsAuthenticated(true);
      console.log(`Found ${convertedDevices.length} Tuya devices:`, convertedDevices);
    } catch (error) {
      console.error('Failed to scan Tuya devices:', error);
      setConnectionErrors({ 
        scan: error instanceof Error ? error.message : 'Failed to scan devices' 
      });
      
      // If authentication failed, mark as not authenticated
      if (error instanceof Error && error.message.includes('Authentication')) {
        setIsAuthenticated(false);
      }
    } finally {
      setIsScanning(false);
    }
  }, [isAuthenticated, tuyaService]);

  const controlDevice = useCallback(async (deviceId: string, params: any): Promise<boolean> => {
    try {
      // Remove 'tuya-' prefix to get actual device ID
      const actualDeviceId = deviceId.replace('tuya-', '');
      
      const device = devices.find(d => d.id === deviceId);
      if (!device) {
        throw new Error('Device not found');
      }

      let success = false;

      // Handle different device types
      if (device.type === 'smart_bulb') {
        // Convert our parameters to Tuya format
        const tuyaParams: any = {};
        
        if (params.on !== undefined) {
          tuyaParams.on = params.on;
        }
        if (params.brightness !== undefined) {
          // Convert 0-100 to 0-1000 (Tuya scale)
          tuyaParams.brightness = Math.round((params.brightness / 100) * 1000);
        }
        if (params.rgbColor) {
          // Convert hex color to HSV
          const hsv = hexToHsv(params.rgbColor);
          tuyaParams.color = {
            h: hsv.h,
            s: Math.round(hsv.s * 1000),
            v: Math.round(hsv.v * 1000)
          };
        }
        if (params.colorTemperature) {
          // Convert Kelvin to Tuya scale (0-1000)
          const tempPercent = (params.colorTemperature - 2700) / (6500 - 2700);
          tuyaParams.temperature = Math.round(tempPercent * 1000);
        }
        
        success = await tuyaService.controlLight(actualDeviceId, tuyaParams);
      } else if (device.type === 'fan') {
        success = await tuyaService.controlFan(actualDeviceId, {
          on: params.on,
          speed: params.fanSpeed ? Math.round(params.fanSpeed / 25) + 1 : undefined, // Convert 0-100 to 1-4
          oscillation: params.fanOscillation
        });
      } else {
        // Generic switch control
        success = await tuyaService.controlSwitch(actualDeviceId, params.on || false);
      }

      if (success) {
        // Update device status in our local state
        setDevices(prev => prev.map(d => 
          d.id === deviceId 
            ? { ...d, status: 'connected' as const }
            : d
        ));
        
        // Clear any previous errors
        setConnectionErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[deviceId];
          return newErrors;
        });
      }

      return success;
    } catch (error) {
      console.error(`Failed to control Tuya device ${deviceId}:`, error);
      setConnectionErrors(prev => ({
        ...prev,
        [deviceId]: error instanceof Error ? error.message : 'Control failed'
      }));
      return false;
    }
  }, [devices, tuyaService]);

  const getDeviceStatus = useCallback(async (deviceId: string): Promise<any> => {
    try {
      const actualDeviceId = deviceId.replace('tuya-', '');
      return await tuyaService.getDeviceStatus(actualDeviceId);
    } catch (error) {
      console.error(`Failed to get Tuya device status for ${deviceId}:`, error);
      return null;
    }
  }, [tuyaService]);

  return {
    devices,
    isScanning,
    isAuthenticated,
    connectionErrors,
    setCredentials,
    scanDevices,
    controlDevice,
    getDeviceStatus,
  };
};

// Helper function to convert hex color to HSV
function hexToHsv(hex: string): { h: number; s: number; v: number } {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;
  
  let h = 0;
  let s = max === 0 ? 0 : diff / max;
  let v = max;
  
  if (diff !== 0) {
    switch (max) {
      case r:
        h = ((g - b) / diff) % 6;
        break;
      case g:
        h = (b - r) / diff + 2;
        break;
      case b:
        h = (r - g) / diff + 4;
        break;
    }
  }
  
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  
  return { h, s, v };
}