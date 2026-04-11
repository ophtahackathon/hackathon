/**
 * Profil-Seite
 */
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usersAPI, gdprAPI } from '../services/api';
import { User, Building, MapPin, Star, Edit2, Save, Download, Trash2, Shield, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [exporting, setExporting] = useState(false);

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
        <div className="gradient-primary p-4 md:p-6 text-white">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt="" className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover" />
              ) : (
                <span className="text-2xl md:text-3xl font-bold">{profile?.firstName?.[0]}{profile?.lastName?.[0]}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={form.firstName}
                    onChange={(e) => setForm({...form, firstName: e.target.value})}
                    className="px-3 py-1 rounded text-gray-900 text-base md:text-lg font-bold w-full sm:w-32"
                  />
                  <input
                    value={form.lastName}
                    onChange={(e) => setForm({...form, lastName: e.target.value})}
                    className="px-3 py-1 rounded text-gray-900 text-base md:text-lg font-bold w-full sm:w-32"
                  />
                </div>
              ) : (
                <h1 className="text-xl md:text-2xl font-bold truncate">{profile?.firstName} {profile?.lastName}</h1>
              )}
              <div className="flex items-center gap-2 mt-1 opacity-90 text-sm">
                <Star className="h-4 w-4" fill="currentColor" />
                <span>{profile?.starsReceived || 0} Sterne erhalten</span>
              </div>
            </div>
            {isOwnProfile && (
              <button 
                onClick={() => editing ? handleSave() : setEditing(true)}
                className="p-2 bg-white/20 rounded-lg hover:bg-white/30 flex-shrink-0"
              >
                {editing ? <Save className="h-5 w-5" /> : <Edit2 className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="p-4 md:p-6 space-y-4">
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

      {/* Datenschutz & Betroffenenrechte - nur eigenes Profil */}
      {isOwnProfile && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mt-6">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              Datenschutz & Ihre Rechte (DSGVO)
            </h2>
            <p className="text-sm text-gray-500 mt-1">Hier können Sie Ihre Betroffenenrechte gemäß DSGVO ausüben.</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Daten exportieren (Art. 15 & Art. 20) */}
            <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl">
              <Download className="h-6 w-6 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-sm">Meine Daten exportieren</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Auskunftsrecht (Art. 15) & Datenübertragbarkeit (Art. 20) — Laden Sie eine vollständige Kopie Ihrer gespeicherten Daten im JSON-Format herunter.
                </p>
                <button
                  onClick={async () => {
                    setExporting(true);
                    try {
                      const res = await gdprAPI.exportData();
                      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `meine-daten-${new Date().toISOString().split('T')[0]}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                      toast.success('Daten erfolgreich exportiert!');
                    } catch (err) {
                      toast.error('Fehler beim Exportieren der Daten');
                    } finally {
                      setExporting(false);
                    }
                  }}
                  disabled={exporting}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {exporting ? 'Exportiere...' : 'Daten herunterladen (JSON)'}
                </button>
              </div>
            </div>

            {/* Profil bearbeiten (Art. 16) */}
            <div className="flex items-start gap-4 p-4 bg-green-50 rounded-xl">
              <Edit2 className="h-6 w-6 text-green-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-sm">Daten berichtigen (Art. 16)</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Sie können Ihre persönlichen Daten jederzeit über den Bearbeiten-Button oben korrigieren.
                </p>
                <button
                  onClick={() => { setEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                >
                  <Edit2 className="h-4 w-4" />
                  Profil bearbeiten
                </button>
              </div>
            </div>

            {/* Konto löschen (Art. 17) */}
            <div className="flex items-start gap-4 p-4 bg-red-50 rounded-xl">
              <Trash2 className="h-6 w-6 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-sm">Konto und Daten löschen (Art. 17)</h3>
                <p className="text-xs text-gray-600 mt-1">
                  Recht auf Löschung — Ihr gesamtes Konto und alle zugehörigen Daten werden unwiderruflich gelöscht.
                </p>
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                    Konto löschen
                  </button>
                ) : (
                  <div className="mt-3 p-4 bg-red-100 rounded-lg border border-red-200">
                    <div className="flex items-center gap-2 text-red-800 mb-3">
                      <AlertTriangle className="h-5 w-5" />
                      <span className="font-semibold text-sm">Achtung: Dies kann nicht rückgängig gemacht werden!</span>
                    </div>
                    <p className="text-xs text-red-700 mb-3">Bitte geben Sie Ihr Passwort ein, um die Löschung zu bestätigen:</p>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Passwort eingeben"
                      className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm mb-3"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          if (!deletePassword) { toast.error('Bitte Passwort eingeben'); return; }
                          try {
                            await gdprAPI.deleteAccount({ password: deletePassword });
                            toast.success('Konto wurde gelöscht');
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            window.location.href = '/login';
                          } catch (err) {
                            toast.error(err.response?.data?.message || 'Fehler beim Löschen');
                          }
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                      >
                        Endgültig löschen
                      </button>
                      <button
                        onClick={() => { setShowDeleteConfirm(false); setDeletePassword(''); }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm"
                      >
                        Abbrechen
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
