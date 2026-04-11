/**
 * Seite zum Vergeben von Sternen
 */
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI, starsAPI } from '../services/api';
import { Star, Search, Send, User } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GiveStars() {
  const { user, checkAuth } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [stars, setStars] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchUsers();
    } else {
      setUsers([]);
    }
  }, [searchQuery]);

  const searchUsers = async () => {
    setSearching(true);
    try {
      const res = await usersAPI.search({ query: searchQuery, limit: 10 });
      setUsers(res.data.data);
    } catch (error) {
      console.error('Suchfehler:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return toast.error('Bitte wählen Sie einen Kollegen aus');
    if (stars > user.starsAvailable) return toast.error('Nicht genügend Sterne verfügbar');

    setLoading(true);
    try {
      await starsAPI.give({
        toUserId: selectedUser.id,
        stars,
        message
      });
      toast.success(`🌟 ${stars} Stern${stars > 1 ? 'e' : ''} an ${selectedUser.firstName} vergeben!`);
      setSelectedUser(null);
      setStars(1);
      setMessage('');
      setSearchQuery('');
      checkAuth(); // User-Daten aktualisieren
    } catch (error) {
      toast.error(error.response?.data?.message || 'Fehler beim Vergeben der Sterne');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6">
        <div className="flex items-center gap-3 mb-5 md:mb-6">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
            <Star className="h-5 w-5 md:h-6 md:w-6 text-white" fill="currentColor" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold">Sterne vergeben</h1>
            <p className="text-sm text-gray-500">
              Sie haben noch <span className="font-semibold text-primary-600">{user?.starsAvailable || 0}</span> Sterne diesen Monat
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
          {/* Benutzersuche */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Kollege auswählen</label>
            
            {selectedUser ? (
              <div className="flex items-center justify-between p-4 bg-primary-50 rounded-lg border-2 border-primary-500">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center">
                    <span className="text-primary-700 font-semibold">
                      {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">{selectedUser.firstName} {selectedUser.lastName}</p>
                    <p className="text-sm text-gray-500">{selectedUser.practiceName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Name suchen..."
                />
                
                {/* Suchergebnisse */}
                {users.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setSelectedUser(u);
                          setUsers([]);
                          setSearchQuery('');
                        }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{u.firstName} {u.lastName}</p>
                          <p className="text-xs text-gray-500">{u.practiceName}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sterne-Auswahl */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Anzahl Sterne</label>
            <div className="flex gap-1.5 md:gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStars(n)}
                  disabled={n > (user?.starsAvailable || 0)}
                  className={`
                    flex-1 py-2.5 md:py-3 rounded-xl border-2 transition-all
                    ${stars === n 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-200 hover:border-gray-300'}
                    ${n > (user?.starsAvailable || 0) ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <div className="flex justify-center">
                    {Array.from({ length: n }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 md:h-5 md:w-5 text-yellow-500" fill="currentColor" />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Nachricht */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Begründung / Nachricht <span className="text-gray-400">(erforderlich)</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="Wofür möchten Sie Ihren Kollegen loben?"
              rows={4}
              required
              minLength={10}
            />
          </div>

          {/* Senden */}
            <button
            type="submit"
            disabled={loading || !selectedUser || !message}
            className="w-full py-3.5 md:py-4 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2 text-base"
          >
            {loading ? (
              'Wird gesendet...'
            ) : (
              <>
                <Send className="h-5 w-5" />
                {stars} Stern{stars > 1 ? 'e' : ''} vergeben
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
