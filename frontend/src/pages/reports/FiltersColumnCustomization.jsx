import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Settings, Save, Upload, Trash2, X, Activity, Eye, EyeOff, LayoutPanelLeft, DollarSign, GripVertical, Pin, CheckCircle2, RefreshCw, ChevronLeft, ChevronRight, LayoutTemplate
} from 'lucide-react';

const INITIAL_COLUMNS = [
  { id: 'plan_id', label: 'Plan ID', visible: true, pinned: true, required: true, financial: false },
  { id: 'plan_name', label: 'Plan Name', visible: true, pinned: false, required: true, financial: false },
  { id: 'plan_type', label: 'Plan Type', visible: true, pinned: false, required: false, financial: false },
  { id: 'bandwidth', label: 'Bandwidth', visible: true, pinned: false, required: false, financial: false },
  { id: 'provider', label: 'Provider', visible: true, pinned: false, required: false, financial: false },
  { id: 'selling_price', label: 'Revenue / Price', visible: true, pinned: false, required: false, financial: true },
  { id: 'policy', label: 'Policy', visible: true, pinned: false, required: false, financial: false },
  { id: 'composition', label: 'Composition', visible: true, pinned: false, required: false, financial: true },
  { id: 'share_type', label: 'Share Type', visible: true, pinned: false, required: false, financial: true },
  { id: 'organization', label: 'Organization', visible: true, pinned: false, required: false, financial: false }
];

