import React, { useState } from 'react';
import { Hand, Waves, Settings2, Zap } from 'lucide-react';
import { type SensoryModule, type PatternType } from '../../types';

interface HapticModuleProps {
  module: SensoryModule;
  onUpdate: (module: SensoryModule) => void;
  connectedDevices: string[];
}

const HapticModule: React.FC<HapticModuleProps> = ({
  module,
  onUpdate,
  connectedDevices
}) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced' | 'devices'>('basic');

  const updateParameter = (key: string, value: any) => {
    const updatedModule = {
      ...module,
      parameters: {
        ...module.parameters,
        customSettings: {
          ...module.parameters.customSettings,
          [key]: value
        }
      }
    };
    onUpdate(updatedModule);
  };

  const updateBasicParameter = (key: keyof typeof module.parameters, value: any) => {
    const updatedModule = {
      ...module,
      parameters: {
        ...module.parameters,
        [key]: value
      }
    };
    onUpdate(updatedModule);
  };

  const toggleActiveZone = (zone: string) => {
    const currentZones = module.parameters.customSettings.activeZones || [];
    const newZones = currentZones.includes(zone)
      ? currentZones.filter((z: string) => z !== zone)
      : [...currentZones, zone];
    updateParameter('activeZones', newZones);
  };

  return (
    <div className="sensory-module haptic-module">
      <div className="module-header">
        <div className="module-title">
          <Hand className="w-5 h-5" />
          <h4>Haptic Experience</h4>
        </div>
        <div className="module-tabs">
          <button
            className={`tab ${activeTab === 'basic' ? 'active' : ''}`}
            onClick={() => setActiveTab('basic')}
          >
            Basic
          </button>
          <button
            className={`tab ${activeTab === 'advanced' ? 'active' : ''}`}
            onClick={() => setActiveTab('advanced')}
          >
            Advanced
          </button>
          <button
            className={`tab ${activeTab === 'devices' ? 'active' : ''}`}
            onClick={() => setActiveTab('devices')}
          >
            Devices
          </button>
        </div>
      </div>

      <div className="module-content">
        {activeTab === 'basic' && (
          <div className="basic-controls">
            <div className="control-group">
              <label>Intensity</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={module.parameters.intensity}
                  onChange={(e) => updateBasicParameter('intensity', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">{module.parameters.intensity}%</span>
              </div>
            </div>

            <div className="control-group">
              <label>Duration (seconds)</label>
              <div className="input-container">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={module.parameters.duration / 1000}
                  onChange={(e) => updateBasicParameter('duration', parseFloat(e.target.value) * 1000)}
                  className="number-input"
                />
              </div>
            </div>

            <div className="control-group">
              <label>Pattern</label>
              <select
                value={module.parameters.pattern}
                onChange={(e) => updateBasicParameter('pattern', e.target.value as PatternType)}
                className="select-input"
              >
                <option value="pulse">Pulse</option>
                <option value="wave">Wave</option>
                <option value="rumble">Rumble</option>
                <option value="vibrate">Vibrate</option>
                <option value="constant">Constant</option>
                <option value="random">Random</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="advanced-controls">
            <div className="control-group">
              <label>
                <Waves className="w-4 h-4" />
                Frequency (Hz)
              </label>
              <div className="slider-container">
                <input
                  type="range"
                  min="1"
                  max="500"
                  value={module.parameters.customSettings.frequency || 250}
                  onChange={(e) => updateParameter('frequency', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.frequency || 250} Hz
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>Pulse Width (ms)</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="1"
                  max="200"
                  value={module.parameters.customSettings.pulseWidth || 100}
                  onChange={(e) => updateParameter('pulseWidth', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.pulseWidth || 100} ms
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>Feedback Type</label>
              <div className="button-group">
                <button
                  className={`option-btn ${module.parameters.customSettings.feedbackType === 'tactile' ? 'active' : ''}`}
                  onClick={() => updateParameter('feedbackType', 'tactile')}
                >
                  Tactile
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.feedbackType === 'vibration' ? 'active' : ''}`}
                  onClick={() => updateParameter('feedbackType', 'vibration')}
                >
                  Vibration
                </button>
              </div>
            </div>

            <div className="control-group">
              <label>
                <Settings2 className="w-4 h-4" />
                Active Zones
              </label>
              <div className="zone-grid">
                {['top-left', 'top-center', 'top-right', 'center-left', 'center', 'center-right', 'bottom-left', 'bottom-center', 'bottom-right'].map(zone => (
                  <button
                    key={zone}
                    className={`zone-btn ${module.parameters.customSettings.activeZones?.includes(zone) ? 'active' : ''}`}
                    onClick={() => toggleActiveZone(zone)}
                  >
                    {zone.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>Waveform</label>
              <select
                value={module.parameters.customSettings.waveform || 'sine'}
                onChange={(e) => updateParameter('waveform', e.target.value)}
                className="select-input"
              >
                <option value="sine">Sine</option>
                <option value="square">Square</option>
                <option value="triangle">Triangle</option>
                <option value="sawtooth">Sawtooth</option>
              </select>
            </div>

            <div className="control-group">
              <label>Envelope (ms)</label>
              <div className="envelope-controls">
                <div className="envelope-param">
                  <label>Attack</label>
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    value={module.parameters.customSettings.attack || 50}
                    onChange={(e) => updateParameter('attack', parseInt(e.target.value))}
                    className="number-input small"
                  />
                </div>
                <div className="envelope-param">
                  <label>Decay</label>
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    value={module.parameters.customSettings.decay || 100}
                    onChange={(e) => updateParameter('decay', parseInt(e.target.value))}
                    className="number-input small"
                  />
                </div>
                <div className="envelope-param">
                  <label>Release</label>
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    value={module.parameters.customSettings.release || 200}
                    onChange={(e) => updateParameter('release', parseInt(e.target.value))}
                    className="number-input small"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="device-bindings">
            <div className="connected-devices">
              <h5>Available Haptic Devices</h5>
              {connectedDevices.length === 0 ? (
                <p className="no-devices-message">
                  No haptic devices connected. Connect haptic vests, vibration motors, or tactile transducers in the Device Manager.
                </p>
              ) : (
                <div className="device-list">
                  {connectedDevices.map(deviceId => (
                    <div key={deviceId} className="device-binding">
                      <div className="device-info">
                        {deviceId.includes('vest') && <Hand className="w-4 h-4" />}
                        {deviceId.includes('motor') && <Zap className="w-4 h-4" />}
                        {!deviceId.includes('vest') && !deviceId.includes('motor') && <Hand className="w-4 h-4" />}
                        <span>{deviceId}</span>
                      </div>
                      <div className="binding-controls">
                        <label>
                          <input
                            type="checkbox"
                            checked={module.deviceBindings.some(b => b.deviceId === deviceId)}
                            onChange={(e) => {
                              const bindings = e.target.checked
                                ? [...module.deviceBindings, {
                                    deviceId,
                                    parameterMap: {
                                      intensity: 'strength',
                                      duration: 'length',
                                      pattern: 'vibration_pattern',
                                      frequency: 'frequency_hz',
                                      pulseWidth: 'pulse_width_ms',
                                      activeZones: 'zones'
                                    }
                                  }]
                                : module.deviceBindings.filter(b => b.deviceId !== deviceId);

                              onUpdate({ ...module, deviceBindings: bindings });
                            }}
                          />
                          Enable
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HapticModule;
