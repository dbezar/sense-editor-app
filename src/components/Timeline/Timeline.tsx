import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Clock, Zap, Plus, Settings, Volume2 } from 'lucide-react';
import { type SensoryModule, type SmartDevice, type SensoryType } from '../../types';

const ALL_SENSORY_TYPES: SensoryType[] = ['visual', 'audio', 'haptic', 'environmental'];

interface TimelineEvent {
  id: string;
  moduleId: string;
  startTime: number; // milliseconds
  duration: number; // milliseconds
  deviceId: string;
}

interface TimelineProps {
  modules: SensoryModule[];
  connectedDevices: SmartDevice[];
}

export const Timeline: React.FC<TimelineProps> = ({ modules, connectedDevices }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(30000); // 30 seconds default
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [zoom, setZoom] = useState(1);
  const timelineRef = useRef<HTMLDivElement>(null);
  const playbackRef = useRef<number | null>(null);

  // Playback controls
  const play = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      const startTime = Date.now() - currentTime;
      
      const updateTime = () => {
        const elapsed = Date.now() - startTime;
        if (elapsed >= totalDuration) {
          setCurrentTime(totalDuration);
          setIsPlaying(false);
          playbackRef.current = null;
        } else {
          setCurrentTime(elapsed);
          playbackRef.current = requestAnimationFrame(updateTime);
        }
      };
      
      playbackRef.current = requestAnimationFrame(updateTime);
    }
  };

  const pause = () => {
    setIsPlaying(false);
    if (playbackRef.current) {
      cancelAnimationFrame(playbackRef.current);
      playbackRef.current = null;
    }
  };

  const stop = () => {
    pause();
    setCurrentTime(0);
  };

  const seek = (time: number) => {
    setCurrentTime(Math.max(0, Math.min(time, totalDuration)));
  };

  // Timeline rendering helpers
  const timeToPixels = (time: number) => (time / totalDuration) * 800 * zoom;
  const pixelsToTime = (pixels: number) => (pixels / (800 * zoom)) * totalDuration;

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  // Handle timeline click for seeking
  const handleTimelineClick = (e: React.MouseEvent) => {
    if (timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickTime = pixelsToTime(clickX);
      seek(clickTime);
    }
  };

  // Generate time markers
  const generateTimeMarkers = () => {
    const markers = [];
    const interval = 5000; // 5 second intervals
    for (let time = 0; time <= totalDuration; time += interval) {
      markers.push(
        <div
          key={time}
          className="time-marker"
          style={{ left: `${timeToPixels(time)}px` }}
        >
          <div className="marker-line" />
          <div className="marker-label">{formatTime(time)}</div>
        </div>
      );
    }
    return markers;
  };

  // Render device tracks
  const renderSensoryTracks = () => {
    return ALL_SENSORY_TYPES.map(sensoryType => {
      const devicesOfType = connectedDevices.filter(device => 
        device.capabilities.some(cap => cap.type === sensoryType)
      );
      
      return (
      <div key={sensoryType} className="device-track">
        <div className="track-header">
          <div className="device-name">{sensoryType.charAt(0).toUpperCase() + sensoryType.slice(1)}</div>
          <div className="device-type">
            {devicesOfType.length > 0 ? `${devicesOfType.length} devices` : 'No devices'}
          </div>
        </div>
        <div className="track-content">
          {events
            .filter(event => {
              const module = modules.find(m => m.id === event.moduleId);
              return module && module.type === sensoryType;
            })
            .map(event => {
              const module = modules.find(m => m.id === event.moduleId);
              if (!module) return null;
              
              return (
                <div
                  key={event.id}
                  className={`timeline-event ${module.type}`}
                  style={{
                    left: `${timeToPixels(event.startTime)}px`,
                    width: `${timeToPixels(event.duration)}px`
                  }}
                  title={`${module.name} - ${formatTime(event.startTime)} to ${formatTime(event.startTime + event.duration)}`}
                >
                  <div className="event-content">
                    <span className="event-name">{module.name}</span>
                  </div>
                </div>
              );
            })}
          {devicesOfType.length === 0 && events.filter(event => {
            const module = modules.find(m => m.id === event.moduleId);
            return module && module.type === sensoryType;
          }).length === 0 && (
            <div className="no-devices-message-track">
              Connect {sensoryType} devices to enable events
            </div>
          )}
        </div>
      </div>
      );
    });
  };

  useEffect(() => {
    return () => {
      if (playbackRef.current) {
        cancelAnimationFrame(playbackRef.current);
      }
    };
  }, []);

  return (
    <div className="timeline-container">
      <div className="timeline-header">
        <div className="playback-controls">
          <button onClick={() => seek(0)} className="control-btn" title="Go to start">
            <SkipBack className="w-4 h-4" />
          </button>
          <button 
            onClick={isPlaying ? pause : play} 
            className="control-btn primary"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button onClick={stop} className="control-btn" title="Stop">
            <Square className="w-4 h-4" />
          </button>
          <button onClick={() => seek(totalDuration)} className="control-btn" title="Go to end">
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="timeline-info">
          <Clock className="w-4 h-4" />
          <span>{formatTime(currentTime)} / {formatTime(totalDuration)}</span>
        </div>

        <div className="timeline-controls">
          <label>
            Zoom:
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="zoom-slider"
            />
            <span>{Math.round(zoom * 100)}%</span>
          </label>
        </div>
      </div>

      <div className="timeline-workspace">
        <div 
          className="timeline-ruler"
          ref={timelineRef}
          onClick={handleTimelineClick}
          style={{ width: `${800 * zoom}px` }}
        >
          {generateTimeMarkers()}
          <div 
            className="playhead"
            style={{ left: `${timeToPixels(currentTime)}px` }}
          />
        </div>

        <div className="timeline-tracks-container">
          <div className="track-controls-column">
            <div className="track-controls-header">
              <button className="track-control-btn" title="Add Track">
                <Plus className="w-4 h-4" />
              </button>
              <button className="track-control-btn" title="Lock All">
                <Settings className="w-4 h-4" />
              </button>
              <button className="track-control-btn" title="Mute All">
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <div className="track-headers">
              {ALL_SENSORY_TYPES.map(sensoryType => {
                const devicesOfType = connectedDevices.filter(device => 
                  device.capabilities.some(cap => cap.type === sensoryType)
                );
                
                return (
                  <div key={sensoryType} className="track-header">
                    <div className="device-name">{sensoryType.charAt(0).toUpperCase() + sensoryType.slice(1)}</div>
                    <div className="device-type">
                      {devicesOfType.length > 0 ? `${devicesOfType.length} devices` : 'No devices'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="timeline-tracks" style={{ width: `${800 * zoom}px` }}>
            {renderSensoryTracks()}
          </div>
        </div>
      </div>
    </div>
  );
};