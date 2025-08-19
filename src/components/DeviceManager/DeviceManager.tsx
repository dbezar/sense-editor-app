import React from 'react';
import { Bluetooth, Wifi, Power, AlertCircle, CheckCircle, Loader, Smartphone, Home } from 'lucide-react';
import { useDeviceManager } from '../../hooks/useDeviceManager';
import { type SmartDevice, type DeviceStatus } from '../../types';

interface DeviceManagerProps {
  onDeviceSelect?: (device: SmartDevice) => void;
}

interface TuyaCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (accessId: string, accessSecret: string) => void;
}

const TuyaCredentialsModal: React.FC<TuyaCredentialsModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [accessId, setAccessId] = React.useState('');
  const [accessSecret, setAccessSecret] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessId.trim() && accessSecret.trim()) {
      onSubmit(accessId.trim(), accessSecret.trim());
      onClose();
      setAccessId('');
      setAccessSecret('');
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '8px',
        width: '400px',
        maxWidth: '90vw'
      }}>
        <h3 style={{ margin: '0 0 1rem 0', color: '#2d3748' }}>Tuya Cloud Credentials</h3>
        <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.875rem', color: '#718096' }}>
          Enter your Tuya IoT Platform credentials. You can get these from your Tuya IoT project dashboard.
        </p>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#2d3748' }}>
              Access ID (Client ID)
            </label>
            <input
              type="text"
              value={accessId}
              onChange={(e) => setAccessId(e.target.value)}
              placeholder="Enter your Access ID"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #cbd5e0',
                borderRadius: '4px',
                fontSize: '0.875rem'
              }}
              required
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#2d3748' }}>
              Access Secret (Client Secret)
            </label>
            <input
              type="password"
              value={accessSecret}
              onChange={(e) => setAccessSecret(e.target.value)}
              placeholder="Enter your Access Secret"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #cbd5e0',
                borderRadius: '4px',
                fontSize: '0.875rem'
              }}
              required
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #cbd5e0',
                borderRadius: '4px',
                background: 'white',
                color: '#4a5568',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '0.5rem 1rem',
                border: 'none',
                borderRadius: '4px',
                background: '#4299e1',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Save Credentials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
