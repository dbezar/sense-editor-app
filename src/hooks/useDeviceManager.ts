import { useState, useCallback } from 'react';
import { type SmartDevice, type DeviceStatus } from '../types';
import { useSmartThings } from './useSmartThings';
import { useTuya } from './useTuya';

interface UseDeviceManagerReturn {
  devices: SmartDevice[];
  isScanning: boolean;
  connectionErrors: Record<string, string>;
  isAuthenticated: boolean;
  isTuyaAuthenticated: boolean;
  authenticate: () => Promise<boolean>;
  setTuyaCredentials: (accessId: string, accessSecret: string) => void;
  scanBluetoothDevices: () => void;
  scanNetworkDevices: () => void;
  scanSmartThingsDevices: () => Promise<void>;
  scanTuyaDevices: () => Promise<void>;
  connectDevice: (deviceId: string) => void;
  disconnectDevice: (deviceId: string) => void;
  controlDevice: (deviceId: string, params: any) => Promise<boolean>;
}

export const useDeviceManager = (): UseDeviceManagerReturn => {
  const [mockDevices, setMockDevices] = useState<SmartDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [mockConnectionErrors, setMockConnectionErrors] = useState<Record<string, string>>({});

  // SmartThings integration
  const {
    devices: smartThingsDevices,
    isScanning: isSmartThingsScanning,
    isAuthenticated,
    connectionErrors: smartThingsErrors,
    authenticate,
    scanDevices: scanSmartThingsDevices,
    controlDevice: controlSmartThingsDevice,
  } = useSmartThings();

  // Tuya integration
  const {
    devices: tuyaDevices,
    isScanning: isTuyaScanning,
    isAuthenticated: isTuyaAuthenticated,
    connectionErrors: tuyaErrors,
    setCredentials: setTuyaCredentials,
    scanDevices: scanTuyaDevices,
    controlDevice: controlTuyaDevice,
  } = useTuya();

  // Combine all devices
  const devices = [...mockDevices, ...smartThingsDevices, ...tuyaDevices];
  const connectionErrors = { ...mockConnectionErrors, ...smartThingsErrors, ...tuyaErrors };
  const isScanningAny = isScanning || isSmartThingsScanning || isTuyaScanning;

  // Mock device data for demonstration
  const mockDeviceData: SmartDevice[] = [
    {
      id: 'philips-hue-1',
      name: 'Living Room Hue Bulb',
      type: 'smart_bulb',
      connectionType: 'wifi',
      status: 'connected',
      capabilities: [
        {
          type: 'visual',
          parameters: ['brightness', 'color', 'temperature'],
          range: [0, 100]
        }
      ],
      lastSeen: new Date(),
      batteryLevel: undefined
    },
    {
      id: 'haptic-vest-1',
      name: 'Haptic Feedback Vest',
      type: 'haptic_device',
      connectionType: 'bluetooth',
      status: 'connected',
      capabilities: [
        {
          type: 'haptic',
          parameters: ['intensity', 'pattern', 'zones'],
          range: [0, 100]
        }
      ],
      lastSeen: new Date(),
      batteryLevel: 78
    },
    {
      id: 'sonos-speaker-1',
      name: 'Sonos Living Room',
      type: 'speaker',
      connectionType: 'wifi',
      status: 'connected',
      capabilities: [
        {
          type: 'audio',
          parameters: ['volume', 'bass', 'treble'],
          range: [0, 100]
        }
      ],
      lastSeen: new Date(),
      batteryLevel: undefined
    },
    {
      id: 'smart-fan-1',
      name: 'Bedroom Smart Fan',
      type: 'fan',
      connectionType: 'wifi',
      status: 'disconnected',
      capabilities: [
        {
          type: 'environmental',
          parameters: ['speed', 'oscillation'],
          range: [0, 100]
        }
      ],
      lastSeen: new Date(),
      batteryLevel: undefined
    },
    {
      id: 'water-mister-1',
      name: 'Aromatherapy Mister',
      type: 'water_mister',
      connectionType: 'wifi',
      status: 'disconnected',
      capabilities: [
        {
          type: 'environmental',
          parameters: ['mist_intensity', 'scent_type'],
          range: [0, 100]
        }
      ],
      lastSeen: new Date(),
      batteryLevel: undefined
    }
  ];

  const scanBluetoothDevices = useCallback(() => {
    setIsScanning(true);
    setMockConnectionErrors({});
    
    // Simulate scanning delay
    setTimeout(() => {
      const bluetoothDevices = mockDeviceData.filter(device => device.connectionType === 'bluetooth');
      setMockDevices(prev => {
        const existingIds = prev.map(d => d.id);
        const newDevices = bluetoothDevices.filter(d => !existingIds.includes(d.id));
        return [...prev, ...newDevices];
      });
      setIsScanning(false);
    }, 2000);
  }, []);

  const scanNetworkDevices = useCallback(() => {
    setIsScanning(true);
    setMockConnectionErrors({});
    
    // Simulate scanning delay
    setTimeout(() => {
      const networkDevices = mockDeviceData.filter(device => device.connectionType === 'wifi');
      setMockDevices(prev => {
        const existingIds = prev.map(d => d.id);
        const newDevices = networkDevices.filter(d => !existingIds.includes(d.id));
        return [...prev, ...newDevices];
      });
      setIsScanning(false);
    }, 1500);
  }, []);

  const connectDevice = useCallback((deviceId: string) => {
    // Only handle mock devices here, SmartThings devices are always "connected" when discovered
    if (mockDeviceData.some(d => d.id === deviceId)) {
      setMockDevices(prev => prev.map(device => 
        device.id === deviceId 
          ? { ...device, status: 'connecting' as DeviceStatus }
          : device
      ));

      // Simulate connection process
      setTimeout(() => {
        const success = Math.random() > 0.2; // 80% success rate
        
        if (success) {
          setMockDevices(prev => prev.map(device => 
            device.id === deviceId 
              ? { ...device, status: 'connected' as DeviceStatus }
              : device
          ));
          setMockConnectionErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[deviceId];
            return newErrors;
          });
        } else {
          setMockDevices(prev => prev.map(device => 
            device.id === deviceId 
              ? { ...device, status: 'error' as DeviceStatus }
              : device
          ));
          setMockConnectionErrors(prev => ({
            ...prev,
            [deviceId]: 'Failed to connect. Please try again.'
          }));
        }
      }, 2000);
    }
  }, [mockDevices]);

  const disconnectDevice = useCallback((deviceId: string) => {
    // Only handle mock devices here
    if (mockDeviceData.some(d => d.id === deviceId)) {
      setMockDevices(prev => prev.map(device => 
        device.id === deviceId 
          ? { ...device, status: 'disconnected' as DeviceStatus }
          : device
      ));
      setMockConnectionErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[deviceId];
        return newErrors;
      });
    }
  }, [mockDevices]);

  const controlDevice = useCallback(async (deviceId: string, params: any): Promise<boolean> => {
    // Check if it's a SmartThings device first
    if (smartThingsDevices.some(d => d.id === deviceId)) {
      return await controlSmartThingsDevice(deviceId, params);
    }
    
    // Check if it's a Tuya device
    if (tuyaDevices.some(d => d.id === deviceId)) {
      return await controlTuyaDevice(deviceId, params);
    }
    
    // Handle mock devices (simulate success)
    if (mockDeviceData.some(d => d.id === deviceId)) {
      console.log(`Mock control for device ${deviceId}:`, params);
      
      // Simulate device response
      setTimeout(() => {
        setMockDevices(prev => prev.map(device => 
          device.id === deviceId 
            ? { ...device, status: 'connected' as DeviceStatus }
            : device
        ));
      }, 100);
      
      return true;
    }
    
    return false;
  }, [mockDeviceData, smartThingsDevices, tuyaDevices, controlSmartThingsDevice, controlTuyaDevice]);

  return {
    devices,
    isScanning: isScanningAny,
    connectionErrors,
    isAuthenticated,
    isTuyaAuthenticated,
    authenticate,
    setTuyaCredentials,
    scanBluetoothDevices,
    scanNetworkDevices,
    scanSmartThingsDevices,
    scanTuyaDevices,
    connectDevice,
    disconnectDevice,
    controlDevice,
  };
};