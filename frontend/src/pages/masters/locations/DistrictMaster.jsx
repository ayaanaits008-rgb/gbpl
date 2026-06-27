import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Search, ChevronLeft, ChevronRight, X, MapPin } from 'lucide-react';

export default function DistrictMaster() {
  const [districts, setDistricts] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [editId, setEditId] = useState(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [stateId, setStateId] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    try {
      const [dRes, sRes] = await Promise.all([
        fetch('http://localhost:5000/api/locations/districts', { credentials: 'include' }),
        fetch('http://localhost:5000/api/locations/states', { credentials: 'include' })
      ]);
      
      if (dRes.ok && sRes.ok) {
        setDistricts(await dRes.json());
        setStates(await sRes.json());
      } else {
        toast.error('Failed to fetch data');
      }
    } catch (err) {
      toast.error('Network error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setCode('');
    setName('');
    setStateId('');
  };

  const handleEdit = (dist) => {
    setEditId(dist.id);
    setCode(dist.code);
    setName(dist.name);
    setStateId(dist.state_id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code || !name || !stateId) return toast.error('Please fill required fields');

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating district...' : 'Adding district...');
    
    const url = editId 
      ? `http://localhost:5000/api/locations/districts/${editId}`
      : 'http://localhost:5000/api/locations/districts';
    const method = editId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code, name, state_id: stateId })
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(editId ? 'District updated!' : 'District added!', { id: loadingToast });
        resetForm();
        fetchData();
      } else {
        toast.error(data.error || 'Failed to save district', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this district?')) return;
    const loadingToast = toast.loading('Deleting...');
    try {
      const response = await fetch(`http://localhost:5000/api/locations/districts/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (response.ok) {
        toast.success('District deleted!', { id: loadingToast });
        fetchData();
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete district', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  const filtered = districts.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.state_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  useEffect(() => setCurrentPage(1), [searchTerm]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              {editId ? 'Edit District' : 'Add New District'}
            </h2>
            {editId && <button onClick={resetForm} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">State</label>
              <select value={stateId} onChange={(e) => setStateId(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" required>
                <option value="">Select State...</option>
                {states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">District Code</label>
              <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 uppercase" placeholder="e.g. PN, MUM" maxLength={20} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">District Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50" placeholder="e.g. Pune" required />
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2">
              {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editId ? 'Update District' : 'Add District'}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">District List</h2>
            <div className="relative w-full sm:w-64">
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search districts..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading districts...</div>
          ) : districts.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No districts found.</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No matches found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Code</th>
                      <th className="px-6 py-4">District Name</th>
                      <th className="px-6 py-4">State</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-bold text-slate-900">{d.code}</td>
                        <td className="px-6 py-4">{d.name}</td>
                        <td className="px-6 py-4 text-blue-600 font-medium"><span className="px-3 py-1 bg-blue-50 rounded-full text-xs">{d.state_name}</span></td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button onClick={() => handleEdit(d)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => handleDelete(d.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length}</span>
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
    </div>
  );
}
