import React, { useState } from 'react';
import { Wind, Thermometer, Droplets, Fan, Waves, Settings2 } from 'lucide-react';
import { type SensoryModule, type PatternType } from '../../types';

interface EnvironmentalModuleProps {
  module: SensoryModule;
  onUpdate: (module: SensoryModule) => void;
  connectedDevices: string[];
}

const EnvironmentalModule: React.FC<EnvironmentalModuleProps> = ({ 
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
    <div className="sensory-module environmental-module">
      <div className="module-header">
        <div className="module-title">
          <Wind className="w-5 h-5" />
          <h4>Environmental Experience</h4>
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
              <label>Overall Intensity</label>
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

            <div className="environmental-controls">
              <div className="control-group">
                <label>
                  <Thermometer className="w-4 h-4" />
                  Temperature (°F)
                </label>
                <div className="slider-container">
                  <input
                    type="range"
                    min="60"
                    max="85"
                    value={module.parameters.customSettings.temperature || 72}
                    onChange={(e) => updateParameter('temperature', parseInt(e.target.value))}
                    className="slider"
                  />
                  <span className="slider-value">
                    {module.parameters.customSettings.temperature || 72}°F
                  </span>
                </div>
              </div>

              <div className="control-group">
                <label>
                  <Droplets className="w-4 h-4" />
                  Water Mister Intensity
                </label>
                <div className="slider-container">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={module.parameters.customSettings.mistIntensity || 50}
                    onChange={(e) => updateParameter('mistIntensity', parseInt(e.target.value))}
                    className="slider"
                  />
                  <span className="slider-value">
                    {module.parameters.customSettings.mistIntensity || 50}%
                  </span>
                </div>
              </div>

              <div className="control-group">
                <label>
                  <Fan className="w-4 h-4" />
                  Air Flow Speed
                </label>
                <div className="slider-container">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={module.parameters.customSettings.fanSpeed || 30}
                    onChange={(e) => updateParameter('fanSpeed', parseInt(e.target.value))}
                    className="slider"
                  />
                  <span className="slider-value">
                    {module.parameters.customSettings.fanSpeed || 30}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="advanced-controls">
            <div className="control-group">
              <label>Environmental Pattern</label>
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

            <div className="control-group">
              <label>
                <Waves className="w-4 h-4" />
                Mist Pattern
              </label>
              <select
                value={module.parameters.customSettings.mistPattern || 'continuous'}
                onChange={(e) => updateParameter('mistPattern', e.target.value)}
                className="select-input"
              >
                <option value="continuous">Continuous</option>
                <option value="intermittent">Intermittent</option>
                <option value="burst">Burst</option>
                <option value="gentle">Gentle Waves</option>
                <option value="storm">Storm Effect</option>
              </select>
            </div>

            <div className="control-group">
              <label>Mist Temperature</label>
              <div className="button-group">
                <button
                  className={`option-btn ${module.parameters.customSettings.mistTemperature === 'cool' ? 'active' : ''}`}
                  onClick={() => updateParameter('mistTemperature', 'cool')}
                >
                  Cool
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.mistTemperature === 'ambient' ? 'active' : ''}`}
                  onClick={() => updateParameter('mistTemperature', 'ambient')}
                >
                  Ambient
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.mistTemperature === 'warm' ? 'active' : ''}`}
                  onClick={() => updateParameter('mistTemperature', 'warm')}
                >
                  Warm
                </button>
              </div>
            </div>

            <div className="control-group">
              <label>
                <Settings2 className="w-4 h-4" />
                Fan Oscillation
              </label>
              <div className="oscillation-controls">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={module.parameters.customSettings.fanOscillation || false}
                    onChange={(e) => updateParameter('fanOscillation', e.target.checked)}
                  />
                  Enable Oscillation
                </label>
                {module.parameters.customSettings.fanOscillation && (
                  <div className="slider-container">
                    <label>Oscillation Speed</label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={module.parameters.customSettings.oscillationSpeed || 5}
                      onChange={(e) => updateParameter('oscillationSpeed', parseInt(e.target.value))}
                      className="slider"
                    />
                    <span className="slider-value">
                      {module.parameters.customSettings.oscillationSpeed || 5}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="control-group">
              <label>Humidity Target (%)</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="30"
                  max="80"
                  value={module.parameters.customSettings.humidity || 50}
                  onChange={(e) => updateParameter('humidity', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.humidity || 50}%
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>Air Quality Enhancement</label>
              <div className="button-group">
                <button
                  className={`option-btn ${module.parameters.customSettings.airPurification === true ? 'active' : ''}`}
                  onClick={() => updateParameter('airPurification', !module.parameters.customSettings.airPurification)}
                >
                  <Wind className="w-4 h-4" />
                  Air Purification
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.ionization === true ? 'active' : ''}`}
                  onClick={() => updateParameter('ionization', !module.parameters.customSettings.ionization)}
                >
                  Ionization
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="device-bindings">
            <div className="connected-devices">
              <h5>Available Environmental Devices</h5>
              {connectedDevices.length === 0 ? (
                <p className="no-devices-message">
                  No environmental devices connected. Connect fans, heaters, water misters, or air purifiers in the Device Manager.
                </p>
              ) : (
                <div className="device-list">
                  {connectedDevices.map(deviceId => (
                    <div key={deviceId} className="device-binding">
                      <div className="device-info">
                        {deviceId.includes('fan') && <Fan className="w-4 h-4" />}
                        {deviceId.includes('heater') && <Thermometer className="w-4 h-4" />}
                        {deviceId.includes('mister') && <Droplets className="w-4 h-4" />}
                        {deviceId.includes('diffuser') && <Wind className="w-4 h-4" />}
                        {!deviceId.includes('fan') && !deviceId.includes('heater') && !deviceId.includes('mister') && <Wind className="w-4 h-4" />}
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
                                      temperature: 'target_temperature',
                                      fanSpeed: 'fan_speed',
                                      mistIntensity: 'mist_level',
                                      aromaIntensity: 'scent_intensity',
                                      aromaType: 'scent_type'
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

export default EnvironmentalModule;
