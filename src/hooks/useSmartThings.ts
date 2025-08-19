import { useState, useCallback, useEffect } from 'react';
import { SmartThingsService, type SmartThingsDevice } from '../services/smartthings';
import { type SmartDevice } from '../types';

interface UseSmartThingsReturn {
  devices: SmartDevice[];
  isScanning: boolean;
  isAuthenticated: boolean;
  connectionErrors: Record<string, string>;
  authenticate: () => Promise<boolean>;
  scanDevices: () => Promise<void>;
  controlDevice: (deviceId: string, params: any) => Promise<boolean>;
  getDeviceStatus: (deviceId: string) => Promise<any>;
}

export const useSmartThings = (): UseSmartThingsReturn => {
  const [devices, setDevices] = useState<SmartDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [connectionErrors, setConnectionErrors] = useState<Record<string, string>>({});
  const [smartThingsService] = useState(() => new SmartThingsService());

  // Check authentication status on mount
  useEffect(() => {
    const token = localStorage.getItem('smartthings_token');
    setIsAuthenticated(!!token);
  }, []);

  const authenticate = useCallback(async (): Promise<boolean> => {
    try {
      const success = await smartThingsService.authenticate();
      setIsAuthenticated(success);
      if (success) {
        setConnectionErrors({});
        // Automatically scan for devices after authentication
        await scanDevices();
      }
      return success;
    } catch (error) {
      console.error('SmartThings authentication failed:', error);
      setConnectionErrors({ auth: 'Authentication failed. Please check your token.' });
      return false;
    }
  }, [smartThingsService]);

  const scanDevices = useCallback(async (): Promise<void> => {
    if (!isAuthenticated) {
      setConnectionErrors({ scan: 'Please authenticate first' });
      return;
    }

    setIsScanning(true);
    setConnectionErrors({});

    try {
      const stDevices = await smartThingsService.discoverDevices();
      const convertedDevices = stDevices.map(device => 
        smartThingsService.convertToSmartDevice(device)
      );
      
      setDevices(convertedDevices);
      console.log(`Found ${convertedDevices.length} SmartThings devices:`, convertedDevices);
    } catch (error) {
      console.error('Failed to scan SmartThings devices:', error);
      setConnectionErrors({ 
        scan: error instanceof Error ? error.message : 'Failed to scan devices' 
      });
    } finally {
      setIsScanning(false);
    }
  }, [isAuthenticated, smartThingsService]);

  const controlDevice = useCallback(async (deviceId: string, params: any): Promise<boolean> => {
    try {
      // Determine device type and send appropriate command
      const device = devices.find(d => d.id === deviceId);
      if (!device) {
        throw new Error('Device not found');
      }

      let success = false;

      // Handle different device types
      if (device.type === 'smart_bulb') {
        success = await smartThingsService.controlLight(deviceId, params);
      } else if (device.type === 'heater') {
        success = await smartThingsService.controlThermostat(deviceId, params);
      } else {
        // Generic switch control
        success = await smartThingsService.controlSwitch(deviceId, params.on || false);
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
      console.error(`Failed to control device ${deviceId}:`, error);
      setConnectionErrors(prev => ({
        ...prev,
        [deviceId]: error instanceof Error ? error.message : 'Control failed'
      }));
      return false;
    }
  }, [devices, smartThingsService]);

  const getDeviceStatus = useCallback(async (deviceId: string): Promise<any> => {
    try {
      return await smartThingsService.getDeviceStatus(deviceId);
    } catch (error) {
      console.error(`Failed to get device status for ${deviceId}:`, error);
      return null;
    }
  }, [smartThingsService]);

  return {
    devices,
    isScanning,
    isAuthenticated,
    connectionErrors,
    authenticate,
    scanDevices,
    controlDevice,
    getDeviceStatus,
  };
};