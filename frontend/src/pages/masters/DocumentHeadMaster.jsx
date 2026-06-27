import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Search, ChevronLeft, ChevronRight, X, FileBadge } from 'lucide-react';

export default function DocumentHeadMaster() {
  const [docHeads, setDocHeads] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');

  // Pagination & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    try {
      const [headsRes, catRes] = await Promise.all([
        fetch('http://localhost:5000/api/masters/doc-heads', { credentials: 'include' }),
        fetch('http://localhost:5000/api/masters/doc-categories', { credentials: 'include' })
      ]);

      if (headsRes.ok && catRes.ok) {
        setDocHeads(await headsRes.json());
        setCategories(await catRes.json());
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
    setName('');
    setCategoryId('');
  };

  const handleEdit = (head) => {
    setEditId(head.id);
    setName(head.name);
    setCategoryId(head.category_id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !categoryId) {
      return toast.error("Please fill all fields");
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating document head...' : 'Adding document head...');
    
    const url = editId 
      ? `http://localhost:5000/api/masters/doc-heads/${editId}`
      : 'http://localhost:5000/api/masters/doc-heads';
    const method = editId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, category_id: categoryId })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(editId ? 'Document Head updated successfully!' : 'Document Head added successfully!', { id: loadingToast });
        resetForm();
        fetchData(); // Refresh list
      } else {
        toast.error(data.error || 'Failed to save document head', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this Document Head?')) return;

    const loadingToast = toast.loading('Deleting...');
    try {
      const response = await fetch(`http://localhost:5000/api/masters/doc-heads/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Document Head deleted successfully!', { id: loadingToast });
        fetchData(); // Refresh list
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete Document Head', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  // Filter and Paginate
  const filteredHeads = docHeads.filter(h => 
    h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    h.category_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filteredHeads.length / itemsPerPage);
  const paginatedHeads = filteredHeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
              <FileBadge className="w-5 h-5 text-blue-600" />
              {editId ? 'Edit Doc Head' : 'Add New Doc Head'}
            </h2>
            {editId && (
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Document Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                required
              >
                <option value="">Select Category...</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Document Head Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="e.g. Passport, Voter ID"
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
            >
              {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editId ? 'Update Doc Head' : 'Add Doc Head'}
            </button>
          </form>
        </div>
      </div>

      {/* List View */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">Document Head List</h2>
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading document heads...</div>
          ) : docHeads.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No document heads found. Add one to get started.</div>
          ) : filteredHeads.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No document heads match your search.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Doc Head Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedHeads.map((head) => (
                      <tr key={head.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{head.name}</td>
                        <td className="px-6 py-4 text-blue-600 font-medium">
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-blue-50 rounded-full text-xs">{head.category_name}</span>
                            {head.category_file_path && (
                              <a 
                                href={`http://localhost:5000/uploads/${head.category_file_path}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-slate-400 hover:text-blue-600 transition-colors"
                                title="View Category Document"
                              >
                                <FileBadge className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 items-center">
                            <button 
                              onClick={() => handleEdit(head)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                              title="Edit Doc Head"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(head.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                              title="Delete Doc Head"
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
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredHeads.length)} of {filteredHeads.length} results</span>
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
