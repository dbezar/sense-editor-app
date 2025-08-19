import { useState, useEffect, useCallback } from 'react';
import { SmartDevice, DeviceStatus, ConnectionType } from '../types';

export const useDeviceManager = () => {
  const [devices, setDevices] = useState<SmartDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [connectionErrors, setConnectionErrors] = useState<Record<string, string>>({});

  // Bluetooth Device Discovery
  const scanBluetoothDevices = useCallback(async () => {
    if (!navigator.bluetooth) {
      throw new Error('Web Bluetooth API not supported');
    }

    setIsScanning(true);
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['generic_access', 'device_information']
      });

      if (device) {
        const newDevice: SmartDevice = {
          id: device.id || `bt-${Date.now()}`,
          name: device.name || 'Unknown Bluetooth Device',
          type: 'wearable', // Default, can be refined
          connectionType: 'bluetooth',
          status: 'disconnected',
          capabilities: [],
          lastSeen: new Date()
        };

        setDevices(prev => {
          const exists = prev.find(d => d.id === newDevice.id);
          if (exists) return prev;
          return [...prev, newDevice];
        });
      }
    } catch (error) {
      console.error('Bluetooth scan failed:', error);
      setConnectionErrors(prev => ({
        ...prev,
        bluetooth: error instanceof Error ? error.message : 'Unknown error'
      }));
    } finally {
      setIsScanning(false);
    }
  }, []);

  // WiFi/Network Device Discovery
  const scanNetworkDevices = useCallback(async () => {
    setIsScanning(true);
    try {
      // Simulate network device discovery
      // In a real implementation, this would use mDNS, UPnP, or specific IoT protocols
      const mockDevices: SmartDevice[] = [
        {
          id: 'philips-hue-1',
          name: 'Living Room Light',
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
          lastSeen: new Date()
        },
        {
          id: 'sonos-speaker-1',
          name: 'Kitchen Speaker',
          type: 'speaker',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'audio',
              parameters: ['volume', 'frequency', 'spatial'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'haptic-vest-1',
          name: 'Sensory Haptic Vest',
          type: 'haptic_device',
          connectionType: 'bluetooth',
          status: 'connected',
          capabilities: [
            {
              type: 'haptic',
              parameters: ['intensity', 'pattern', 'frequency', 'zones'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date(),
          batteryLevel: 85
        },
        {
          id: 'vibration-motor-1',
          name: 'Tactile Feedback Motor',
          type: 'vibration_motor',
          connectionType: 'usb',
          status: 'connected',
          capabilities: [
            {
              type: 'haptic',
              parameters: ['intensity', 'frequency', 'duration'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'smart-fan-1',
          name: 'Bedroom Smart Fan',
          type: 'fan',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'environmental',
              parameters: ['speed', 'direction', 'oscillation'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'water-mister-1',
          name: 'Ultrasonic Water Mister',
          type: 'water_mister',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'environmental',
              parameters: ['mist_intensity', 'duration', 'temperature'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'smart-heater-1',
          name: 'Climate Control Heater',
          type: 'heater',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'environmental',
              parameters: ['temperature', 'fan_speed', 'timer'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'aroma-diffuser-1',
          name: 'Essential Oil Diffuser',
          type: 'diffuser',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'olfactory',
              parameters: ['intensity', 'scent_type', 'duration', 'mist_level'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'sonos-speaker-2',
          name: 'Living Room Speaker',
          type: 'speaker',
          connectionType: 'wifi',
          status: 'connected',
          capabilities: [
            {
              type: 'audio',
              parameters: ['volume', 'bass', 'treble', 'spatial_audio'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date()
        },
        {
          id: 'bluetooth-speaker-1',
          name: 'Portable Bluetooth Speaker',
          type: 'speaker',
          connectionType: 'bluetooth',
          status: 'connected',
          capabilities: [
            {
              type: 'audio',
              parameters: ['volume', 'equalizer', 'stereo_mode'],
              range: [0, 100]
            }
          ],
          lastSeen: new Date(),
          batteryLevel: 78
        }
      ];

      setDevices(prev => {
        const newDevices = mockDevices.filter(
          newDevice => !prev.find(existing => existing.id === newDevice.id)
        );
        return [...prev, ...newDevices];
      });
    } catch (error) {
      console.error('Network scan failed:', error);
      setConnectionErrors(prev => ({
        ...prev,
        network: error instanceof Error ? error.message : 'Unknown error'
      }));
    } finally {
      setIsScanning(false);
    }
  }, []);

  // Connect to Device
  const connectDevice = useCallback(async (deviceId: string) => {
    setDevices(prev => prev.map(device => 
      device.id === deviceId 
        ? { ...device, status: 'connecting' as DeviceStatus }
        : device
    ));

    try {
      // Simulate connection process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setDevices(prev => prev.map(device => 
        device.id === deviceId 
          ? { ...device, status: 'connected' as DeviceStatus, lastSeen: new Date() }
          : device
      ));

      // Clear any previous errors
      setConnectionErrors(prev => {
        const { [deviceId]: removed, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      setDevices(prev => prev.map(device => 
        device.id === deviceId 
          ? { ...device, status: 'error' as DeviceStatus }
          : device
      ));
      
      setConnectionErrors(prev => ({
        ...prev,
        [deviceId]: error instanceof Error ? error.message : 'Connection failed'
      }));
    }
  }, []);

  // Disconnect Device
  const disconnectDevice = useCallback(async (deviceId: string) => {
    setDevices(prev => prev.map(device => 
      device.id === deviceId 
        ? { ...device, status: 'disconnected' as DeviceStatus }
        : device
    ));
  }, []);

  // Send Command to Device
  const sendDeviceCommand = useCallback(async (
    deviceId: string, 
    command: string, 
    parameters: Record<string, any>
  ) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device || device.status !== 'connected') {
      throw new Error('Device not connected');
    }

    // Simulate command execution
    console.log(`Sending command to ${device.name}:`, { command, parameters });
    
    // In a real implementation, this would use the appropriate protocol
    // (Bluetooth GATT, HTTP REST API, WebSocket, etc.)
    return { success: true, timestamp: new Date() };
  }, [devices]);

  return {
    devices,
    isScanning,
    connectionErrors,
    scanBluetoothDevices,
    scanNetworkDevices,
    connectDevice,
    disconnectDevice,
    sendDeviceCommand
  };
};
