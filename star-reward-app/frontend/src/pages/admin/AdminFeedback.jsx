/**
 * Admin - Feedback lesen
 */
import { useState, useEffect } from 'react';
import { feedbackAPI } from '../../services/api';
import { MessageSquare, Check, Trash2, Eye, EyeOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadFeedback(); }, [filter]);

  const loadFeedback = async () => {
    try {
      const res = await feedbackAPI.getAll({ isRead: filter === 'unread' ? false : undefined });
      setFeedback(res.data.data.feedback);
    } catch (error) {
      console.error('Fehler:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await feedbackAPI.markRead(id);
      loadFeedback();
    } catch (error) {
      toast.error('Fehler');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Wirklich löschen?')) return;
    try {
      await feedbackAPI.delete(id);
      toast.success('Gelöscht!');
      loadFeedback();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await feedbackAPI.markAllRead();
      toast.success('Alle als gelesen markiert');
      loadFeedback();
    } catch (error) {
      toast.error('Fehler');
    }
  };

  const categoryNames = {
    general: 'Allgemein',
    improvement: 'Verbesserungsvorschlag',
    complaint: 'Beschwerde',
    praise: 'Lob',
    other: 'Sonstiges'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <h1 className="text-xl md:text-2xl font-bold">Anonymes Feedback</h1>
        <button onClick={handleMarkAllRead} className="text-sm text-primary-600 hover:underline">
          Alle als gelesen markieren
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <button onClick={() => setFilter('all')} className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm ${filter === 'all' ? 'bg-primary-500 text-white' : 'bg-white'}`}>
          Alle
        </button>
        <button onClick={() => setFilter('unread')} className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-sm ${filter === 'unread' ? 'bg-primary-500 text-white' : 'bg-white'}`}>
          Ungelesen
        </button>
      </div>

      {/* Liste */}
      <div className="space-y-3 md:space-y-4">
        {feedback.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Kein Feedback vorhanden.</p>
        ) : (
          feedback.map((f) => (
            <div key={f.id} className={`bg-white rounded-xl p-4 md:p-5 shadow-sm ${!f.isRead ? 'border-l-4 border-primary-500' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">{categoryNames[f.category] || f.category}</span>
                  {!f.isRead && <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">Neu</span>}
                </div>
                <span className="text-xs text-gray-400">
                  {formatDistanceToNow(new Date(f.createdAt), { addSuffix: true, locale: de })}
                </span>
              </div>
              <p className="text-gray-700 mb-4">{f.message}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleMarkRead(f.id)}
                  className="p-2 hover:bg-gray-100 rounded text-gray-500"
                  title={f.isRead ? 'Als ungelesen markieren' : 'Als gelesen markieren'}
                >
                  {f.isRead ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => handleDelete(f.id)}
                  className="p-2 hover:bg-red-50 text-red-500 rounded"
                  title="Löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
