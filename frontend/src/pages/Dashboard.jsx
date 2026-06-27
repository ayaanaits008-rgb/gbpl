import React from 'react';

export default function Dashboard({ user }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview and key metrics for your franchise.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
           <div className="w-14 h-14 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold">
              0
           </div>
           <div>
              <p className="text-sm font-medium text-slate-500">Total Connections</p>
              <p className="text-2xl font-bold text-slate-900">Active</p>
           </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
           <div className="w-14 h-14 rounded-xl bg-green-50 text-green-600 flex items-center justify-center text-2xl font-bold">
              ₹0
           </div>
           <div>
              <p className="text-sm font-medium text-slate-500">Revenue</p>
              <p className="text-2xl font-bold text-slate-900">This Month</p>
           </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
           <div className="w-14 h-14 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-2xl font-bold">
              0
           </div>
           <div>
              <p className="text-sm font-medium text-slate-500">Open Tickets</p>
              <p className="text-2xl font-bold text-slate-900">Needs Action</p>
           </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center text-slate-500 min-h-[400px] flex items-center justify-center">
        <p>Detailed charts and graphs will populate here.</p>
      </div>
    </div>
  );
}
