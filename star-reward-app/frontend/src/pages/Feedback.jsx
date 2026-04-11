/**
 * Anonymes Feedback
 */
import { useState, useEffect } from 'react';
import { feedbackAPI } from '../services/api';
import { MessageSquare, Send, Shield, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Feedback() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('general');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await feedbackAPI.categories();
      setCategories(res.data.data);
    } catch (error) {
      console.error('Fehler:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await feedbackAPI.submit({ message, category });
      setSubmitted(true);
      setMessage('');
    } catch (error) {
      toast.error('Fehler beim Senden');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold mb-2">Vielen Dank!</h2>
          <p className="text-gray-600 mb-6">Ihr Feedback wurde anonym übermittelt.</p>
          <button
            onClick={() => setSubmitted(false)}
            className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          >
            Weiteres Feedback senden
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white rounded-2xl shadow-sm">
        {/* Header */}
        <div className="p-4 md:p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold">Anonymes Feedback</h1>
              <p className="text-xs md:text-sm text-gray-500">Ihre Meinung ist uns wichtig</p>
            </div>
          </div>
        </div>

        {/* Hinweis */}
        <div className="p-4 bg-green-50 border-b flex items-start gap-3">
          <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-green-800">
            <p className="font-medium">100% Anonym</p>
            <p>Ihr Feedback wird ohne persönliche Daten gespeichert. Niemand kann nachvollziehen, wer es gesendet hat.</p>
          </div>
        </div>

        {/* Formular */}
        <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Kategorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ihre Nachricht</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="Teilen Sie uns Ihre Gedanken mit..."
              rows={6}
              required
              minLength={10}
            />
          </div>

          <button
            type="submit"
            disabled={loading || message.length < 10}
            className="w-full py-3.5 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 disabled:opacity-50 flex items-center justify-center gap-2 text-base"
          >
            <Send className="h-5 w-5" />
            {loading ? 'Wird gesendet...' : 'Anonym absenden'}
          </button>
        </form>
      </div>
    </div>
  );
}
