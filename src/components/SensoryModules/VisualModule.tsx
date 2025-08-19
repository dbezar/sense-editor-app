import React, { useState } from 'react';
import { Eye, Palette, Lightbulb, Zap } from 'lucide-react';
import { type SensoryModule, type PatternType } from '../../types';

interface VisualModuleProps {
  module: SensoryModule;
  onUpdate: (module: SensoryModule) => void;
  connectedDevices: string[];
}

const VisualModule: React.FC<VisualModuleProps> = ({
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

  return (
    <div className="sensory-module visual-module">
      <div className="module-header">
        <div className="module-title">
          <Eye className="w-5 h-5" />
          <h4>Visual Experience</h4>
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
                <option value="constant">Constant</option>
                <option value="pulse">Pulse</option>
                <option value="wave">Wave</option>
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
                <Palette className="w-4 h-4" />
                Color Temperature (K)
              </label>
              <div className="slider-container">
                <input
                  type="range"
                  min="2700"
                  max="6500"
                  value={module.parameters.customSettings.colorTemperature || 3000}
                  onChange={(e) => updateParameter('colorTemperature', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.colorTemperature || 3000}K
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>
                <Lightbulb className="w-4 h-4" />
                Brightness Curve
              </label>
              <select
                value={module.parameters.customSettings.brightnessCurve || 'linear'}
                onChange={(e) => updateParameter('brightnessCurve', e.target.value)}
                className="select-input"
              >
                <option value="linear">Linear</option>
                <option value="exponential">Exponential</option>
                <option value="logarithmic">Logarithmic</option>
                <option value="sine">Sine Wave</option>
              </select>
            </div>

            <div className="control-group">
              <label>RGB Color</label>
              <div className="color-controls">
                <input
                  type="color"
                  value={module.parameters.customSettings.rgbColor || '#ffffff'}
                  onChange={(e) => updateParameter('rgbColor', e.target.value)}
                  className="color-picker"
                />
                <input
                  type="text"
                  value={module.parameters.customSettings.rgbColor || '#ffffff'}
                  onChange={(e) => updateParameter('rgbColor', e.target.value)}
                  className="color-input"
                  placeholder="#ffffff"
                />
              </div>
            </div>

            <div className="control-group">
              <label>
                <Zap className="w-4 h-4" />
                Strobe Rate (Hz)
              </label>
              <div className="slider-container">
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="0.1"
                  value={module.parameters.customSettings.strobeRate || 0}
                  onChange={(e) => updateParameter('strobeRate', parseFloat(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.strobeRate || 0} Hz
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="device-bindings">
            <div className="connected-devices">
              <h5>Available Visual Devices</h5>
              {connectedDevices.length === 0 ? (
                <p className="no-devices-message">
                  No visual devices connected. Connect smart bulbs, LED strips, or displays in the Device Manager.
                </p>
              ) : (
                <div className="device-list">
                  {connectedDevices.map(deviceId => (
                    <div key={deviceId} className="device-binding">
                      <div className="device-info">
                        <Lightbulb className="w-4 h-4" />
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
                                    parameterMap: { intensity: 'brightness', rgbColor: 'color' }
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

export default VisualModule;