const DeviceManager: React.FC<DeviceManagerProps> = ({ onDeviceSelect }) => {
  const {
    devices,
    isScanning,
    isAuthenticated,
    isTuyaAuthenticated,
    connectionErrors,
    authenticate,
    setTuyaCredentials,
    scanBluetoothDevices,
    scanNetworkDevices,
    scanSmartThingsDevices,
    scanTuyaDevices,
    connectDevice,
    disconnectDevice,
    controlDevice
  } = useDeviceManager();

  const [showTuyaModal, setShowTuyaModal] = React.useState(false);

  const handleDeviceClick = (device: SmartDevice) => {
    if (onDeviceSelect) {
      onDeviceSelect(device);
    }
  };

  const handleTuyaCredentials = (accessId: string, accessSecret: string) => {
    setTuyaCredentials(accessId, accessSecret);
  };
  const getStatusIcon = (status: DeviceStatus) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'connecting':
        return <Loader className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Power className="w-4 h-4 text-gray-400" />;
    }
  };

  const getConnectionIcon = (type: string) => {
    switch (type) {
      case 'bluetooth':
        return <Bluetooth className="w-4 h-4" />;
      case 'wifi':
        return <Wifi className="w-4 h-4" />;
      default:
        return <Power className="w-4 h-4" />;
    }
  };

  return (
    <div className="device-manager">
      <div className="device-manager-header">
        <h3>Smart Device Manager</h3>
        <div className="scan-controls">
          {!isAuthenticated ? (
            <button
              onClick={authenticate}
              className="scan-btn smartthings"
              style={{ background: '#1f8ceb', color: 'white', fontWeight: '600' }}
            >
              <Smartphone className="w-4 h-4" />
              Connect SmartThings
            </button>
          ) : (
            <button
              onClick={scanSmartThingsDevices}
              disabled={isScanning}
              className="scan-btn smartthings"
              style={{ borderColor: '#1f8ceb', color: '#1f8ceb' }}
            >
              <Smartphone className="w-4 h-4" />
              {isScanning ? 'Scanning...' : 'Scan SmartThings'}
            </button>
          )}
          {!isTuyaAuthenticated ? (
            <button
              onClick={() => setShowTuyaModal(true)}
              className="scan-btn tuya"
              style={{ background: '#ff6b35', color: 'white', fontWeight: '600' }}
            >
              <Home className="w-4 h-4" />
              Connect Tuya/SmartLife
            </button>
          ) : (
            <button
              onClick={scanTuyaDevices}
              disabled={isScanning}
              className="scan-btn tuya"
              style={{ borderColor: '#ff6b35', color: '#ff6b35' }}
            >
              <Home className="w-4 h-4" />
              {isScanning ? 'Scanning...' : 'Scan Tuya Devices'}
            </button>
          )}
          <button
            onClick={scanBluetoothDevices}
            disabled={isScanning}
            className="scan-btn bluetooth"
          >
            <Bluetooth className="w-4 h-4" />
            {isScanning ? 'Scanning...' : 'Scan Bluetooth'}
          </button>
          <button
            onClick={scanNetworkDevices}
            disabled={isScanning}
            className="scan-btn network"
          >
            <Wifi className="w-4 h-4" />
            {isScanning ? 'Scanning...' : 'Scan Network'}
          </button>
        </div>
      </div>

      <TuyaCredentialsModal
        isOpen={showTuyaModal}
        onClose={() => setShowTuyaModal(false)}
        onSubmit={handleTuyaCredentials}
      />

      <div className="device-list">
        {devices.length === 0 ? (
          <div className="no-devices">
            <Power className="w-8 h-8 text-gray-300" />
            <p>No devices found.</p>
            <p className="text-sm">
              {!isAuthenticated && !isTuyaAuthenticated
                ? 'Connect to SmartThings or Tuya/SmartLife first, then scan for devices.'
                : 'Click scan buttons to discover devices.'
              }
            </p>
          </div>
        ) : (
          devices.map((device: SmartDevice) => (
            <div key={device.id} className="device-card">
              <div className="device-info">
                <div 
                  className="device-header" 
                  onClick={() => handleDeviceClick(device)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="device-name">
                    {getConnectionIcon(device.connectionType)}
                    <span>{device.name}</span>
                  </div>
                  {getStatusIcon(device.status)}
                </div>
                <div className="device-details">
                  <span className="device-type">{device.type.replace('_', ' ')}</span>
                  <span className="device-connection">{device.connectionType}</span>
                  {device.id.includes('smartthings') && (
                    <span className="smartthings-badge" style={{ 
                      background: '#1f8ceb', 
                      color: 'white', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '12px',
                      fontSize: '0.625rem',
                      fontWeight: '600'
                    }}>
                      SmartThings
                    </span>
                  )}
                  {device.id.includes('tuya') && (
                    <span className="tuya-badge" style={{ 
                      background: '#ff6b35', 
                      color: 'white', 
                      padding: '0.125rem 0.5rem', 
                      borderRadius: '12px',
                      fontSize: '0.625rem',
                      fontWeight: '600'
                    }}>
                      Tuya/SmartLife
                    </span>
                  )}
                  {device.batteryLevel && (
                    <span className="battery-level">Battery: {device.batteryLevel}%</span>
                  )}
                </div>
                {connectionErrors[device.id] && (
                  <div className="error-message">
                    <AlertCircle className="w-4 h-4" />
                    {connectionErrors[device.id]}
                  </div>
                )}
              </div>
              <div className="device-actions">
                {device.status === 'connected' ? (
                  <>
                    {(device.id.includes('smartthings') || device.id.includes('tuya')) ? (
                      <button
                        onClick={async () => {
                          // Test device control
                          const success = await controlDevice(device.id, { on: true, brightness: 50 });
                          console.log(`Device control result: ${success}`);
                        }}
                        className="action-btn test"
                        style={{ background: '#48bb78', color: 'white', marginRight: '0.5rem' }}
                      >
                        Test
                      </button>
                    ) : (
                      <button
                        onClick={() => disconnectDevice(device.id)}
                        className="action-btn disconnect"
                      >
                        Disconnect
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => connectDevice(device.id)}
                    disabled={device.status === 'connecting'}
                    className="action-btn connect"
                  >
                    {device.status === 'connecting' ? 'Connecting...' : 'Connect'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeviceManager;