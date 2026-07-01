import { useState } from 'react';
import { Ticket, List, Layers, BookOpen } from 'lucide-react';

export default function TicketModule() {
  const [activeTab, setActiveTab] = useState('manage');

  const menuItems = [
    {
      id: 'manage',
      label: 'Manage Tickets',
      description: 'View, search, and manage all support tickets',
      icon: Ticket,
      component: () => import('./ManageTickets').then(mod => mod.default)
    },
    {
      id: 'create',
      label: 'Create Ticket',
      description: 'Create a new support ticket for a subscriber',
      icon: List,
      component: () => import('./TicketForm').then(mod => mod.default)
    },
    {
      id: 'lifecycle',
      label: 'Ticket Lifecycle',
      description: 'Understand ticket workflow and statuses',
      icon: Layers,
      component: () => import('./TicketLifecycle').then(mod => mod.default)
    },
    {
      id: 'importance',
      label: 'Business Importance',
      description: 'Learn why ticket management is critical',
      icon: BookOpen,
      component: () => import('./BusinessImportance').then(mod => mod.default)
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">Ticket Management System</h1>
        <p className="text-slate-500 text-sm mt-1">Comprehensive customer support ticket management for your ISP</p>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`rounded-lg border-2 p-4 text-left transition-all ${
                activeTab === item.id
                  ? 'bg-blue-50 border-blue-600 text-blue-600'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Icon className="w-6 h-6 mb-2" />
              <p className="font-semibold text-sm">{item.label}</p>
              <p className="text-xs text-slate-500 mt-1">{item.description}</p>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-8">
        {activeTab === 'manage' && <ManageTicketsComponent />}
        {activeTab === 'create' && <TicketFormComponent />}
        {activeTab === 'lifecycle' && <TicketLifecycleComponent />}
        {activeTab === 'importance' && <BusinessImportanceComponent />}
      </div>
    </div>
  );
}

// Import components
function ManageTicketsComponent() {
  return (
    <div className="text-center py-8">
      <p className="text-slate-500">Loading Manage Tickets...</p>
    </div>
  );
}

function TicketFormComponent() {
  return (
    <div className="text-center py-8">
      <p className="text-slate-500">Loading Ticket Form...</p>
    </div>
  );
}

function TicketLifecycleComponent() {
  return (
    <div className="text-center py-8">
      <p className="text-slate-500">Loading Ticket Lifecycle...</p>
    </div>
  );
}

function BusinessImportanceComponent() {
  return (
    <div className="text-center py-8">
      <p className="text-slate-500">Loading Business Importance...</p>
    </div>
  );
}
