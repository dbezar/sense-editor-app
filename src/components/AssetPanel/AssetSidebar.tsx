import React from 'react';
import { ChevronDown } from 'lucide-react';

type TopCategory = 'smart_devices' | 'sensory_modules' | 'audio' | 'templates';

// Define a type for the sidebar items
interface SidebarItem {
  id: string;
  label: string;
  special?: boolean;
  expandable?: boolean;
}

interface AssetSidebarProps {
  activeTopCategory: TopCategory;
  activeSubCategory: string;
  onSubCategoryChange: (subCategory: string) => void;
}

const AssetSidebar: React.FC<AssetSidebarProps> = ({
  activeTopCategory,
  activeSubCategory,
  onSubCategoryChange
}) => {
  const getSubCategories = (): SidebarItem[] => {
    switch (activeTopCategory) {
      case 'smart_devices':
        return [
          { id: 'scan', label: 'Scan for Devices', special: true },
          { id: 'lights', label: 'Lights' },
          { id: 'fans', label: 'Fans' },
          { id: 'heaters', label: 'Heaters' },
          { id: 'diffusers', label: 'Diffusers' },
          { id: 'haptic_devices', label: 'Haptic Devices' },
          { id: 'audio', label: 'Audio' },
          { id: 'cameras', label: 'Cameras' },
          { id: 'microphones', label: 'Microphones' },
          { id: 'sensors', label: 'Sensors' },
        ];
      case 'sensory_modules':
        return [
          { id: 'visual', label: 'Visual' },
          { id: 'haptic', label: 'Haptic' },
          { id: 'audio', label: 'Audio' },
          { id: 'environmental', label: 'Environmental' },
        ];
      case 'audio':
        return [
          { id: 'import', label: 'Import' },
          { id: 'yours', label: 'Yours' },
          { id: 'ai_music', label: 'AI music' },
          { id: 'music', label: 'Music', expandable: true },
          { id: 'trending', label: 'Trending' },
          { id: 'hot_bgm', label: 'Hot Bgm' },
          { id: 'vlog', label: 'Vlog' },
          { id: 'hits', label: 'Hits' },
          { id: 'travel', label: 'Travel' },
          { id: 'beauty', label: 'Beauty' },
          { id: 'fitness', label: 'Fitness' },
          { id: 'party', label: 'Party' },
          { id: 'beats', label: 'Beats' },
          { id: 'chill_dreamy', label: 'Chill&Dreamy' },
          { id: 'rock', label: 'Rock' },
          { id: 'techno', label: 'Techno' },
          { id: 'sounds_effects', label: 'Sounds effe...', expandable: true },
        ];
      case 'templates':
        return [
          { id: 'yours', label: 'Yours' },
          { id: 'templates', label: 'Templates', expandable: true },
          { id: 'for_you', label: 'For You' },
          { id: 'memes', label: 'Memes' },
          { id: 'intro', label: 'Intro' },
          { id: 'outro', label: 'Outro' },
          { id: 'new_year', label: 'New year 🎊' },
          { id: 'transition', label: 'Transition' },
          { id: 'fitness', label: 'Fitness' },
          { id: 'business', label: 'Business' },
          { id: 'vlog', label: 'Vlog' },
          { id: 'lyrics', label: 'Lyrics' },
          { id: 'for_tiktok', label: 'For TikTok' },
          { id: 'friends', label: 'Friends' },
          { id: 'retro_edit', label: 'Retro edit' },
        ];
      default:
        return [];
    }
  };

  const subCategories = getSubCategories();

  return (
    <div className="asset-sidebar">
      {subCategories.map(({ id, label, special, expandable }) => (
        <button
          key={id}
          className={`sidebar-btn ${activeSubCategory === id ? 'active' : ''} ${special ? 'special' : ''}`}
          onClick={() => onSubCategoryChange(id)}
        >
          <span>{label}</span>
          {expandable && <ChevronDown className="w-3 h-3 ml-auto" />}
        </button>
      ))}
    </div>
  );
};

export default AssetSidebar;