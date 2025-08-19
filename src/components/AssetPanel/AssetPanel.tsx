import React, { useState } from 'react';
import { type SmartDevice } from '../../types';
import AssetTopBar from './AssetTopBar';
import AssetSidebar from './AssetSidebar';
import AssetContent from './AssetContent';
import './AssetPanel.css';

export type TopCategory = 'smart_devices' | 'sensory_modules' | 'audio' | 'templates';

interface AssetPanelProps {
  connectedDevices: SmartDevice[];
  onDeviceSelect?: (device: SmartDevice) => void;
}

const AssetPanel: React.FC<AssetPanelProps> = ({ connectedDevices, onDeviceSelect }) => {
  const [activeTopCategory, setActiveTopCategory] = useState<TopCategory>('smart_devices');
  const [activeSubCategory, setActiveSubCategory] = useState<string>('lights');
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleTopCategoryChange = (category: TopCategory) => {
    setActiveTopCategory(category);
    // Reset sub-category when top category changes
    switch (category) {
      case 'smart_devices':
        setActiveSubCategory('lights');
        break;
      case 'sensory_modules':
        setActiveSubCategory('visual');
        break;
      case 'audio':
        setActiveSubCategory('trending');
        break;
      case 'templates':
        setActiveSubCategory('for_you');
        break;
    }
    setSelectedItem(null);
  };

  const handleSubCategoryChange = (subCategory: string) => {
    setActiveSubCategory(subCategory);
    setSelectedItem(null);
  };

  const handleItemSelect = (item: any) => {
    setSelectedItem(item);
    if (onDeviceSelect && activeTopCategory === 'smart_devices') {
      onDeviceSelect(item);
    }
  };

  return (
    <div className="asset-panel">
      <AssetTopBar
        activeCategory={activeTopCategory}
        onCategoryChange={handleTopCategoryChange}
      />
      <div className="asset-panel-body">
        <AssetSidebar
          activeTopCategory={activeTopCategory}
          activeSubCategory={activeSubCategory}
          onSubCategoryChange={handleSubCategoryChange}
        />
        <AssetContent
          activeTopCategory={activeTopCategory}
          activeSubCategory={activeSubCategory}
          selectedItem={selectedItem}
          onItemSelect={handleItemSelect}
          connectedDevices={connectedDevices}
        />
      </div>
    </div>
  );
};

export default AssetPanel;