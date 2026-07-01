import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FileText, Calendar, Filter, Save, Upload, Trash2, X, Plus, Clock, Download, Printer, Search, ChevronLeft, ChevronRight, Check, Activity, Users, Box, Building, Settings, DollarSign
} from 'lucide-react';

export default function ReportsGeneration() {
  // --- Form State ---
  const [reportType, setReportType] = useState('product_detail');
  const [summaryFormat, setSummaryFormat] = useState('composition_summary');
  
  const [dateRangeType, setDateRangeType] = useState('This Month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [organization, setOrganization] = useState('');
  const [policy, setPolicy] = useState('');
  const [plan, setPlan] = useState('');
  const [composition, setComposition] = useState('');
  const [shareType, setShareType] = useState('');

  // --- Data State ---
  const [options, setOptions] = useState({ organizations: [], policies: [], plans: [], compositions: [], shareTypes: [] });
  const [reportData, setReportData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- Table State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // --- Modal States ---
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  
  // --- Template State ---
  const [templates, setTemplates] = useState([]);
  const [templateName, setTemplateName] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  // --- Schedule State ---
  const [scheduleData, setScheduleData] = useState({ schedule_type: 'Weekly', timezone: 'UTC', emails: '' });

  useEffect(() => {
    fetchOptions();
    fetchTemplates();
  }, []);

  const fetchOptions = async () => {
    try {
      const res = await fetch('/api/reports/options', { credentials: 'include' });
      if (res.ok) setOptions(await res.json());
    } catch (err) {
      toast.error('Failed to load options');
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/reports/templates', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setTemplates(data);
        const def = data.find(t => t.is_default);
        if (def && reportData.length === 0) loadTemplateConfig(def);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTemplateConfig = (t) => {
    setReportType(t.report_type_id === 1 ? 'product_detail' : 'product_detail'); // Simplified map
    setDateRangeType(t.date_range_type || 'This Month');
    setStartDate(t.start_date ? t.start_date.split('T')[0] : '');
    setEndDate(t.end_date ? t.end_date.split('T')[0] : '');
    setOrganization(t.organization_id || '');
    setPolicy(t.policy_id || '');
    setPlan(t.plan_id || '');
    setComposition(t.composition_id || '');
    setShareType(t.share_type_id || '');
  };

  const handleGenerate = async () => {
    setLoading(true);
    setReportData([]);
    setSummary(null);
    setCurrentPage(1);
    
    try {
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          report_type: reportType,
          date_range_type: dateRangeType,
          start_date: startDate,
          end_date: endDate,
          organization_id: organization || null,
          policy_id: policy || null,
          plan_id: plan || null,
          composition_id: composition || null,
          share_type_id: shareType || null
        })
      });
      const data = await res.json();
      if (res.ok) {
        setReportData(data.report);
        setSummary(data.summary);
        toast.success(`Generated ${data.report.length} records`);
      } else {
        toast.error(data.error || 'Generation failed');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName) return toast.error("Template name required");
    const loadId = toast.loading('Saving template...');
    try {
      const res = await fetch('/api/reports/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: templateName,
          report_type_id: 1, // hardcoded to product_detail for now
          organization_id: organization || null,
          policy_id: policy || null,
          plan_id: plan || null,
          composition_id: composition || null,
          share_type_id: shareType || null,
          date_range_type: dateRangeType,
          start_date: startDate,
          end_date: endDate,
          is_default: isDefault
        })
      });
      if (res.ok) {
        toast.success('Template saved', { id: loadId });
        setShowSaveModal(false);
        fetchTemplates();
      } else {
        toast.error('Failed to save', { id: loadId });
      }
    } catch (err) {
      toast.error('Network error', { id: loadId });
    }
  };

  const deleteTemplate = async (id) => {
    try {
      const res = await fetch(`/api/reports/templates/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        toast.success('Template deleted');
        fetchTemplates();
      }
    } catch (err) {}
  };

  const handleSchedule = async () => {
    if (!templates.length) return toast.error("Please save a template first to schedule it.");
    const defTpl = templates[0].id; // using first available template
    
    const loadId = toast.loading('Scheduling report...');
    try {
      const res = await fetch('/api/reports/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: `${scheduleData.schedule_type} Auto Report`,
          template_id: defTpl,
          schedule_type: scheduleData.schedule_type,
          timezone: scheduleData.timezone,
          email_delivery: true,
          emails: scheduleData.emails
        })
      });
      if (res.ok) {
        toast.success('Report scheduled!', { id: loadId });
        setShowScheduleModal(false);
      } else {
        toast.error('Failed to schedule', { id: loadId });
      }
    } catch (err) {
      toast.error('Network error', { id: loadId });
    }
  };

  const handleClear = () => {
    setReportType('product_detail');
    setDateRangeType('This Month');
    setOrganization(''); setPolicy(''); setPlan(''); setComposition(''); setShareType('');
    setReportData([]); setSummary(null);
  };

  const exportCSV = () => {
    if (!reportData.length) return;
    const headers = ['Plan ID', 'Plan Name', 'Type', 'Bandwidth', 'Provider', 'Selling Price', 'Policy', 'Composition', 'Share Type', 'Organization'];
    const csvContent = [
      headers.join(','),
      ...reportData.map(r => [r.plan_id, r.plan_name, r.plan_type, r.bandwidth, r.provider, r.selling_price, r.policy, r.composition, r.share_type, r.organization].map(v => `"${v || ''}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Filtering & Pagination ---
  const filteredData = useMemo(() => {
    return reportData.filter(item => 
      (item.plan_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.provider?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (item.organization?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }, [reportData, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      {/* HEADER & QUICK ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Reports Generation</h1>
          <p className="text-slate-500 text-sm mt-1">Configure, generate, and schedule enterprise business reports</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleClear} className="px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium transition-colors">Clear</button>
          <button onClick={() => setShowLoadModal(true)} className="px-4 py-2 text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium flex items-center gap-2"><Upload className="w-4 h-4"/> Load Template</button>
          <button onClick={() => setShowSaveModal(true)} className="px-4 py-2 text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 font-medium flex items-center gap-2"><Save className="w-4 h-4"/> Save Template</button>
          <button onClick={() => setShowScheduleModal(true)} className="px-4 py-2 text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 font-medium flex items-center gap-2"><Clock className="w-4 h-4"/> Schedule</button>
        </div>
      </div>

      {/* CONFIGURATION SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Settings className="w-5 h-5 text-blue-600"/> Report Configuration</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Core Settings */}
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Report Type</label>
                <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={reportType} onChange={e => setReportType(e.target.value)}>
                  <option value="product_detail">Product Detail & Performance</option>
                  <option value="subscriber_summary">Subscriber Summary</option>
                  <option value="financial_report">Financial Overview</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Format</label>
                <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={summaryFormat} onChange={e => setSummaryFormat(e.target.value)}>
                  <option value="composition_summary">Composition Summary</option>
                  <option value="detailed">Detailed View</option>
                </select>
              </div>
            </div>

            {/* Date Range */}
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Date Range</label>
              <div className="flex gap-2">
                <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={dateRangeType} onChange={e => setDateRangeType(e.target.value)}>
                  <option value="Today">Today</option>
                  <option value="Yesterday">Yesterday</option>
                  <option value="Last 7 Days">Last 7 Days</option>
                  <option value="Last 30 Days">Last 30 Days</option>
                  <option value="This Month">This Month</option>
                  <option value="Last Month">Last Month</option>
                  <option value="All Time">All Time</option>
                  <option value="Custom">Custom Range...</option>
                </select>
                {dateRangeType === 'Custom' && (
                  <div className="flex gap-2 w-full">
                    <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" />
                    <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none" />
                  </div>
                )}
              </div>
            </div>

            {/* Additional Filters */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Organization</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={organization} onChange={e => setOrganization(e.target.value)}>
                <option value="">All Organizations</option>
                {options.organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Policy</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={policy} onChange={e => setPolicy(e.target.value)}>
                <option value="">All Policies</option>
                {options.policies.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Plan</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={plan} onChange={e => setPlan(e.target.value)}>
                <option value="">All Plans</option>
                {options.plans.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Composition</label>
              <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" value={composition} onChange={e => setComposition(e.target.value)}>
                <option value="">All Compositions</option>
                {options.compositions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
           <button onClick={handleGenerate} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-8 py-3 flex items-center justify-center gap-2 transition-colors disabled:opacity-70 shadow-sm shadow-blue-500/20">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Activity className="w-5 h-5" />}
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
        </div>
      </div>

      {/* REPORT PREVIEW & SUMMARY */}
      {summary && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-end gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Report Preview</h2>
              <p className="text-slate-500 text-sm">Generated on {new Date().toLocaleString()} &bull; {reportData.length} records found</p>
            </div>
            <div className="flex gap-2">
               <button onClick={exportCSV} className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-medium flex items-center gap-2"><Download className="w-4 h-4"/> CSV</button>
               <button onClick={() => window.print()} className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 rounded-lg font-medium flex items-center gap-2"><Printer className="w-4 h-4"/> Print</button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-2"><DollarSign className="w-5 h-5 text-blue-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total Revenue</p>
              <p className="text-xl font-bold text-slate-800 mt-1">${summary.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center mb-2"><Activity className="w-5 h-5 text-emerald-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Total AGR</p>
              <p className="text-xl font-bold text-slate-800 mt-1">${summary.agr.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center mb-2"><FileText className="w-5 h-5 text-purple-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Commission</p>
              <p className="text-xl font-bold text-slate-800 mt-1">${summary.commission.toLocaleString()}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center mb-2"><FileText className="w-5 h-5 text-amber-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Policies</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{summary.policies}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center mb-2"><Box className="w-5 h-5 text-rose-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Products</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{summary.products}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center mb-2"><Building className="w-5 h-5 text-indigo-600"/></div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Organizations</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{summary.organizations}</p>
            </div>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <div className="relative w-64">
                  <input type="text" value={searchTerm} onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}} placeholder="Search in report..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Plan Name</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Policy</th>
                      <th className="px-6 py-4">Organization</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentData.map(row => (
                      <tr key={row.plan_id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-800">#{row.plan_id}</td>
                        <td className="px-6 py-4">{row.plan_name}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-md">{row.plan_type}</span>
                        </td>
                        <td className="px-6 py-4">${Number(row.selling_price).toFixed(2)}</td>
                        <td className="px-6 py-4 text-slate-500">{row.policy || '-'}</td>
                        <td className="px-6 py-4 text-slate-500">{row.organization || '-'}</td>
                      </tr>
                    ))}
                    {currentData.length === 0 && (
                      <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">No matching records found.</td></tr>
                    )}
                  </tbody>
               </table>
             </div>
             {/* Pagination */}
             {totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
                  <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MODALS --- */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">Save Template</h2>
              <button onClick={() => setShowSaveModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Template Name *</label>
                <input type="text" value={templateName} onChange={e=>setTemplateName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" placeholder="e.g. Monthly Revenue Report" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isDefault} onChange={e=>setIsDefault(e.target.checked)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-700 font-medium">Set as Default Template</span>
              </label>
              <button onClick={handleSaveTemplate} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 mt-4">Save Template</button>
            </div>
          </div>
        </div>
      )}

      {showLoadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in max-h-[80vh] flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">Load Template</h2>
              <button onClick={() => setShowLoadModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3">
              {templates.length === 0 ? <p className="text-slate-500 text-center">No saved templates</p> : templates.map(t => (
                <div key={t.id} className="flex justify-between items-center p-4 border border-slate-200 rounded-xl hover:border-blue-300 transition-colors bg-white">
                  <div>
                    <h4 className="font-semibold text-slate-800 flex items-center gap-2">{t.name} {t.is_default && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">Default</span>}</h4>
                    <p className="text-xs text-slate-500 mt-1">Created {new Date(t.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                     <button onClick={() => { loadTemplateConfig(t); setShowLoadModal(false); toast.success('Template loaded'); }} className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium rounded-lg text-sm">Load</button>
                     <button onClick={() => deleteTemplate(t.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 className="w-4 h-4"/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">Schedule Report</h2>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Schedule Type</label>
                <select value={scheduleData.schedule_type} onChange={e=>setScheduleData({...scheduleData, schedule_type: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                  <option value="Daily">Daily</option><option value="Weekly">Weekly</option><option value="Monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Timezone</label>
                <input type="text" value={scheduleData.timezone} onChange={e=>setScheduleData({...scheduleData, timezone: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Delivery Email(s)</label>
                <input type="text" value={scheduleData.emails} onChange={e=>setScheduleData({...scheduleData, emails: e.target.value})} placeholder="admin@isp.com, billing@isp.com" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
              <p className="text-xs text-slate-500 mt-2 italic">Note: Ensure you have saved a template first before scheduling.</p>
              <button onClick={handleSchedule} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl px-4 py-2.5 mt-4">Confirm Schedule</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
