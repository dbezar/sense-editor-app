import React, { useState } from 'react';
import { Volume2, Music, Radio, Settings, Speaker, Headphones, Bluetooth } from 'lucide-react';
import { type SensoryModule, type PatternType } from '../../types';

interface AudioModuleProps {
  module: SensoryModule;
  onUpdate: (module: SensoryModule) => void;
  connectedDevices: string[];
}

const AudioModule: React.FC<AudioModuleProps> = ({ 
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
    <div className="sensory-module audio-module">
      <div className="module-header">
        <div className="module-title">
          <Volume2 className="w-5 h-5" />
          <h4>Audio Experience</h4>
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
              <label>Volume</label>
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
              <label>Soundscape</label>
              <select
                value={module.parameters.customSettings.soundscape || 'ambient'}
                onChange={(e) => updateParameter('soundscape', e.target.value)}
                className="select-input"
              >
                <option value="ambient">Ambient</option>
                <option value="rain">Rain</option>
                <option value="forest">Forest</option>
                <option value="ocean">Ocean Waves</option>
                <option value="city">City Sounds</option>
                <option value="white_noise">White Noise</option>
                <option value="pink_noise">Pink Noise</option>
                <option value="brown_noise">Brown Noise</option>
                <option value="silence">Silence</option>
                <option value="custom">Custom Audio</option>
              </select>
            </div>

            <div className="control-group">
              <label>Audio Pattern</label>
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
                <Settings className="w-4 h-4" />
                Spatial Audio
              </label>
              <div className="button-group">
                <button
                  className={`option-btn ${module.parameters.customSettings.spatialAudio === 'stereo' ? 'active' : ''}`}
                  onClick={() => updateParameter('spatialAudio', 'stereo')}
                >
                  Stereo
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.spatialAudio === '3d' ? 'active' : ''}`}
                  onClick={() => updateParameter('spatialAudio', '3d')}
                >
                  3D Audio
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.spatialAudio === 'surround' ? 'active' : ''}`}
                  onClick={() => updateParameter('spatialAudio', 'surround')}
                >
                  Surround
                </button>
                <button
                  className={`option-btn ${module.parameters.customSettings.spatialAudio === 'mono' ? 'active' : ''}`}
                  onClick={() => updateParameter('spatialAudio', 'mono')}
                >
                  Mono
                </button>
              </div>
            </div>

            <div className="control-group">
              <label>Frequency Response</label>
              <select
                value={module.parameters.customSettings.frequencyResponse || 'flat'}
                onChange={(e) => updateParameter('frequencyResponse', e.target.value)}
                className="select-input"
              >
                <option value="flat">Flat</option>
                <option value="bass_boost">Bass Boost</option>
                <option value="treble_boost">Treble Boost</option>
                <option value="vocal_enhance">Vocal Enhance</option>
                <option value="classical">Classical</option>
                <option value="rock">Rock</option>
                <option value="jazz">Jazz</option>
                <option value="electronic">Electronic</option>
              </select>
            </div>

            <div className="control-group">
              <label>
                <Music className="w-4 h-4" />
                Bass Level
              </label>
              <div className="slider-container">
                <input
                  type="range"
                  min="-10"
                  max="10"
                  value={module.parameters.customSettings.bassLevel || 0}
                  onChange={(e) => updateParameter('bassLevel', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.bassLevel || 0} dB
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>Treble Level</label>
              <div className="slider-container">
                <input
                  type="range"
                  min="-10"
                  max="10"
                  value={module.parameters.customSettings.trebleLevel || 0}
                  onChange={(e) => updateParameter('trebleLevel', parseInt(e.target.value))}
                  className="slider"
                />
                <span className="slider-value">
                  {module.parameters.customSettings.trebleLevel || 0} dB
                </span>
              </div>
            </div>

            <div className="control-group">
              <label>Audio Fade</label>
              <div className="fade-controls">
                <div className="fade-param">
                  <label>Fade In (ms)</label>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    value={module.parameters.customSettings.fadeIn || 500}
                    onChange={(e) => updateParameter('fadeIn', parseInt(e.target.value))}
                    className="number-input small"
                  />
                </div>
                <div className="fade-param">
                  <label>Fade Out (ms)</label>
                  <input
                    type="number"
                    min="0"
                    max="5000"
                    value={module.parameters.customSettings.fadeOut || 500}
                    onChange={(e) => updateParameter('fadeOut', parseInt(e.target.value))}
                    className="number-input small"
                  />
                </div>
              </div>
            </div>

            <div className="control-group">
              <label>Binaural Beats</label>
              <div className="binaural-controls">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={module.parameters.customSettings.binauralBeats || false}
                    onChange={(e) => updateParameter('binauralBeats', e.target.checked)}
                  />
                  Enable Binaural Beats
                </label>
                {module.parameters.customSettings.binauralBeats && (
                  <div className="slider-container">
                    <label>Beat Frequency (Hz)</label>
                    <input
                      type="range"
                      min="1"
                      max="40"
                      value={module.parameters.customSettings.beatFrequency || 10}
                      onChange={(e) => updateParameter('beatFrequency', parseInt(e.target.value))}
                      className="slider"
                    />
                    <span className="slider-value">
                      {module.parameters.customSettings.beatFrequency || 10} Hz
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'devices' && (
          <div className="device-bindings">
            <div className="connected-devices">
              <h5>Available Audio Devices</h5>
              {connectedDevices.length === 0 ? (
                <p className="no-devices-message">
                  No audio devices connected. Connect speakers, headphones, or sound systems in the Device Manager.
                </p>
              ) : (
                <div className="device-list">
                  {connectedDevices.map(deviceId => (
                    <div key={deviceId} className="device-binding">
                      <div className="device-info">
                        {deviceId.includes('bluetooth') && <Bluetooth className="w-4 h-4" />}
                        {deviceId.includes('sonos') && <Speaker className="w-4 h-4" />}
                        {deviceId.includes('headphone') && <Headphones className="w-4 h-4" />}
                        {!deviceId.includes('bluetooth') && !deviceId.includes('sonos') && !deviceId.includes('headphone') && <Volume2 className="w-4 h-4" />}
                        <span>{deviceId}</span>
                        {deviceId.includes('bluetooth') && (
                          <span className="device-battery">78%</span>
                        )}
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
                                      intensity: 'volume',
                                      bassLevel: 'bass',
                                      trebleLevel: 'treble',
                                      spatialAudio: 'audio_mode'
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

export default AudioModule;
