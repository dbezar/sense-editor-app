import React from 'react';
import { Search, Plus } from 'lucide-react';
import { type SmartDevice } from '../../types';
import DeviceManager from '../DeviceManager/DeviceManager';
import SensoryModuleManager from '../SensoryModules/SensoryModuleManager';

type TopCategory = 'smart_devices' | 'sensory_modules' | 'audio' | 'templates';

interface AssetContentProps {
  activeTopCategory: TopCategory;
  activeSubCategory: string;
  selectedItem: any;
  onItemSelect: (item: any) => void;
  connectedDevices: SmartDevice[];
}

const AssetContent: React.FC<AssetContentProps> = ({
  activeTopCategory,
  activeSubCategory,
  selectedItem,
  onItemSelect,
  connectedDevices
}) => {
  const renderSmartDevicesContent = () => {
    if (activeSubCategory === 'scan') {
      return <DeviceManager onDeviceSelect={onItemSelect} />;
    }

    // Filter devices by type based on subcategory
    const getDeviceTypeFilter = () => {
      switch (activeSubCategory) {
        case 'lights': return ['smart_bulb'];
        case 'fans': return ['fan'];
        case 'heaters': return ['heater'];
        case 'diffusers': return ['diffuser', 'water_mister'];
        case 'haptic_devices': return ['haptic_device', 'vibration_motor', 'tactile_transducer'];
        case 'audio': return ['speaker'];
        case 'cameras': return ['iot_sensor']; // Using iot_sensor as camera placeholder
        case 'microphones': return ['iot_sensor']; // Using iot_sensor as microphone placeholder
        case 'sensors': return ['iot_sensor'];
        default: return [];
      }
    };

    const deviceTypes = getDeviceTypeFilter();
    const filteredDevices = connectedDevices.filter(device => 
      deviceTypes.includes(device.type)
    );

    return (
      <div className="asset-content-area">
        <div className="content-header">
          <div className="search-container">
            <Search className="w-4 h-4 search-icon" />
            <input
              type="text"
              placeholder={`Search ${activeSubCategory}...`}
              className="search-input"
            />
          </div>
        </div>
        <div className="device-grid">
          {filteredDevices.length === 0 ? (
            <div className="no-devices-content">
              <div className="device-placeholder">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <p>No {activeSubCategory} found</p>
              <p className="text-sm">Scan for devices to discover {activeSubCategory}</p>
            </div>
          ) : (
            filteredDevices.map(device => (
              <div key={device.id} className="device-card-grid">
                <div className="device-icon">
                  <div className={`status-dot ${device.status}`}></div>
                </div>
                <div className="device-info-grid">
                  <h4>{device.name}</h4>
                  <p>{device.type.replace('_', ' ')}</p>
                  {device.capabilities.map(cap => (
                    <span key={cap.type} className="capability-tag">
                      {cap.parameters.join(', ')}
                    </span>
                  ))}
                </div>
                <button 
                  className="add-to-timeline-btn"
                  onClick={() => onItemSelect(device)}
                >
                  Add to Timeline
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderSensoryModulesContent = () => {
    return (
      <div className="asset-content-area">
        <SensoryModuleManager connectedDevices={connectedDevices} />
      </div>
    );
  };

  const renderAudioContent = () => {
    return (
      <div className="asset-content-area">
        <div className="content-header">
          <div className="search-container">
            <Search className="w-4 h-4 search-icon" />
            <input
              type="text"
              placeholder="Search songs or artists"
              className="search-input"
            />
          </div>
        </div>
        <div className="audio-list">
          <p className="coming-soon">Audio library coming soon...</p>
        </div>
      </div>
    );
  };

  const renderTemplatesContent = () => {
    return (
      <div className="asset-content-area">
        <div className="content-header">
          <div className="search-container">
            <Search className="w-4 h-4 search-icon" />
            <input
              type="text"
              placeholder="Search for templates"
              className="search-input"
            />
          </div>
        </div>
        <div className="templates-grid">
          <p className="coming-soon">Templates library coming soon...</p>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTopCategory) {
      case 'smart_devices':
        return renderSmartDevicesContent();
      case 'sensory_modules':
        return renderSensoryModulesContent();
      case 'audio':
        return renderAudioContent();
      case 'templates':
        return renderTemplatesContent();
      default:
        return <div>Select a category</div>;
    }
  };

  return (
    <div className="asset-content">
      {renderContent()}
    </div>
  );
};

export default AssetContent;