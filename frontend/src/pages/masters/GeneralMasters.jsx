import { useState } from 'react';
import BankMaster from './BankMaster';
import DocumentCategoryMaster from './DocumentCategoryMaster';
import DocumentHeadMaster from './DocumentHeadMaster';
import GSTMaster from './GSTMaster';
import SalutationMaster from './SalutationMaster';

export default function GeneralMasters() {
  const [activeTab, setActiveTab] = useState('bank');

  const tabs = [
    { id: 'bank', name: 'Bank Master' },
    { id: 'docCategory', name: 'Document Category Master' },
    { id: 'docHead', name: 'Document Head Master' },
    { id: 'gst', name: 'GST Master' },
    { id: 'salutation', name: 'Salutation Master' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'bank': return <BankMaster />;
      case 'docCategory': return <DocumentCategoryMaster />;
      case 'docHead': return <DocumentHeadMaster />;
      case 'gst': return <GSTMaster />;
      case 'salutation': return <SalutationMaster />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">General Masters</h1>
          <p className="text-slate-500 text-sm mt-1">Configure foundational system data for billing and operations</p>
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
      <div className="transition-all duration-300">
        {renderTabContent()}
      </div>
    </div>
  );
}
