import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Search, ChevronLeft, ChevronRight, X, Globe } from 'lucide-react';

export default function PlanMaster() {
  const [plans, setPlans] = useState([]);
  const [bandwidths, setBandwidths] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editId, setEditId] = useState(null);
  
  // Form State
  const [name, setName] = useState('');
  const [planType, setPlanType] = useState('Unlimited');
  const [bandwidthId, setBandwidthId] = useState('');
  const [providerId, setProviderId] = useState('');
  const [sacCode, setSacCode] = useState('998421');
  const [planFor, setPlanFor] = useState('Residential');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [validityDays, setValidityDays] = useState('30');
  const [sellingPrice, setSellingPrice] = useState('');
  const [taxSelection, setTaxSelection] = useState('Exclusive');
  const [isDemo, setIsDemo] = useState(false);
  const [rechargeOnPortal, setRechargeOnPortal] = useState(true);
  const [renewable, setRenewable] = useState(true);
  const [autoRenewable, setAutoRenewable] = useState(false);
  const [allowReversal, setAllowReversal] = useState(true);
  const [status, setStatus] = useState('Active');

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    try {
      const [planRes, bwRes, provRes] = await Promise.all([
        fetch('http://localhost:5000/api/products/plans', { credentials: 'include' }),
        fetch('http://localhost:5000/api/products/bandwidths', { credentials: 'include' }),
        fetch('http://localhost:5000/api/products/providers', { credentials: 'include' })
      ]);
      
      if (planRes.ok) setPlans(await planRes.json());
      if (bwRes.ok) setBandwidths(await bwRes.json());
      if (provRes.ok) setProviders(await provRes.json());
    } catch (err) {
      toast.error('Network error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const resetForm = () => {
    setEditId(null); setName(''); setPlanType('Unlimited'); setBandwidthId(''); setProviderId('');
    setSacCode('998421'); setPlanFor('Residential'); setEffectiveDate(''); setValidityDays('30');
    setSellingPrice(''); setTaxSelection('Exclusive'); setIsDemo(false); setRechargeOnPortal(true);
    setRenewable(true); setAutoRenewable(false); setAllowReversal(true); setStatus('Active');
  };

  const handleEdit = (p) => {
    setEditId(p.id); setName(p.name); setPlanType(p.plan_type); setBandwidthId(p.bandwidth_id);
    setProviderId(p.provider_id || ''); setSacCode(p.sac_code || ''); setPlanFor(p.plan_for);
    setEffectiveDate(p.effective_date ? p.effective_date.split('T')[0] : '');
    setValidityDays(p.validity_days); setSellingPrice(p.selling_price); setTaxSelection(p.tax_selection);
    setIsDemo(p.is_demo); setRechargeOnPortal(p.recharge_on_portal); setRenewable(p.renewable);
    setAutoRenewable(p.auto_renewable); setAllowReversal(p.allow_reversal); setStatus(p.status);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !planType || !bandwidthId || !validityDays || !sellingPrice) return toast.error('Please fill required fields');

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating...' : 'Adding...');
    const url = editId ? `http://localhost:5000/api/products/plans/${editId}` : 'http://localhost:5000/api/products/plans';
    
    const payload = {
      name, plan_type: planType, bandwidth_id: bandwidthId, provider_id: providerId || null,
      sac_code: sacCode, plan_for: planFor, effective_date: effectiveDate || null, validity_days: validityDays,
      selling_price: sellingPrice, tax_selection: taxSelection, is_demo: isDemo, recharge_on_portal: rechargeOnPortal,
      renewable, auto_renewable: autoRenewable, allow_reversal: allowReversal, status
    };

    try {
      const response = await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(editId ? 'Plan updated!' : 'Plan added!', { id: loadingToast });
        resetForm();
        fetchData();
      } else {
        toast.error(data.error || 'Failed to save', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this plan?')) return;
    const loadingToast = toast.loading('Deleting...');
    try {
      const response = await fetch(`http://localhost:5000/api/products/plans/${id}`, { method: 'DELETE', credentials: 'include' });
      if (response.ok) {
        toast.success('Deleted successfully!', { id: loadingToast });
        fetchData();
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete (may be in use)', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  const filtered = plans.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  useEffect(() => setCurrentPage(1), [searchTerm]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
      <div className="xl:col-span-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">Internet Plans</h2>
            <div className="relative w-full sm:w-64">
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search plans..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading plans...</div>
          ) : plans.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No plans found.</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No matches found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Plan Name</th>
                      <th className="px-6 py-4">Type / For</th>
                      <th className="px-6 py-4">Bandwidth</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Validity</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium">{p.plan_type}</div>
                          <div className="text-xs text-slate-400">{p.plan_for}</div>
                        </td>
                        <td className="px-6 py-4 text-blue-600 font-medium">{p.bandwidth_name || 'N/A'}</td>
                        <td className="px-6 py-4 text-emerald-600 font-medium">₹{p.selling_price}</td>
                        <td className="px-6 py-4">{p.validity_days} Days</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${p.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => { handleEdit(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)}</span>
                  <div className="flex gap-1">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-1.5 rounded-lg border hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-1.5 rounded-lg border hover:bg-slate-50 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="xl:col-span-4 mt-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Globe className="w-5 h-5 text-blue-600" />
              {editId ? 'Edit Plan Configuration' : 'Create New Plan'}
            </h2>
            {editId && <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>}
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Detail Section */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Basic Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Plan Name *</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" placeholder="e.g. 40 mbps unlimited" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Plan Type</label>
                  <select value={planType} onChange={(e) => setPlanType(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="Unlimited">Unlimited</option>
                    <option value="FUP">FUP</option>
                    <option value="Prepaid">Prepaid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bandwidth *</label>
                  <select value={bandwidthId} onChange={(e) => setBandwidthId(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required>
                    <option value="">Select Bandwidth...</option>
                    {bandwidths.map(b => <option key={b.id} value={b.id}>{b.name} (↓{b.down_mbps} ↑{b.up_mbps})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Hardware Provider</label>
                  <select value={providerId} onChange={(e) => setProviderId(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="">None / Not Required</option>
                    {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Plan For</label>
                  <select value={planFor} onChange={(e) => setPlanFor(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="SME">SME</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sales Policy Section */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Sales Policy & Pricing</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Selling Price (₹) *</label>
                  <input type="number" min="0" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-medium text-emerald-600" placeholder="500.00" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Validity (Days) *</label>
                  <input type="number" min="1" value={validityDays} onChange={(e) => setValidityDays(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tax Selection</label>
                  <select value={taxSelection} onChange={(e) => setTaxSelection(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                    <option value="Exclusive">Exclusive of Tax</option>
                    <option value="Inclusive">Inclusive of Tax</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">SAC Code</label>
                  <input type="text" value={sacCode} onChange={(e) => setSacCode(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                </div>
              </div>
            </div>

            {/* Toggles & Options */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Toggles & Features</h3>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Mark as Demo</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={rechargeOnPortal} onChange={(e) => setRechargeOnPortal(e.target.checked)} className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Recharge on Portal</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={renewable} onChange={(e) => setRenewable(e.target.checked)} className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Renewable</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={autoRenewable} onChange={(e) => setAutoRenewable(e.target.checked)} className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Auto Renewable</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={allowReversal} onChange={(e) => setAllowReversal(e.target.checked)} className="w-5 h-5 text-blue-600 rounded border-slate-300 focus:ring-blue-500" />
                  <span className="text-sm font-medium text-slate-700">Allow Reversal</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button type="submit" disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-8 py-3 flex items-center justify-center gap-2">
                {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editId ? 'Save Configuration' : 'Create Plan'}
              </button>
            </div>
          </form>
        </div>
      </div>

    </div>
  );
}
