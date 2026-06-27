import { useState } from 'react';
import CountryMaster from './CountryMaster';
import StateMaster from './StateMaster';
import DistrictMaster from './DistrictMaster';
import CityMaster from './CityMaster';
import AreaMaster from './AreaMaster';

export default function LocationMasters() {
  const [activeTab, setActiveTab] = useState('country');

  const tabs = [
    { id: 'country', label: 'Country Master' },
    { id: 'state', label: 'State Master' },
    { id: 'district', label: 'District Master' },
    { id: 'city', label: 'City Master' },
    { id: 'area', label: 'Area Master' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'country': return <CountryMaster />;
      case 'state': return <StateMaster />;
      case 'district': return <DistrictMaster />;
      case 'city': return <CityMaster />;
      case 'area': return <AreaMaster />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Location Master</h1>
          <p className="text-slate-500 text-sm mt-1">Manage hierarchical geographical boundaries and zones</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 overflow-x-auto custom-scrollbar">
        <div className="flex gap-2 min-w-max">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${activeTab === tab.id 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="transition-all duration-300">
        {renderTabContent()}
      </div>
    </div>
  );
}
