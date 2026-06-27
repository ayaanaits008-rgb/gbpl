import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Search, ChevronLeft, ChevronRight, X, Receipt } from 'lucide-react';

export default function GSTMaster() {
  const [gsts, setGsts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [editId, setEditId] = useState(null);
  const [gstin, setGstin] = useState('');
  const [regDate, setRegDate] = useState('');

  // Pagination & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchGSTs = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/masters/gst', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setGsts(data);
      } else {
        toast.error('Failed to fetch GST records');
      }
    } catch (err) {
      toast.error('Network error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGSTs();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setGstin('');
    setRegDate('');
  };

  const handleEdit = (gst) => {
    setEditId(gst.id);
    setGstin(gst.gstin);
    // Format date for input field (YYYY-MM-DD)
    if (gst.registration_date) {
      setRegDate(new Date(gst.registration_date).toISOString().split('T')[0]);
    } else {
      setRegDate('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!gstin || !regDate) return toast.error('Please fill all fields');

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating GST record...' : 'Adding GST record...');
    
    const url = editId 
      ? `http://localhost:5000/api/masters/gst/${editId}`
      : 'http://localhost:5000/api/masters/gst';
    const method = editId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ gstin, registration_date: regDate })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(editId ? 'GST updated successfully!' : 'GST added successfully!', { id: loadingToast });
        resetForm();
        fetchGSTs(); // Refresh list
      } else {
        toast.error(data.error || 'Failed to save GST', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this GST record?')) return;

    const loadingToast = toast.loading('Deleting...');
    try {
      const response = await fetch(`http://localhost:5000/api/masters/gst/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('GST record deleted successfully!', { id: loadingToast });
        fetchGSTs();
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete GST record', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  // Filter and Paginate
  const filteredGSTs = gsts.filter(g => 
    g.gstin.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filteredGSTs.length / itemsPerPage);
  const paginatedGSTs = filteredGSTs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset to page 1 on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Add/Edit Form */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-blue-600" />
              {editId ? 'Edit GST Record' : 'Add New GST Record'}
            </h2>
            {editId && (
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">GSTIN Number</label>
              <input 
                type="text" 
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 uppercase"
                placeholder="e.g. 22AAAAA0000A1Z5"
                maxLength={15}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Registration Date</label>
              <input 
                type="date" 
                value={regDate}
                onChange={(e) => setRegDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
            >
              {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editId ? 'Update GST Record' : 'Add GST Record'}
            </button>
          </form>
        </div>
      </div>

      {/* List View */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">GST Registration List</h2>
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search GSTIN..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading records...</div>
          ) : gsts.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No GST records found. Add one to get started.</div>
          ) : filteredGSTs.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No records match your search.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">GSTIN</th>
                      <th className="px-6 py-4">Registration Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedGSTs.map((gst) => (
                      <tr key={gst.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{gst.gstin}</td>
                        <td className="px-6 py-4">
                          {new Date(gst.registration_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 items-center">
                            <button 
                              onClick={() => handleEdit(gst)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                              title="Edit GST"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(gst.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                              title="Delete GST"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm text-slate-500">
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredGSTs.length)} of {filteredGSTs.length} results</span>
                  <div className="flex gap-1">
                    <button 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => p - 1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => p + 1)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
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
