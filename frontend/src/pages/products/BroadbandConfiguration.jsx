import { useState } from 'react';
import BandwidthMaster from './BandwidthMaster';
import PlanMaster from './PlanMaster';

export default function BroadbandConfiguration() {
  const [activeTab, setActiveTab] = useState('bandwidth');

  const tabs = [
    { id: 'bandwidth', name: 'Bandwidth Master' },
    { id: 'plan', name: 'Plan Master' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'bandwidth': return <BandwidthMaster />;
      case 'plan': return <PlanMaster />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Broadband Configuration</h1>
          <p className="text-slate-500 text-sm mt-1">Manage bandwidth speed profiles and internet plans</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 overflow-x-auto custom-scrollbar">
        <div className="flex gap-2 min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
                ${activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }
              `}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="transition-all duration-300 mt-4">
        {renderTabContent()}
      </div>
    </div>
  );
}
