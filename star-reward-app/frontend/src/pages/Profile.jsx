/**
 * Profil-Seite
 */
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import { User, Building, MapPin, Star, Edit2, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});

  const isOwnProfile = !id || id === currentUser?.id;

  useEffect(() => {
    if (isOwnProfile) {
      setProfile(currentUser);
      setForm({
        firstName: currentUser?.firstName || '',
        lastName: currentUser?.lastName || '',
        bio: currentUser?.bio || '',
        practiceName: currentUser?.practiceName || '',
        practiceLocation: currentUser?.practiceLocation || ''
      });
      setLoading(false);
    } else {
      loadProfile();
    }
  }, [id, currentUser]);

  const loadProfile = async () => {
    try {
      const res = await usersAPI.getProfile(id);
      setProfile(res.data.data);
    } catch (error) {
      toast.error('Profil nicht gefunden');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const res = await usersAPI.updateProfile(form);
      updateUser(res.data.data);
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profil aktualisiert!');
    } catch (error) {
      toast.error('Fehler beim Speichern');
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div></div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="gradient-primary p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt="" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <span className="text-3xl font-bold">{profile?.firstName?.[0]}{profile?.lastName?.[0]}</span>
              )}
            </div>
            <div>
              {editing ? (
                <div className="flex gap-2">
                  <input
                    value={form.firstName}
                    onChange={(e) => setForm({...form, firstName: e.target.value})}
                    className="px-3 py-1 rounded text-gray-900 text-lg font-bold w-32"
                  />
                  <input
                    value={form.lastName}
                    onChange={(e) => setForm({...form, lastName: e.target.value})}
                    className="px-3 py-1 rounded text-gray-900 text-lg font-bold w-32"
                  />
                </div>
              ) : (
                <h1 className="text-2xl font-bold">{profile?.firstName} {profile?.lastName}</h1>
              )}
              <div className="flex items-center gap-2 mt-1 opacity-90">
                <Star className="h-4 w-4" fill="currentColor" />
                <span>{profile?.starsReceived || 0} Sterne erhalten</span>
              </div>
            </div>
            {isOwnProfile && (
              <button 
                onClick={() => editing ? handleSave() : setEditing(true)}
                className="ml-auto p-2 bg-white/20 rounded-lg hover:bg-white/30"
              >
                {editing ? <Save className="h-5 w-5" /> : <Edit2 className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Building className="h-5 w-5 text-gray-400" />
            {editing ? (
              <input
                value={form.practiceName}
                onChange={(e) => setForm({...form, practiceName: e.target.value})}
                className="flex-1 px-3 py-2 border rounded-lg"
                placeholder="Praxisname"
              />
            ) : (
              <span>{profile?.practiceName}</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-gray-400" />
            {editing ? (
              <input
                value={form.practiceLocation}
                onChange={(e) => setForm({...form, practiceLocation: e.target.value})}
                className="flex-1 px-3 py-2 border rounded-lg"
                placeholder="Standort"
              />
            ) : (
              <span>{profile?.practiceLocation}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Über mich</label>
            {editing ? (
              <textarea
                value={form.bio}
                onChange={(e) => setForm({...form, bio: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg"
                rows={3}
                placeholder="Kurze Beschreibung..."
              />
            ) : (
              <p className="text-gray-600">{profile?.bio || 'Keine Beschreibung vorhanden.'}</p>
            )}
          </div>
        </div>

        {/* Letzte Lobe */}
        {!isOwnProfile && profile?.recentPraise?.length > 0 && (
          <div className="border-t p-6">
            <h3 className="font-semibold mb-3">Kürzlich erhalten</h3>
            <div className="space-y-3">
              {profile.recentPraise.map((p, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <div className="flex text-yellow-500">
                    {Array.from({ length: p.stars }).map((_, j) => (
                      <Star key={j} className="h-4 w-4" fill="currentColor" />
                    ))}
                  </div>
                  <div>
                    <p className="text-gray-600 italic">"{p.message}"</p>
                    <p className="text-xs text-gray-400">— {p.from.firstName} {p.from.lastName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
