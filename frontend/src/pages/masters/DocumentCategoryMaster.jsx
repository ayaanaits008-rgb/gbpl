import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Download, Search, ChevronLeft, ChevronRight, X, FileText } from 'lucide-react';

export default function DocumentCategoryMaster() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);

  // Pagination & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/masters/doc-categories', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      } else {
        toast.error('Failed to fetch document categories');
      }
    } catch (err) {
      toast.error('Network error fetching categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setName('');
    setFile(null);
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  const handleEdit = (cat) => {
    setEditId(cat.id);
    setName(cat.name);
    setFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating category...' : 'Adding category...');
    
    const url = editId 
      ? `http://localhost:5000/api/masters/doc-categories/${editId}`
      : 'http://localhost:5000/api/masters/doc-categories';
    const method = editId ? 'PUT' : 'POST';

    try {
      const formData = new FormData();
      formData.append('name', name);
      if (file) {
        formData.append('document_file', file);
      }

      const response = await fetch(url, {
        method: method,
        credentials: 'include',
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(editId ? 'Category updated successfully!' : 'Category added successfully!', { id: loadingToast });
        resetForm();
        fetchCategories(); // Refresh list
      } else {
        toast.error(data.error || 'Failed to save category', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    const loadingToast = toast.loading('Deleting category...');
    try {
      const response = await fetch(`http://localhost:5000/api/masters/doc-categories/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Category deleted successfully!', { id: loadingToast });
        fetchCategories(); // Refresh list
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete category', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  // Filter and Paginate
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const paginatedCategories = filteredCategories.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
              <FileText className="w-5 h-5 text-blue-600" />
              {editId ? 'Edit Category' : 'Add New Category'}
            </h2>
            {editId && (
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="e.g. Identity Proof"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category Icon / Sample</label>
              <input 
                id="file-upload"
                type="file" 
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
              />
              {editId && <p className="text-xs text-slate-500 mt-1">Leave empty to keep existing file.</p>}
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
            >
              {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editId ? 'Update Category' : 'Add Category'}
            </button>
          </form>
        </div>
      </div>

      {/* List View */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">Category List</h2>
            <div className="relative w-full sm:w-64">
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No categories found. Add one to get started.</div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No categories match your search.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Category Name</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedCategories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-slate-500">#{cat.id}</td>
                        <td className="px-6 py-4 font-medium text-slate-900">{cat.name}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2 items-center">
                            {cat.file_path && (
                              <a 
                                href={`http://localhost:5000/uploads/${cat.file_path}`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors inline-flex items-center"
                                title="Download / View File"
                                download
                              >
                                <Download className="w-4 h-4" />
                              </a>
                            )}
                            <button 
                              onClick={() => handleEdit(cat)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                              title="Edit Category"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(cat.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                              title="Delete Category"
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
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredCategories.length)} of {filteredCategories.length} results</span>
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