export default function FiltersColumnCustomization() {
  // --- State ---
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({ organizations: [], policies: [], plans: [], compositions: [], shareTypes: [] });
  
  // Layout Management
  const [layouts, setLayouts] = useState([]);
  const [defaultLayoutId, setDefaultLayoutId] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [layoutName, setLayoutName] = useState('');
  const [isDefaultLayout, setIsDefaultLayout] = useState(false);
  
  // Customization State
  const [filters, setFilters] = useState({
    organization_id: 'all', policy_id: 'all', plan_id: 'all', composition_id: 'all', share_type_id: 'all',
    date_type: 'All Time', min_revenue: '', min_agr: ''
  });
  const [columns, setColumns] = useState(INITIAL_COLUMNS);
  
  // Preview State
  const [previewData, setPreviewData] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Drag & Drop State
  const dragItem = useRef(null);
  const dragOverItem = useRef(null);

  useEffect(() => {
    fetchOptions();
    fetchLayouts();
  }, []);

  useEffect(() => {
    // Only run preview automatically if options have loaded (to avoid double fetch)
    if (options.organizations.length > 0) {
      generatePreview();
    }
  }, [filters, columns]); // Re-run preview when filters change. (Note: in a real enterprise app, debouncing or a manual "Apply" might be used, but live preview is requested)

  const fetchOptions = async () => {
    try {
      const res = await fetch('/api/reports/options', { credentials: 'include' });
      if (res.ok) setOptions(await res.json());
    } catch (err) {
      toast.error('Failed to load filter options');
    }
  };

  const fetchLayouts = async () => {
    try {
      const res = await fetch('/api/customization/layouts', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setLayouts(data.layouts);
        setDefaultLayoutId(data.defaultLayoutId);
        
        if (data.defaultLayoutId && data.layouts.length > 0) {
          const def = data.layouts.find(l => l.id === data.defaultLayoutId);
          if (def) loadLayout(def);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadLayout = (layout) => {
    if (layout.filter_config) setFilters(layout.filter_config);
    if (layout.column_config) {
      // Merge with initial columns to prevent missing keys on updates
      const savedCols = layout.column_config;
      const merged = savedCols.map(sc => {
        const base = INITIAL_COLUMNS.find(ic => ic.id === sc.id);
        return base ? { ...base, ...sc } : sc;
      });
      setColumns(merged);
    }
  };

  const generatePreview = async () => {
    setPreviewLoading(true);
    try {
      const res = await fetch('/api/customization/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ filters })
      });
      if (res.ok) {
        const data = await res.json();
        setPreviewData(data.previewData);
      }
    } catch (err) {
      console.error("Preview failed", err);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSaveLayout = async () => {
    if (!layoutName) return toast.error("Layout name required");
    const loadId = toast.loading('Saving layout...');
    try {
      const res = await fetch('/api/customization/layouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: layoutName, filters, columns, is_default: isDefaultLayout })
      });
      if (res.ok) {
        toast.success('Layout saved', { id: loadId });
        setShowSaveModal(false);
        fetchLayouts();
      } else {
        toast.error('Failed to save', { id: loadId });
      }
    } catch (err) {
      toast.error('Network error', { id: loadId });
    }
  };

  const deleteLayout = async (id) => {
    try {
      const res = await fetch(`/api/customization/layouts/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        toast.success('Layout deleted');
        fetchLayouts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const setDefaultLayout = async (id) => {
    try {
      const res = await fetch(`/api/customization/layouts/${id}/default`, { method: 'PUT', credentials: 'include' });
      if (res.ok) {
        toast.success('Default layout updated');
        fetchLayouts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFilterChange = (key, value) => setFilters(prev => ({ ...prev, [key]: value }));

  const toggleColumnVisibility = (id) => {
    setColumns(cols => cols.map(c => {
      if (c.id === id) {
        if (c.required) return c; // block hiding required
        return { ...c, visible: !c.visible };
      }
      return c;
    }));
  };

  const toggleColumnPin = (id) => {
    setColumns(cols => cols.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c));
  };

  // --- HTML5 Drag & Drop Logic ---
  const handleDragStart = (e, index) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = "move";
    // Slight opacity to show moving
    e.target.style.opacity = '0.5';
  };

  const handleDragEnter = (e, index) => {
    dragOverItem.current = index;
    e.preventDefault(); // necessary for drop to work
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const newCols = [...columns];
      const dragged = newCols.splice(dragItem.current, 1)[0];
      newCols.splice(dragOverItem.current, 0, dragged);
      setColumns(newCols);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  // --- Presets ---
  const applyPreset = (type) => {
    setColumns(cols => cols.map(c => {
      if (c.required) return { ...c, visible: true };
      if (type === 'all') return { ...c, visible: true };
      if (type === 'financial_only') return { ...c, visible: c.financial };
      if (type === 'hide_financial') return { ...c, visible: !c.financial };
      return c;
    }));
  };

  const resetAll = () => {
    setFilters({ organization_id: 'all', policy_id: 'all', plan_id: 'all', composition_id: 'all', share_type_id: 'all', date_type: 'All Time', min_revenue: '', min_agr: '' });
    setColumns(INITIAL_COLUMNS);
  };

  // Ensure pinned columns appear first in preview
  const visibleOrderedColumns = useMemo(() => {
    const visible = columns.filter(c => c.visible);
    return [
      ...visible.filter(c => c.pinned),
      ...visible.filter(c => !c.pinned)
    ];
  }, [columns]);

  return (
    <div className="space-y-6 pb-20">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Layout & Customization Studio</h1>
          <p className="text-slate-500 text-sm mt-1">Design, filter, and save your enterprise report layouts</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/reports/generation" className="px-4 py-2 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 font-medium transition-colors">Return to Reports</Link>
          <button onClick={() => setShowSaveModal(true)} className="px-4 py-2 text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 font-medium flex items-center gap-2"><Save className="w-4 h-4"/> Save Layout</button>
        </div>
      </div>

      {/* SAVED LAYOUTS BAR */}
      {layouts.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {layouts.map(l => (
            <div key={l.id} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${defaultLayoutId === l.id ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-slate-200'} shrink-0`}>
              <button onClick={() => loadLayout(l)} className={`font-semibold text-sm ${defaultLayoutId === l.id ? 'text-blue-800' : 'text-slate-700'} hover:text-blue-600 transition-colors flex items-center gap-2`}>
                <LayoutTemplate className="w-4 h-4"/> {l.name}
              </button>
              <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
                {defaultLayoutId !== l.id && <button onClick={() => setDefaultLayout(l.id)} title="Set Default" className="text-slate-400 hover:text-amber-500 p-1"><CheckCircle2 className="w-4 h-4"/></button>}
                <button onClick={() => deleteLayout(l.id)} title="Delete" className="text-slate-400 hover:text-rose-500 p-1"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: FILTERS & SETTINGS */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Advanced Filters */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-800 flex items-center gap-2"><Settings className="w-4 h-4 text-slate-500"/> Advanced Filters</h2>
              <button onClick={resetAll} className="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1"><RefreshCw className="w-3 h-3"/> Reset</button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Organization</label>
                <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/50" value={filters.organization_id} onChange={e => handleFilterChange('organization_id', e.target.value)}>
                  <option value="all">All Organizations</option>
                  {options.organizations.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Policy</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" value={filters.policy_id} onChange={e => handleFilterChange('policy_id', e.target.value)}>
                    <option value="all">All</option>
                    {options.policies.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Plan</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" value={filters.plan_id} onChange={e => handleFilterChange('plan_id', e.target.value)}>
                    <option value="all">All</option>
                    {options.plans.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Composition</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" value={filters.composition_id} onChange={e => handleFilterChange('composition_id', e.target.value)}>
                    <option value="all">All</option>
                    {options.compositions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Share Type</label>
                  <select className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" value={filters.share_type_id} onChange={e => handleFilterChange('share_type_id', e.target.value)}>
                    <option value="all">All</option>
                    {options.shareTypes.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wider">Financial Minimums</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
                    <input type="number" placeholder="Min Revenue" value={filters.min_revenue} onChange={e => handleFilterChange('min_revenue', e.target.value)} className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                  </div>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
                    <input type="number" placeholder="Min AGR" value={filters.min_agr} onChange={e => handleFilterChange('min_agr', e.target.value)} className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: COLUMN CUSTOMIZATION & PREVIEW */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Column Customizer */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
               <h2 className="text-base font-bold text-slate-800 flex items-center gap-2"><LayoutPanelLeft className="w-4 h-4 text-blue-500"/> Column Customization</h2>
               <div className="flex gap-2">
                 <button onClick={()=>applyPreset('all')} className="text-xs px-2 py-1 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 font-medium">Show All</button>
                 <button onClick={()=>applyPreset('financial_only')} className="text-xs px-2 py-1 bg-emerald-100 text-emerald-800 rounded hover:bg-emerald-200 font-medium">Financials Only</button>
                 <button onClick={()=>applyPreset('hide_financial')} className="text-xs px-2 py-1 bg-rose-100 text-rose-800 rounded hover:bg-rose-200 font-medium">Hide Financials</button>
               </div>
            </div>
            
            <div className="p-4">
              <p className="text-xs text-slate-500 mb-4">Drag and drop rows to reorder columns. Click icons to pin or hide fields.</p>
              <div className="space-y-2">
                {columns.map((col, index) => (
                  <div 
                    key={col.id} 
                    draggable 
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragEnter={(e) => handleDragEnter(e, index)}
                    onDragEnd={handleDragEnd}
                    onDragOver={(e) => e.preventDefault()}
                    className={`flex items-center justify-between p-3 rounded-xl border ${col.visible ? 'border-slate-200 bg-white shadow-sm' : 'border-slate-100 bg-slate-50 opacity-70'} hover:border-blue-300 transition-all cursor-move`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-5 h-5 text-slate-400" />
                      <div className="flex flex-col">
                        <span className={`text-sm font-semibold ${col.visible ? 'text-slate-800' : 'text-slate-500'}`}>{col.label}</span>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider">{col.id}</span>
                      </div>
                      {col.required && <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">Required</span>}
                      {col.financial && <span className="ml-2 px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded uppercase flex items-center gap-1"><DollarSign className="w-3 h-3"/> Financial</span>}
                    </div>
                    <div className="flex items-center gap-2">
                       <button onClick={()=>toggleColumnPin(col.id)} className={`p-1.5 rounded-lg transition-colors ${col.pinned ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`} title={col.pinned ? "Unpin" : "Pin to left"}>
                         <Pin className="w-4 h-4" />
                       </button>
                       <button onClick={()=>toggleColumnVisibility(col.id)} disabled={col.required} className={`p-1.5 rounded-lg transition-colors ${col.visible ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'} disabled:opacity-50 disabled:cursor-not-allowed`} title={col.visible ? "Hide" : "Show"}>
                         {col.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* LIVE PREVIEW TABLE */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0">
               <h2 className="text-base font-bold text-slate-800 flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-500"/> Live Preview</h2>
               <div className="flex items-center gap-2">
                 {previewLoading && <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"/>}
                 <span className="text-xs text-slate-500 font-medium">Max 50 rows</span>
               </div>
            </div>
            <div className="overflow-auto grow custom-scrollbar relative">
              {previewData.length === 0 && !previewLoading ? (
                 <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">No data matches current filters.</div>
              ) : (
                <table className="w-full text-left text-sm text-slate-600 whitespace-nowrap">
                  <thead className="bg-slate-50 text-slate-700 font-semibold sticky top-0 z-10 shadow-sm border-b border-slate-200">
                    <tr>
                      {visibleOrderedColumns.map(c => (
                        <th key={c.id} className={`px-4 py-3 ${c.pinned ? 'sticky left-0 bg-slate-50 z-20 border-r border-slate-200' : ''}`}>
                          <div className="flex items-center gap-2">
                            {c.pinned && <Pin className="w-3 h-3 text-amber-500" />}
                            {c.label}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewData.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                        {visibleOrderedColumns.map(c => (
                          <td key={c.id} className={`px-4 py-3 ${c.pinned ? 'sticky left-0 bg-white z-10 border-r border-slate-100 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]' : ''}`}>
                            {c.financial ? `$${Number(row[c.id] || 0).toFixed(2)}` : row[c.id] || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* SAVE MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-800">Save Layout Configuration</h2>
              <button onClick={() => setShowSaveModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">This will save your current advanced filters and customized column order, visibility, and pinned status.</p>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Layout Name *</label>
                <input type="text" value={layoutName} onChange={e=>setLayoutName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50" placeholder="e.g. Executive Financial View" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input type="checkbox" checked={isDefaultLayout} onChange={e=>setIsDefaultLayout(e.target.checked)} className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-slate-700 font-medium">Set as Default Layout on Login</span>
              </label>
              <button onClick={handleSaveLayout} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 mt-4">Save Layout</button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS required for drag & drop styling / custom scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
}
