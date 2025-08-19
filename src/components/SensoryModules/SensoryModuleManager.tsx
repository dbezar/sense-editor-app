import React, { useState } from 'react';
import { Plus, Eye, Hand, Volume2, Wind } from 'lucide-react';
import { type SensoryModule, type SensoryType, type SmartDevice } from '../../types';
import VisualModule from './VisualModule';
import HapticModule from './HapticModule';
import AudioModule from './AudioModule';
import EnvironmentalModule from './EnvironmentalModule';

interface SensoryModuleManagerProps {
  connectedDevices: SmartDevice[];
}

const SensoryModuleManager: React.FC<SensoryModuleManagerProps> = ({ connectedDevices }) => {
  const [modules, setModules] = useState<SensoryModule[]>([]);

  const createModule = (type: SensoryType) => {
    const newModule: SensoryModule = {
      id: `${type}-${Date.now()}`,
      type,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Module`,
      parameters: {
        intensity: 50,
        duration: 5000,
        pattern: 'constant',
        customSettings: {}
      },
      deviceBindings: [],
      isEnabled: true
    };

    setModules(prev => [...prev, newModule]);
  };

  const updateModule = (updatedModule: SensoryModule) => {
    setModules(prev => prev.map(module => 
      module.id === updatedModule.id ? updatedModule : module
    ));
  };

  const removeModule = (moduleId: string) => {
    setModules(prev => prev.filter(module => module.id !== moduleId));
  };

  const getConnectedDevicesForType = (type: SensoryType): string[] => {
    return connectedDevices
      .filter(device => device.status === 'connected' && 
        device.capabilities.some(cap => cap.type === type))
      .map(device => device.id);
  };

  const renderModule = (module: SensoryModule) => {
    const connectedDevicesForType = getConnectedDevicesForType(module.type);

    switch (module.type) {
      case 'visual':
        return (
          <VisualModule
            key={module.id}
            module={module}
            onUpdate={updateModule}
            connectedDevices={connectedDevicesForType}
          />
        );
      case 'haptic':
        return (
          <HapticModule
            key={module.id}
            module={module}
            onUpdate={updateModule}
            connectedDevices={connectedDevicesForType}
          />
        );
      case 'audio':
        return (
          <AudioModule
            key={module.id}
            module={module}
            onUpdate={updateModule}
            connectedDevices={connectedDevicesForType}
          />
        );
      case 'environmental':
        return (
          <EnvironmentalModule
            key={module.id}
            module={module}
            onUpdate={updateModule}
            connectedDevices={connectedDevicesForType}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="sensory-module-manager">
      <div className="module-manager-header">
        <h3>Sensory Modules</h3>
        <div className="add-module-controls">
          <button
            onClick={() => createModule('visual')}
            className="add-module-btn visual"
            title="Add Visual Module"
          >
            <Eye className="w-4 h-4" />
            Visual
          </button>
          <button
            onClick={() => createModule('haptic')}
            className="add-module-btn haptic"
            title="Add Haptic Module"
          >
            <Hand className="w-4 h-4" />
            Haptic
          </button>
          <button
            onClick={() => createModule('audio')}
            className="add-module-btn audio"
            title="Add Audio Module"
          >
            <Volume2 className="w-4 h-4" />
            Audio
          </button>
          <button
            onClick={() => createModule('environmental')}
            className="add-module-btn environmental"
            title="Add Environmental Module"
          >
            <Wind className="w-4 h-4" />
            Environmental
          </button>
        </div>
      </div>

      <div className="modules-list">
        {modules.length === 0 ? (
          <div className="no-modules">
            <Plus className="w-8 h-8 text-gray-300" />
            <p>No sensory modules created yet.</p>
            <p className="text-sm">Click the buttons above to add visual, haptic, audio, or environmental modules.</p>
          </div>
        ) : (
          modules.map(module => (
            <div key={module.id} className="module-wrapper">
              {renderModule(module)}
              <button
                onClick={() => removeModule(module.id)}
                className="remove-module-btn"
                title="Remove Module"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SensoryModuleManager;