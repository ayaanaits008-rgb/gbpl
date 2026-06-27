import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Plus, Edit2, Search, ChevronLeft, ChevronRight, X, Download } from 'lucide-react';

export default function BankMaster() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [editId, setEditId] = useState(null);
  const [bankCode, setBankCode] = useState('');
  const [bankName, setBankName] = useState('');

  // Pagination & Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchBanks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/masters/banks', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBanks(data);
      } else {
        toast.error('Failed to fetch banks');
      }
    } catch (err) {
      toast.error('Network error fetching banks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setBankCode('');
    setBankName('');
  };

  const handleEdit = (bank) => {
    setEditId(bank.id);
    setBankCode(bank.bank_code);
    setBankName(bank.bank_name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bankCode || !bankName) return;

    setIsSubmitting(true);
    const loadingToast = toast.loading(editId ? 'Updating bank...' : 'Adding bank...');
    const url = editId
      ? `http://localhost:5000/api/masters/banks/${editId}`
      : 'http://localhost:5000/api/masters/banks';
    const method = editId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ bank_code: bankCode, bank_name: bankName })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(editId ? 'Bank updated successfully!' : 'Bank added successfully!', { id: loadingToast });
        resetForm();
        fetchBanks(); // Refresh list
      } else {
        toast.error(data.error || 'Failed to save bank', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bank?')) return;

    const loadingToast = toast.loading('Deleting bank...');
    try {
      const response = await fetch(`http://localhost:5000/api/masters/banks/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Bank deleted successfully!', { id: loadingToast });
        fetchBanks(); // Refresh list
        if (editId === id) resetForm();
      } else {
        toast.error('Failed to delete bank', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    }
  };

  // Filter and Paginate
  const filteredBanks = banks.filter(b =>
    b.bank_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.bank_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredBanks.length / itemsPerPage);
  const paginatedBanks = filteredBanks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset to page 1 on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleDownloadCSV = () => {
    if (banks.length === 0) return toast.error('No data to download');

    // Create CSV header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Bank Code,Bank Name\n";

    // Add rows (using filteredBanks so it respects search)
    filteredBanks.forEach(bank => {
      // Escape quotes and wrap in quotes to handle commas in data
      const name = `"${bank.bank_name.replace(/"/g, '""')}"`;
      const code = `"${bank.bank_code.replace(/"/g, '""')}"`;
      csvContent += `${code},${name}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "bank_master_list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('List downloaded successfully!');
  };

  const handleDownloadSingle = (bank) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Bank Code,Bank Name\n";
    const name = `"${bank.bank_name.replace(/"/g, '""')}"`;
    const code = `"${bank.bank_code.replace(/"/g, '""')}"`;
    csvContent += `${code},${name}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bank_${bank.bank_code}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${bank.bank_name} downloaded successfully!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Add/Edit Form */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800">{editId ? 'Edit Bank' : 'Add New Bank'}</h2>
            {editId && (
              <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bank Code (IFSC)</label>
              <input
                type="text"
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="e.g. SBIN0004857"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bank Name</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="e.g. State Bank of India"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
            >
              {editId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {editId ? 'Update Bank' : 'Add Bank'}
            </button>
          </form>
        </div>
      </div>

      {/* List View */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-bold text-slate-800">Bank List</h2>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search banks..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading banks...</div>
          ) : banks.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No banks found. Add one to get started.</div>
          ) : filteredBanks.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No banks match your search.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Bank Code</th>
                      <th className="px-6 py-4">Bank Name</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedBanks.map((bank) => (
                      <tr key={bank.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{bank.bank_code}</td>
                        <td className="px-6 py-4">{bank.bank_name}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleDownloadSingle(bank)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors inline-flex items-center"
                              title="Download Bank Data"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(bank)}
                              className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors inline-flex items-center"
                              title="Edit Bank"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(bank.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center"
                              title="Delete Bank"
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
                  <span>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredBanks.length)} of {filteredBanks.length} results</span>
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
