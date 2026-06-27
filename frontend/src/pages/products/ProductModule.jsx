import { useState } from 'react';
import BandwidthMaster from './BandwidthMaster';
import PlanMaster from './PlanMaster';
import ProviderMaster from './ProviderMaster';
import AddonChargeMaster from './AddonChargeMaster';
import DiscountCouponMaster from './DiscountCouponMaster';
import NoteHeadMaster from './NoteHeadMaster';

export default function ProductModule() {
  const [activeTab, setActiveTab] = useState('bandwidth');

  const tabs = [
    { id: 'bandwidth', name: 'Bandwidth Config' },
    { id: 'plan', name: 'Plan Master' },
    { id: 'provider', name: 'Provider Master' },
    { id: 'addon', name: 'Add-on Charges' },
    { id: 'coupon', name: 'Discount Coupons' },
    { id: 'note', name: 'Note Head' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'bandwidth': return <BandwidthMaster />;
      case 'plan': return <PlanMaster />;
      case 'provider': return <ProviderMaster />;
      case 'addon': return <AddonChargeMaster />;
      case 'coupon': return <DiscountCouponMaster />;
      case 'note': return <NoteHeadMaster />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Product Module</h1>
          <p className="text-slate-500 text-sm mt-1">Manage broadband bandwidth profiles, internet plans, and pricing</p>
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
