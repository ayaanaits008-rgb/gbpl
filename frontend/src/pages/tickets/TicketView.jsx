import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function TicketView() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await fetch(`/api/tickets/${id}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setTicket(data);
        } else {
          toast.error('Failed to load ticket');
        }
      } catch (err) {
        toast.error('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!ticket) return <div className="text-center py-8">Ticket not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">{`${ticket.ticket_number} — ${ticket.subject}`}</h1>
        <p className="text-slate-500 text-sm mt-1">Read-only: same layout as Create Ticket</p>
      </div>

      <form className="bg-white rounded-lg shadow-sm border border-slate-100 p-8 space-y-8">
        {/* Section 1: Subscriber Detail */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">
            Section 1: Subscriber Detail
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Subscriber ID</label>
              <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                {ticket.subscriber_name || ticket.subscriber_id || '—'}
              </div>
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
                <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  {ticket.category || '—'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Type</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  {ticket.type || '—'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Priority</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  {ticket.priority || '—'}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                  {ticket.status || '—'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
              <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg">{ticket.subject}</div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
              <div className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg whitespace-pre-wrap">{ticket.description || '—'}</div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Assign To</label>
              <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg">{ticket.assigned_to_user || ticket.assigned_to || '—'}</div>
            </div>
          </div>
        </div>

        {/* Section 3: Attachments */}
        <div>
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">Section 3: Attachments</h2>
          <div>
            {ticket.attachments && ticket.attachments.length > 0 ? (
              <ul className="space-y-2">
                {ticket.attachments.map(a => (
                  <li key={a.id} className="text-sm text-blue-600">
                    <a href={`/${a.file_path}`} target="_blank" rel="noreferrer">{a.file_name}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-slate-500">No attachments</div>
            )}
          </div>
        </div>

        <div className="flex gap-4 pt-6 border-t border-slate-100">
          <Link to="/tickets" className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg px-6 py-3">Back</Link>
          <Link to={`/tickets/${id}/edit`} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-6 py-3">Edit</Link>
        </div>
      </form>
    </div>
  );
}
