import React from 'react';
import { Monitor, Zap, Volume2, FileText } from 'lucide-react';

type TopCategory = 'smart_devices' | 'sensory_modules' | 'audio' | 'templates';

interface AssetTopBarProps {
  activeCategory: TopCategory;
  onCategoryChange: (category: TopCategory) => void;
}

const AssetTopBar: React.FC<AssetTopBarProps> = ({ activeCategory, onCategoryChange }) => {
  const categories = [
    { id: 'smart_devices' as TopCategory, label: 'Smart Devices', icon: Monitor },
    { id: 'sensory_modules' as TopCategory, label: 'Sensory Modules', icon: Zap },
    { id: 'audio' as TopCategory, label: 'Audio', icon: Volume2 },
    { id: 'templates' as TopCategory, label: 'Templates', icon: FileText },
  ];

  return (
    <div className="asset-top-bar">
      {categories.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={`top-bar-btn ${activeCategory === id ? 'active' : ''}`}
          onClick={() => onCategoryChange(id)}
        >
          <Icon className="w-4 h-4" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

export default AssetTopBar;