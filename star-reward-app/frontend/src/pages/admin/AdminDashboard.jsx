/**
 * Admin Dashboard
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { Users, Star, Gift, MessageSquare, Building, TrendingUp, ArrowRight, Wifi, Shield } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await adminAPI.dashboard();
      setStats(res.data.data);
    } catch (error) {
      console.error('Fehler:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div></div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold">Admin Dashboard</h1>

      {/* Statistik-Karten */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <Users className="h-6 w-6 md:h-8 md:w-8 text-blue-500 mb-1 md:mb-2" />
          <p className="text-xl md:text-2xl font-bold">{stats?.totalUsers || 0}</p>
          <p className="text-xs md:text-sm text-gray-500">Mitarbeiter</p>
        </div>
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <Star className="h-6 w-6 md:h-8 md:w-8 text-yellow-500 mb-1 md:mb-2" />
          <p className="text-xl md:text-2xl font-bold">{stats?.totalStarsGiven || 0}</p>
          <p className="text-xs md:text-sm text-gray-500">Sterne vergeben</p>
        </div>
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <Gift className="h-6 w-6 md:h-8 md:w-8 text-purple-500 mb-1 md:mb-2" />
          <p className="text-xl md:text-2xl font-bold">{stats?.totalRedemptions || 0}</p>
          <p className="text-xs md:text-sm text-gray-500">Einlösungen</p>
        </div>
        <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm">
          <Building className="h-6 w-6 md:h-8 md:w-8 text-green-500 mb-1 md:mb-2" />
          <p className="text-xl md:text-2xl font-bold">{stats?.totalPractices || 0}</p>
          <p className="text-xs md:text-sm text-gray-500">Praxen</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
        <Link to="/admin/users" className="bg-white rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-blue-500" />
            <span className="font-medium">Benutzer verwalten</span>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400" />
        </Link>
        <Link to="/admin/rewards" className="bg-white rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Gift className="h-6 w-6 text-purple-500" />
            <span className="font-medium">Belohnungen verwalten</span>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400" />
        </Link>
        <Link to="/admin/feedback" className="bg-white rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-6 w-6 text-green-500" />
            <span className="font-medium">Feedback lesen</span>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400" />
        </Link>
        <Link to="/admin/timetec" className="bg-white rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Wifi className="h-6 w-6 text-orange-500" />
            <span className="font-medium">TimeTec Integration</span>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400" />
        </Link>
        <Link to="/admin/dsgvo" className="bg-white rounded-xl p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-indigo-500" />
            <span className="font-medium">Datenschutz & DSGVO</span>
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400" />
        </Link>
      </div>

      {/* Top Praxen */}
      {stats?.practiceStats && (
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b">
            <h2 className="font-semibold">Praxis-Übersicht</h2>
          </div>
          <div className="divide-y">
            {stats.practiceStats.slice(0, 5).map((p, i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-gray-500">{p.location} • {p.userCount} Mitarbeiter</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-yellow-500">{p.totalStars} ⭐</p>
                  <p className="text-xs text-gray-500">vergeben</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
