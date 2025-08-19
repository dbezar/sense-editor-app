import { useState } from 'react'
import './App.css'
import AssetPanel from './components/AssetPanel/AssetPanel'
import { Timeline } from './components/Timeline/Timeline'
import './components/Timeline/Timeline.css'
import { type SmartDevice, type SensoryModule } from './types'
import { Monitor, Settings, Clock, Menu, ChevronDown } from 'lucide-react'
import { useDeviceManager } from './hooks/useDeviceManager'

function App() {
  console.log('App component is rendering!');
  
  const [selectedDevice, setSelectedDevice] = useState<SmartDevice | null>(null);
  const { devices } = useDeviceManager();
  const [modules, setModules] = useState<SensoryModule[]>([]);
  const [showAppMenu, setShowAppMenu] = useState(false);

  // Get connected devices
  const connectedDevices = devices.filter(device => device.status === 'connected');

  const handleDeviceSelect = (device: SmartDevice) => {
    setSelectedDevice(device);
  };

  const renderDeviceProperties = () => {
    if (!selectedDevice) {
      return (
        <div className="properties-content">
          <Settings className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p>Select a device to view and edit its properties</p>
        </div>
      );
    }

    return (
      <div>
        <h4 style={{ margin: '0 0 1rem 0', color: '#2d3748' }}>{selectedDevice.name}</h4>
        <p><strong>Connection:</strong> {selectedDevice.connectionType}</p>
        <p><strong>Status:</strong> {selectedDevice.status}</p>
        {selectedDevice.batteryLevel && (
          <p><strong>Battery:</strong> {selectedDevice.batteryLevel}%</p>
        )}
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#f7fafc', borderRadius: '6px' }}>
          <p style={{ margin: '0 0 0.5rem 0', fontWeight: '600' }}>Capabilities:</p>
          {selectedDevice.capabilities.length > 0 ? (
            selectedDevice.capabilities.map((cap, index) => (
              <div key={index} style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                • {cap.type} ({cap.parameters.join(', ')})
              </div>
            ))
          ) : (
            <p style={{ fontSize: '0.75rem', margin: 0 }}>No capabilities defined</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="app-menu-container">
            <button 
              className="app-menu-btn"
              onClick={() => setShowAppMenu(!showAppMenu)}
            >
              <span className="app-logo">Sense Editor</span>
              <Menu className="w-4 h-4" />
              <ChevronDown className="w-3 h-3" />
            </button>
            {showAppMenu && (
              <div className="app-menu-dropdown">
                <div className="menu-section">
                  <button className="menu-item">
                    <span>File</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button className="menu-item">
                    <span>Edit</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button className="menu-item">
                    <span>View</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button className="menu-item">
                    <span>Tools</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button className="menu-item">
                    <span>Help</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="header-center">
          <span className="project-title">Untitled Project</span>
        </div>
        <div className="header-right">
          <span className="auto-save-indicator">Auto saved: 12:36:33</span>
        </div>
      </header>
      
      <main className="app-main">
        <div className="main-workspace">
          {/* Left Panel - Device Manager & Assets */}
          <div className="left-panel">
            <AssetPanel 
              connectedDevices={connectedDevices}
              onDeviceSelect={handleDeviceSelect}
            />
          </div>
          
          {/* Center Panel - Playback/Preview */}
          <div className="center-panel">
            <div className="playback-preview">
              <Monitor className="w-12 h-12 mb-4 text-gray-300" />
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#4a5568' }}>Playback & Preview Window</h3>
              <p style={{ margin: 0, textAlign: 'center', maxWidth: '400px' }}>
                This area will display the current state of your sensory experience during playback, 
                showing active devices and their current parameters.
              </p>
            </div>
          </div>
          
          {/* Right Panel - Properties */}
          <div className="right-panel">
            <div className="properties-panel">
              <h3>Device Properties</h3>
              {renderDeviceProperties()}
            </div>
          </div>
        </div>
        
        {/* Timeline Section */}
        <div className="timeline-section">
          <Timeline modules={modules} connectedDevices={connectedDevices} />
        </div>
      </main>
    </div>
  )
}

export default App