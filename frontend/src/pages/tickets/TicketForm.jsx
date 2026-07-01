import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Upload, X } from 'lucide-react';

export default function TicketForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [users, setUsers] = useState([]);

  const [formData, setFormData] = useState({
    subscriber_id: '',
    category_id: '',
    type_id: '',
    priority_id: '',
    subject: '',
    description: '',
    assigned_to: '',
    status_id: ''
  });

  const [attachments, setAttachments] = useState([]);
  const [newAttachments, setNewAttachments] = useState([]);

  useEffect(() => {
    fetchMasterData();
    if (isEdit) fetchTicketData();
  }, [id]);

  const fetchMasterData = async () => {
    try {
      const [catRes, typeRes, priorRes, statRes, userRes] = await Promise.all([
        fetch('/api/tickets/masters/categories', { credentials: 'include' }),
        fetch('/api/tickets/masters/types', { credentials: 'include' }),
        fetch('/api/tickets/masters/priorities', { credentials: 'include' }),
        fetch('/api/tickets/masters/statuses', { credentials: 'include' }),
        fetch('/api/auth/me', { credentials: 'include' })
      ]);

      if (catRes.ok) setCategories(await catRes.json());
      if (typeRes.ok) setTypes(await typeRes.json());
      if (priorRes.ok) setPriorities(await priorRes.json());
      if (statRes.ok) setStatuses(await statRes.json());
    } catch (err) {
      console.error('Error fetching master data:', err);
    }
  };

  const fetchTicketData = async () => {
    try {
      const res = await fetch(`/api/tickets/${id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          subscriber_id: data.subscriber_id || '',
          category_id: data.category_id || '',
          type_id: data.type_id || '',
          priority_id: data.priority_id || '',
          subject: data.subject || '',
          description: data.description || '',
          assigned_to: data.assigned_to || '',
          status_id: data.status_id || ''
        });
        setAttachments(data.attachments || []);
      } else {
        toast.error('Failed to load ticket');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 5 MB limit`);
        return;
      }
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['png', 'jpg', 'jpeg', 'pdf'].includes(ext)) {
        toast.error(`${file.name} is not a supported format`);
        return;
      }
      setNewAttachments(prev => [...prev, file]);
    });
  };

  const removeNewAttachment = (index) => {
    setNewAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const removeAttachment = async (attachId) => {
    if (!window.confirm('Delete this attachment?')) return;
    try {
      const res = await fetch(`/api/tickets/${id}/attachments/${attachId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        setAttachments(prev => prev.filter(a => a.id !== attachId));
        toast.success('Attachment deleted');
      }
    } catch (err) {
      toast.error('Error deleting attachment');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.category_id || !formData.type_id || !formData.priority_id) {
      return toast.error('Please fill all required fields');
    }

    setSubmitting(true);
    const loadingToast = toast.loading(isEdit ? 'Updating...' : 'Creating...');

    try {
      const method = isEdit ? 'PUT' : 'POST';
      const url = isEdit ? `/api/tickets/${id}` : '/api/tickets';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        // Upload new attachments
        if (newAttachments.length > 0 && data.id) {
          const ticketId = isEdit ? id : data.id;
          for (const file of newAttachments) {
            const formDataAttach = new FormData();
            formDataAttach.append('file', file);

            await fetch(`/api/tickets/${ticketId}/attachments`, {
              method: 'POST',
              credentials: 'include',
              body: formDataAttach
            });
          }
        }

        toast.success(isEdit ? 'Ticket updated!' : 'Ticket created!', { id: loadingToast });
        navigate('/tickets');
      } else {
        toast.error(data.error || 'Failed to save', { id: loadingToast });
      }
    } catch (err) {
      toast.error('Network error', { id: loadingToast });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{isEdit ? 'Edit Ticket' : 'Create New Ticket'}</h1>
        <p className="text-slate-500 text-sm mt-1">{isEdit ? 'Update ticket details' : 'Create a new support ticket'}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-slate-100 p-8 space-y-8">
        {/* Section 1: Subscriber Detail */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">
            Section 1: Subscriber Detail
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Subscriber ID</label>
              <input
                type="text"
                name="subscriber_id"
                value={formData.subscriber_id}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Enter subscriber ID"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Ticket Detail */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">
            Section 2: Ticket Detail
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Category *</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Type *</label>
                <select
                  name="type_id"
                  value={formData.type_id}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">Select Type</option>
                  {types.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Priority *</label>
                <select
                  name="priority_id"
                  value={formData.priority_id}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">Select Priority</option>
                  {priorities.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                <select
                  name="status_id"
                  value={formData.status_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                  <option value="">Select Status</option>
                  {statuses.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Subject *</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Brief description of the issue"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Detailed description of the issue"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Assign To</label>
              <input
                type="text"
                name="assigned_to"
                value={formData.assigned_to}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Enter user ID or name"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Attachments */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">
            Section 3: Attachments
          </h2>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6">
              <label className="cursor-pointer flex flex-col items-center justify-center">
                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-sm font-medium text-slate-700">Click to upload or drag and drop</span>
                <span className="text-xs text-slate-500 mt-1">PNG, JPG, PDF up to 5 MB</span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".png,.jpg,.jpeg,.pdf"
                />
              </label>
            </div>

            {/* Existing Attachments */}
            {attachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">Existing Attachments</p>
                {attachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-sm text-slate-700">{att.file_name}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* New Attachments */}
            {newAttachments.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-700">New Attachments</p>
                {newAttachments.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <span className="text-sm text-blue-700">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeNewAttachment(idx)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4 pt-6 border-t border-slate-100">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-6 py-3 disabled:opacity-70"
          >
            {submitting ? 'Saving...' : (isEdit ? 'Update Ticket' : 'Create Ticket')}
          </button>
          <button
            type="button"
            onClick={() => navigate('/tickets')}
            className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg px-6 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
