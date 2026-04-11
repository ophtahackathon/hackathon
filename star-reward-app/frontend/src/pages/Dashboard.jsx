/**
 * Dashboard - Hauptseite nach Login
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { starsAPI } from '../services/api';
import { Star, Gift, TrendingUp, Send, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, feedRes] = await Promise.all([
        starsAPI.stats(),
        starsAPI.feed({ limit: 5 })
      ]);
      setStats(statsRes.data.data);
      setFeed(feedRes.data.data.feed);
    } catch (error) {
      console.error('Fehler beim Laden:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
      {/* Begrüßung */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">
          Hallo, {user?.firstName}! 👋
        </h1>
        <p className="text-gray-600 mt-1 text-sm md:text-base">Verteilen Sie heute Anerkennung an Ihre Kollegen.</p>
      </div>

      {/* Statistik-Karten */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <div className="flex items-center gap-1.5 md:gap-2 text-yellow-500 mb-1 md:mb-2">
            <Star className="h-4 w-4 md:h-5 md:w-5" fill="currentColor" />
            <span className="text-xs md:text-sm font-medium">Verfügbar</span>
          </div>
          <p className="text-xl md:text-2xl font-bold">{stats?.starsAvailable || 0}</p>
          <p className="text-xs text-gray-500">von {stats?.monthlyBudget} diesen Monat</p>
        </div>

        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <div className="flex items-center gap-1.5 md:gap-2 text-green-500 mb-1 md:mb-2">
            <TrendingUp className="h-4 w-4 md:h-5 md:w-5" />
            <span className="text-xs md:text-sm font-medium">Erhalten</span>
          </div>
          <p className="text-xl md:text-2xl font-bold">{stats?.totalStarsReceived || 0}</p>
          <p className="text-xs text-gray-500">Gesamt</p>
        </div>

        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <div className="flex items-center gap-1.5 md:gap-2 text-blue-500 mb-1 md:mb-2">
            <Send className="h-4 w-4 md:h-5 md:w-5" />
            <span className="text-xs md:text-sm font-medium">Vergeben</span>
          </div>
          <p className="text-xl md:text-2xl font-bold">{stats?.starsGivenThisMonth || 0}</p>
          <p className="text-xs text-gray-500">Diesen Monat</p>
        </div>

        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <div className="flex items-center gap-1.5 md:gap-2 text-purple-500 mb-1 md:mb-2">
            <Gift className="h-4 w-4 md:h-5 md:w-5" />
            <span className="text-xs md:text-sm font-medium">Einlösbar</span>
          </div>
          <p className="text-xl md:text-2xl font-bold">{stats?.totalStarsReceived || 0}</p>
          <p className="text-xs text-gray-500">Für Belohnungen</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <Link to="/give-stars" className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-4 md:p-6 text-white card-hover">
          <Star className="h-6 w-6 md:h-8 md:w-8 mb-1 md:mb-2" fill="currentColor" />
          <h3 className="font-bold text-sm md:text-lg">Sterne vergeben</h3>
          <p className="text-xs md:text-sm opacity-90 hidden sm:block">Loben Sie einen Kollegen für tolle Arbeit</p>
        </Link>

        <Link to="/rewards" className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 md:p-6 text-white card-hover">
          <Gift className="h-6 w-6 md:h-8 md:w-8 mb-1 md:mb-2" />
          <h3 className="font-bold text-sm md:text-lg">Belohnungen einlösen</h3>
          <p className="text-xs md:text-sm opacity-90 hidden sm:block">Tauschen Sie Ihre Sterne gegen Prämien</p>
        </Link>
      </div>

      {/* Feed */}
      <div className="bg-white rounded-2xl shadow-sm">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-lg">Aktuelle Anerkennungen</h2>
          <Link to="/leaderboard" className="text-primary-600 text-sm flex items-center gap-1 hover:underline">
            Alle anzeigen <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y">
          {feed.length === 0 ? (
            <p className="p-6 text-center text-gray-500">Noch keine Anerkennungen vorhanden.</p>
          ) : (
            feed.map((item) => (
              <div key={item.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-600 font-semibold text-sm">
                      {item.sender.firstName?.[0]}{item.sender.lastName?.[0]}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{item.sender.firstName} {item.sender.lastName}</span>
                      {' '}hat{' '}
                      <span className="font-medium">{item.recipient.firstName} {item.recipient.lastName}</span>
                      {' '}
                      <span className="text-yellow-500 font-semibold">{item.stars} ⭐</span>
                      {' '}gegeben
                    </p>
                    {item.message && (
                      <p className="text-gray-600 text-sm mt-1 italic">"{item.message}"</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: de })}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
