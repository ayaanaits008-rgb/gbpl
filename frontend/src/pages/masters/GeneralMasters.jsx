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
    <div className="space-y-6">
      {/* Module Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">General Masters</h1>
        <p className="text-slate-500 mt-1">Configure foundational system data for billing and operations.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }
              `}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content Area */}
      <div className="pt-4">
        {renderTabContent()}
      </div>
    </div>
  );
}
