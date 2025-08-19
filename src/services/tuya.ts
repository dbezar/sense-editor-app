// Tuya Cloud API Integration
export interface TuyaDevice {
  id: string;
  name: string;
  local_key: string;
  category: string;
  product_id: string;
  product_name: string;
  sub: boolean;
  uuid: string;
  online: boolean;
  status: TuyaDeviceStatus[];
  functions: TuyaDeviceFunction[];
}

export interface TuyaDeviceStatus {
  code: string;
  value: any;
}

export interface TuyaDeviceFunction {
  code: string;
  type: string;
  values: string;
}

export interface TuyaTokenResponse {
  success: boolean;
  result: {
    access_token: string;
    expire_time: number;
    refresh_token: string;
    uid: string;
  };
  t: number;
  tid: string;
}

export interface TuyaDeviceResponse {
  success: boolean;
  result: TuyaDevice[];
  t: number;
  tid: string;
}

export interface TuyaCommandResponse {
  success: boolean;
  result: boolean;
  t: number;
  tid: string;
}

export class TuyaService {
  private baseUrl = 'https://openapi.tuyaus.com';
  private accessId: string | null = null;
  private accessSecret: string | null = null;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    // Load credentials from localStorage if available
    this.accessId = localStorage.getItem('tuya_access_id');
    this.accessSecret = localStorage.getItem('tuya_access_secret');
    this.accessToken = localStorage.getItem('tuya_access_token');
    const expiry = localStorage.getItem('tuya_token_expiry');
    this.tokenExpiry = expiry ? parseInt(expiry) : 0;
  }

  // Set API credentials
  setCredentials(accessId: string, accessSecret: string): void {
    this.accessId = accessId;
    this.accessSecret = accessSecret;
    localStorage.setItem('tuya_access_id', accessId);
    localStorage.setItem('tuya_access_secret', accessSecret);
  }

  // Generate signature for Tuya API requests
  private generateSignature(
    method: string,
    url: string,
    headers: Record<string, string>,
    body: string = ''
  ): string {
    if (!this.accessId || !this.accessSecret) {
      throw new Error('Tuya credentials not set');
    }

    const timestamp = Date.now().toString();
    const nonce = Math.random().toString(36).substring(2, 15);
    
    // Create string to sign
    const contentHash = this.sha256(body);
    const stringToSign = [
      method,
      contentHash,
      '',
      url
    ].join('\n');

    // Create signature
    const signStr = this.accessId + this.accessToken + timestamp + nonce + stringToSign;
    const signature = this.hmacSha256(signStr, this.accessSecret).toUpperCase();

    return signature;
  }

  // Simple SHA256 implementation (for demo purposes)
  private sha256(str: string): string {
    // In a real implementation, you'd use a proper crypto library
    // For now, we'll use a simple hash
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  // Simple HMAC-SHA256 implementation (for demo purposes)
  private hmacSha256(message: string, secret: string): string {
    // In a real implementation, you'd use a proper crypto library
    // For now, we'll use a simple hash combination
    const combined = secret + message;
    return this.sha256(combined);
  }

  // Authenticate with Tuya Cloud
  async authenticate(): Promise<boolean> {
    if (!this.accessId || !this.accessSecret) {
      throw new Error('Access ID and Secret must be set before authentication');
    }

    try {
      const timestamp = Date.now().toString();
      const nonce = Math.random().toString(36).substring(2, 15);
      
      // For token request, we don't have a token yet, so we use empty string
      const tempToken = '';
      const method = 'GET';
      const url = '/v1.0/token?grant_type=1';
      
      const contentHash = this.sha256('');
      const stringToSign = [method, contentHash, '', url].join('\n');
      const signStr = this.accessId + tempToken + timestamp + nonce + stringToSign;
      const signature = this.hmacSha256(signStr, this.accessSecret).toUpperCase();

      const headers = {
        'client_id': this.accessId,
        'sign': signature,
        'sign_method': 'HMAC-SHA256',
        't': timestamp,
        'nonce': nonce,
        'Content-Type': 'application/json'
      };

      const response = await fetch(`${this.baseUrl}${url}`, {
        method: 'GET',
        headers
      });

      const data: TuyaTokenResponse = await response.json();

      if (data.success && data.result) {
        this.accessToken = data.result.access_token;
        this.tokenExpiry = Date.now() + (data.result.expire_time * 1000);
        
        localStorage.setItem('tuya_access_token', this.accessToken);
        localStorage.setItem('tuya_token_expiry', this.tokenExpiry.toString());
        
        return true;
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error) {
      console.error('Tuya authentication failed:', error);
      return false;
    }
  }

  // Check if token is valid
  private isTokenValid(): boolean {
    return this.accessToken !== null && Date.now() < this.tokenExpiry;
  }

  // Make authenticated request to Tuya API
  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.isTokenValid()) {
      const authSuccess = await this.authenticate();
      if (!authSuccess) {
        throw new Error('Failed to authenticate with Tuya');
      }
    }

    if (!this.accessId || !this.accessSecret || !this.accessToken) {
      throw new Error('Tuya credentials not properly set');
    }

    const timestamp = Date.now().toString();
    const nonce = Math.random().toString(36).substring(2, 15);
    const method = options.method || 'GET';
    const body = options.body as string || '';
    
    const contentHash = this.sha256(body);
    const stringToSign = [method, contentHash, '', endpoint].join('\n');
    const signStr = this.accessId + this.accessToken + timestamp + nonce + stringToSign;
    const signature = this.hmacSha256(signStr, this.accessSecret).toUpperCase();

    const headers = {
      'client_id': this.accessId,
      'access_token': this.accessToken,
      'sign': signature,
      'sign_method': 'HMAC-SHA256',
      't': timestamp,
      'nonce': nonce,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`Tuya API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Discover all devices
  async discoverDevices(): Promise<TuyaDevice[]> {
    try {
      const response: TuyaDeviceResponse = await this.makeRequest('/v1.0/users/devices');
      return response.success ? response.result : [];
    } catch (error) {
      console.error('Failed to discover Tuya devices:', error);
      return [];
    }
  }

  // Get device status
  async getDeviceStatus(deviceId: string): Promise<TuyaDeviceStatus[] | null> {
    try {
      const response = await this.makeRequest(`/v1.0/devices/${deviceId}/status`);
      return response.success ? response.result : null;
    } catch (error) {
      console.error(`Failed to get device status for ${deviceId}:`, error);
      return null;
    }
  }

  // Send command to device
  async sendCommand(deviceId: string, commands: { code: string; value: any }[]): Promise<boolean> {
    try {
      const response: TuyaCommandResponse = await this.makeRequest(
        `/v1.0/devices/${deviceId}/commands`,
        {
          method: 'POST',
          body: JSON.stringify({ commands }),
        }
      );
      return response.success;
    } catch (error) {
      console.error(`Failed to send command to device ${deviceId}:`, error);
      return false;
    }
  }

  // Control light device
  async controlLight(deviceId: string, params: {
    on?: boolean;
    brightness?: number; // 0-1000 (Tuya scale)
    color?: { h: number; s: number; v: number }; // HSV
    temperature?: number; // 0-1000 (Tuya scale)
  }): Promise<boolean> {
    const commands = [];

    if (params.on !== undefined) {
      commands.push({
        code: 'switch_led',
        value: params.on,
      });
    }

    if (params.brightness !== undefined) {
      commands.push({
        code: 'bright_value_v2',
        value: Math.round(params.brightness),
      });
    }

    if (params.color) {
      commands.push({
        code: 'colour_data_v2',
        value: {
          h: Math.round(params.color.h),
          s: Math.round(params.color.s),
          v: Math.round(params.color.v),
        },
      });
    }

    if (params.temperature !== undefined) {
      commands.push({
        code: 'temp_value_v2',
        value: Math.round(params.temperature),
      });
    }

    return this.sendCommand(deviceId, commands);
  }

  // Control switch/outlet
  async controlSwitch(deviceId: string, on: boolean): Promise<boolean> {
    return this.sendCommand(deviceId, [{
      code: 'switch_1',
      value: on,
    }]);
  }

  // Control fan
  async controlFan(deviceId: string, params: {
    on?: boolean;
    speed?: number; // 1-4 typically
    oscillation?: boolean;
  }): Promise<boolean> {
    const commands = [];

    if (params.on !== undefined) {
      commands.push({
        code: 'switch',
        value: params.on,
      });
    }

    if (params.speed !== undefined) {
      commands.push({
        code: 'fan_speed_enum',
        value: params.speed.toString(),
      });
    }

    if (params.oscillation !== undefined) {
      commands.push({
        code: 'fan_horizontal',
        value: params.oscillation,
      });
    }

    return this.sendCommand(deviceId, commands);
  }

  // Map Tuya capabilities to our sensory types
  mapToSensoryCapabilities(device: TuyaDevice): Array<{
    type: 'visual' | 'audio' | 'haptic' | 'environmental';
    parameters: string[];
    range: [number, number];
  }> {
    const capabilities = [];
    const functionCodes = device.functions.map(func => func.code);

    // Visual capabilities (lights)
    if (functionCodes.includes('switch_led') || 
        functionCodes.includes('bright_value_v2') || 
        functionCodes.includes('colour_data_v2')) {
      capabilities.push({
        type: 'visual' as const,
        parameters: ['brightness', 'color', 'temperature'],
        range: [0, 100] as [number, number],
      });
    }

    // Environmental capabilities (fans, heaters, humidifiers)
    if (functionCodes.includes('fan_speed_enum') || 
        functionCodes.includes('temp_set') || 
        functionCodes.includes('humidity_set')) {
      capabilities.push({
        type: 'environmental' as const,
        parameters: ['speed', 'temperature', 'humidity'],
        range: [0, 100] as [number, number],
      });
    }

    // Audio capabilities (if any audio devices)
    if (functionCodes.includes('volume_set') || 
        functionCodes.includes('mute')) {
      capabilities.push({
        type: 'audio' as const,
        parameters: ['volume', 'mute'],
        range: [0, 100] as [number, number],
      });
    }

    return capabilities;
  }

  // Convert Tuya device to our SmartDevice format
  convertToSmartDevice(tuyaDevice: TuyaDevice): import('../types').SmartDevice {
    return {
      id: `tuya-${tuyaDevice.id}`,
      name: tuyaDevice.name,
      type: this.mapDeviceType(tuyaDevice.category),
      connectionType: 'wifi',
      status: tuyaDevice.online ? 'connected' : 'disconnected',
      capabilities: this.mapToSensoryCapabilities(tuyaDevice),
      lastSeen: new Date(),
      batteryLevel: undefined, // Tuya doesn't typically expose battery info in this API
    };
  }

  private mapDeviceType(category: string): import('../types').DeviceType {
    const cat = category.toLowerCase();
    
    if (cat.includes('light') || cat.includes('dj')) {
      return 'smart_bulb';
    }
    if (cat.includes('fan') || cat.includes('fs')) {
      return 'fan';
    }
    if (cat.includes('heater') || cat.includes('qn')) {
      return 'heater';
    }
    if (cat.includes('humidifier') || cat.includes('jsq')) {
      return 'humidifier';
    }
    if (cat.includes('diffuser') || cat.includes('xxj')) {
      return 'diffuser';
    }
    if (cat.includes('speaker') || cat.includes('audio')) {
      return 'speaker';
    }
    
    return 'iot_sensor'; // Default fallback
  }
}