// Samsung SmartThings API Integration
export interface SmartThingsDevice {
  deviceId: string;
  name: string;
  label: string;
  deviceTypeName: string;
  capabilities: SmartThingsCapability[];
  components: SmartThingsComponent[];
  status: 'ONLINE' | 'OFFLINE';
  roomId?: string;
}

export interface SmartThingsCapability {
  id: string;
  version: number;
}

export interface SmartThingsComponent {
  id: string;
  capabilities: SmartThingsCapability[];
}

export interface SmartThingsDeviceStatus {
  components: {
    [componentId: string]: {
      [capabilityId: string]: {
        [attributeName: string]: {
          value: any;
          unit?: string;
          timestamp: string;
        };
      };
    };
  };
}

export class SmartThingsService {
  private baseUrl = 'https://api.smartthings.com/v1';
  private accessToken: string | null = null;

  constructor() {
    // Load token from localStorage if available
    this.accessToken = localStorage.getItem('smartthings_token');
  }

  // OAuth2 Authentication
  async authenticate(): Promise<boolean> {
    try {
      // For development, we'll use Personal Access Token
      // In production, implement full OAuth2 flow
      const token = prompt('Enter your SmartThings Personal Access Token:');
      if (token) {
        this.accessToken = token;
        localStorage.setItem('smartthings_token', token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('SmartThings authentication failed:', error);
      return false;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.accessToken) {
      throw new Error('Not authenticated with SmartThings');
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`SmartThings API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Discover all devices
  async discoverDevices(): Promise<SmartThingsDevice[]> {
    try {
      const response = await this.makeRequest('/devices');
      return response.items || [];
    } catch (error) {
      console.error('Failed to discover SmartThings devices:', error);
      return [];
    }
  }

  // Get device status
  async getDeviceStatus(deviceId: string): Promise<SmartThingsDeviceStatus | null> {
    try {
      const response = await this.makeRequest(`/devices/${deviceId}/status`);
      return response;
    } catch (error) {
      console.error(`Failed to get device status for ${deviceId}:`, error);
      return null;
    }
  }

  // Send command to device
  async sendCommand(deviceId: string, commands: any[]): Promise<boolean> {
    try {
      await this.makeRequest(`/devices/${deviceId}/commands`, {
        method: 'POST',
        body: JSON.stringify({ commands }),
      });
      return true;
    } catch (error) {
      console.error(`Failed to send command to device ${deviceId}:`, error);
      return false;
    }
  }

  // Control light (most common SmartThings device)
  async controlLight(deviceId: string, params: {
    on?: boolean;
    brightness?: number; // 0-100
    color?: { hue: number; saturation: number }; // hue: 0-360, saturation: 0-100
    colorTemperature?: number; // 2700-6500K
  }): Promise<boolean> {
    const commands = [];

    if (params.on !== undefined) {
      commands.push({
        component: 'main',
        capability: 'switch',
        command: params.on ? 'on' : 'off',
      });
    }

    if (params.brightness !== undefined) {
      commands.push({
        component: 'main',
        capability: 'switchLevel',
        command: 'setLevel',
        arguments: [params.brightness],
      });
    }

    if (params.color) {
      commands.push({
        component: 'main',
        capability: 'colorControl',
        command: 'setColor',
        arguments: [params.color],
      });
    }

    if (params.colorTemperature) {
      commands.push({
        component: 'main',
        capability: 'colorTemperature',
        command: 'setColorTemperature',
        arguments: [params.colorTemperature],
      });
    }

    return this.sendCommand(deviceId, commands);
  }

  // Control switch/outlet
  async controlSwitch(deviceId: string, on: boolean): Promise<boolean> {
    return this.sendCommand(deviceId, [{
      component: 'main',
      capability: 'switch',
      command: on ? 'on' : 'off',
    }]);
  }

  // Control thermostat
  async controlThermostat(deviceId: string, params: {
    temperature?: number;
    mode?: 'heat' | 'cool' | 'auto' | 'off';
  }): Promise<boolean> {
    const commands = [];

    if (params.temperature !== undefined) {
      commands.push({
        component: 'main',
        capability: 'thermostatSetpoint',
        command: 'setThermostatSetpoint',
        arguments: [params.temperature],
      });
    }

    if (params.mode) {
      commands.push({
        component: 'main',
        capability: 'thermostatMode',
        command: 'setThermostatMode',
        arguments: [params.mode],
      });
    }

    return this.sendCommand(deviceId, commands);
  }

  // Map SmartThings capabilities to our sensory types
  mapToSensoryCapabilities(device: SmartThingsDevice): Array<{
    type: 'visual' | 'audio' | 'haptic' | 'environmental';
    parameters: string[];
    range: [number, number];
  }> {
    const capabilities = [];
    const deviceCaps = device.capabilities.map(cap => cap.id);

    // Visual capabilities (lights, displays)
    if (deviceCaps.includes('switch') && 
        (deviceCaps.includes('switchLevel') || deviceCaps.includes('colorControl'))) {
      capabilities.push({
        type: 'visual' as const,
        parameters: ['brightness', 'color', 'temperature'],
        range: [0, 100] as [number, number],
      });
    }

    // Audio capabilities (speakers, sound devices)
    if (deviceCaps.includes('audioVolume') || deviceCaps.includes('mediaPlayback')) {
      capabilities.push({
        type: 'audio' as const,
        parameters: ['volume', 'playback'],
        range: [0, 100] as [number, number],
      });
    }

    // Environmental capabilities (thermostats, fans, sensors)
    if (deviceCaps.includes('thermostatSetpoint') || 
        deviceCaps.includes('fanSpeed') || 
        deviceCaps.includes('temperatureMeasurement')) {
      capabilities.push({
        type: 'environmental' as const,
        parameters: ['temperature', 'humidity', 'airflow'],
        range: [0, 100] as [number, number],
      });
    }

    // Haptic capabilities (vibration, motors)
    if (deviceCaps.includes('button') || deviceCaps.includes('momentary')) {
      capabilities.push({
        type: 'haptic' as const,
        parameters: ['trigger', 'intensity'],
        range: [0, 100] as [number, number],
      });
    }

    return capabilities;
  }

  // Convert SmartThings device to our SmartDevice format
  convertToSmartDevice(stDevice: SmartThingsDevice): import('../types').SmartDevice {
    return {
      id: stDevice.deviceId,
      name: stDevice.label || stDevice.name,
      type: this.mapDeviceType(stDevice.deviceTypeName),
      connectionType: 'wifi', // SmartThings devices are typically WiFi/Zigbee
      status: stDevice.status === 'ONLINE' ? 'connected' : 'disconnected',
      capabilities: this.mapToSensoryCapabilities(stDevice),
      lastSeen: new Date(),
      batteryLevel: undefined, // Would need to check battery capability
    };
  }

  private mapDeviceType(deviceTypeName: string): import('../types').DeviceType {
    const typeName = deviceTypeName.toLowerCase();
    
    if (typeName.includes('light') || typeName.includes('bulb')) {
      return 'smart_bulb';
    }
    if (typeName.includes('speaker') || typeName.includes('audio')) {
      return 'speaker';
    }
    if (typeName.includes('thermostat')) {
      return 'heater'; // Using heater as closest match
    }
    if (typeName.includes('fan')) {
      return 'fan';
    }
    if (typeName.includes('sensor')) {
      return 'iot_sensor';
    }
    
    return 'iot_sensor'; // Default fallback
  }
}