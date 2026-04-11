/**
 * Admin DSGVO / Datenschutz Seite
 * Interaktive Verwaltung: Einstellungen bearbeiten, Compliance-Items abhaken, Betroffenenrechte
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { settingsAPI, gdprAPI } from '../../services/api';
import { Shield, FileText, CheckCircle, AlertTriangle, ExternalLink, BookOpen, Scale, Eye, Lock, Database, Clock, Users, Save, Edit2, X } from 'lucide-react';

export default function AdminDSGVO() {
  const [activeTab, setActiveTab] = useState('overview');
  const [settings, setSettings] = useState({});
  const [compliance, setCompliance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [editingSettings, setEditingSettings] = useState(false);
  const [settingsForm, setSettingsForm] = useState({});

  const tabs = [
    { id: 'overview', label: 'Übersicht', icon: Shield },
    { id: 'settings', label: 'Einstellungen', icon: Edit2 },
    { id: 'rights', label: 'Betroffenenrechte', icon: Scale },
    { id: 'measures', label: 'Maßnahmen', icon: Lock },
    { id: 'documents', label: 'Dokumente', icon: FileText },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [settingsRes, complianceRes] = await Promise.all([
        settingsAPI.getAll(),
        settingsAPI.getCompliance()
      ]);
      setSettings(settingsRes.data.data || {});
      setSettingsForm(settingsRes.data.data || {});
      setCompliance(complianceRes.data.data || []);
    } catch (err) {
      console.error('Fehler beim Laden:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await settingsAPI.update(settingsForm);
      setSettings(settingsForm);
      setEditingSettings(false);
      showMessage('Einstellungen gespeichert!', 'success');
    } catch (err) {
      showMessage('Fehler beim Speichern', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleComplianceStatus = async (item) => {
    const newStatus = item.status === 'done' ? 'pending' : 'done';
    try {
      await settingsAPI.updateCompliance(item.id, { status: newStatus });
      setCompliance(prev => prev.map(c => c.id === item.id ? { ...c, status: newStatus } : c));
      showMessage(`"${item.label}" als ${newStatus === 'done' ? 'erledigt' : 'offen'} markiert`, 'success');
    } catch (err) {
      showMessage('Fehler beim Aktualisieren', 'error');
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  // Technische Maßnahmen (statisch)
  const technicalMeasures = [
    { icon: Lock, title: 'Passwort-Hashing', desc: 'bcrypt mit Kostenfaktor 12 — Passwörter werden niemals im Klartext gespeichert', status: 'active' },
    { icon: Shield, title: 'JWT-Authentifizierung', desc: 'Token mit 24h Ablaufzeit, sichere Signatur mit Secret Key', status: 'active' },
    { icon: Clock, title: 'Rate Limiting', desc: 'Max. 100 Anfragen pro 15 Min. — Schutz vor Brute-Force', status: 'active' },
    { icon: Eye, title: 'Audit-Protokollierung', desc: 'Alle sicherheitsrelevanten Aktionen werden mit Zeitstempel, IP und User-Agent protokolliert', status: 'active' },
    { icon: Database, title: 'Prepared Statements', desc: 'Alle DB-Abfragen nutzen parametrisierte Queries — SQL-Injection-Schutz', status: 'active' },
    { icon: Shield, title: 'Helmet.js', desc: 'Sichere HTTP-Header (X-Frame-Options, CSP, HSTS, etc.)', status: 'active' },
    { icon: Lock, title: 'CORS-Konfiguration', desc: 'Nur erlaubte Ursprünge (localhost:3000, localhost:5173)', status: 'active' },
    { icon: Users, title: 'Rollenbasierte Zugriffskontrolle', desc: 'Admin-, DPO- und User-Rollen mit getrennten Berechtigungen', status: 'active' },
    { icon: AlertTriangle, title: 'Account-Sperrung', desc: 'Automatische Sperrung nach 5 fehlgeschlagenen Login-Versuchen', status: 'active' },
    { icon: FileText, title: 'Input-Validierung', desc: 'Alle Eingaben werden serverseitig mit express-validator geprüft', status: 'active' },
  ];

  // Betroffenenrechte
  const dataSubjectRights = [
    { article: 'Art. 15', title: 'Auskunftsrecht', desc: 'Benutzer können eine vollständige Kopie ihrer Daten im JSON-Format exportieren.', endpoint: 'GET /api/gdpr/export', implemented: true },
    { article: 'Art. 16', title: 'Recht auf Berichtigung', desc: 'Benutzer können ihr Profil jederzeit selbst aktualisieren.', endpoint: 'PUT /api/users/profile', implemented: true },
    { article: 'Art. 17', title: 'Recht auf Löschung', desc: 'Benutzer können ihr Konto und alle zugehörigen Daten löschen lassen.', endpoint: 'DELETE /api/gdpr/account', implemented: true },
    { article: 'Art. 18', title: 'Recht auf Einschränkung', desc: 'Admin kann Benutzerkonten deaktivieren/einschränken.', endpoint: 'PUT /api/admin/users/:id/role', implemented: true },
    { article: 'Art. 20', title: 'Datenübertragbarkeit', desc: 'Datenexport im maschinenlesbaren JSON-Format.', endpoint: 'GET /api/gdpr/export', implemented: true },
    { article: 'Art. 21', title: 'Widerspruchsrecht', desc: 'Benutzer können Einwilligungen jederzeit widerrufen.', endpoint: 'POST /api/gdpr/consent', implemented: true },
    { article: 'Art. 7 Abs. 3', title: 'Widerruf der Einwilligung', desc: 'Einwilligungen können jederzeit mit Wirkung für die Zukunft widerrufen werden.', endpoint: 'POST /api/gdpr/consent', implemented: true },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const doneCount = compliance.filter(i => i.status === 'done').length;
  const pendingCount = compliance.filter(i => i.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Toast Message */}
      {message && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white ${
          message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {message.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
          <Shield className="h-6 w-6 md:h-7 md:w-7 text-blue-600" />
          Datenschutz & DSGVO
        </h1>
        <Link
          to="/privacy"
          target="_blank"
          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
        >
          <ExternalLink className="h-4 w-4" />
          <span className="hidden sm:inline">Datenschutzerklärung ansehen</span>
          <span className="sm:hidden">Datenschutz</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto -mx-1 px-1 scrollbar-hide">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-1.5 px-3 md:px-4 py-2.5 rounded-lg text-xs md:text-sm font-medium transition-colors flex-1 justify-center whitespace-nowrap ${
              activeTab === id
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Übersicht Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          {/* Status-Karten */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <CheckCircle className="h-8 w-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold">{doneCount}</p>
              <p className="text-sm text-gray-500">Umgesetzt</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <AlertTriangle className="h-8 w-8 text-yellow-500 mb-2" />
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-sm text-gray-500">Offen</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <Scale className="h-8 w-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{dataSubjectRights.length}</p>
              <p className="text-sm text-gray-500">Betroffenenrechte</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <Lock className="h-8 w-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold">{technicalMeasures.length}</p>
              <p className="text-sm text-gray-500">TOM aktiv</p>
            </div>
          </div>

          {/* Compliance Checkliste - Interaktiv */}
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold">DSGVO-Compliance Checkliste</h2>
              <span className="text-xs text-gray-500">Klicken zum Umschalten</span>
            </div>
            <div className="divide-y">
              {compliance.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-start gap-3 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => toggleComplianceStatus(item)}
                >
                  {item.status === 'done' ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.detail}</p>
                  </div>
                  <span className={`ml-auto text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                    item.status === 'done'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {item.status === 'done' ? 'Umgesetzt' : 'Ausstehend'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Einstellungen Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-4">
          {/* Organisation */}
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold">🏢 Verantwortliche Stelle (Art. 4 Nr. 7)</h2>
              {!editingSettings && (
                <button onClick={() => setEditingSettings(true)} className="text-sm text-primary-600 hover:text-primary-800 flex items-center gap-1">
                  <Edit2 className="h-4 w-4" /> Bearbeiten
                </button>
              )}
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name der Organisation</label>
                  <input
                    type="text"
                    value={settingsForm.org_name || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, org_name: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="z.B. Augenarztpraxis Dr. Jerrentrup"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                  <input
                    type="text"
                    value={settingsForm.org_address || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, org_address: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="Straße, PLZ Ort"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
                  <input
                    type="email"
                    value={settingsForm.org_email || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, org_email: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="datenschutz@praxis.de"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                  <input
                    type="tel"
                    value={settingsForm.org_phone || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, org_phone: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="+49 6421 ..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Datenschutzbeauftragter */}
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">🛡️ Datenschutzbeauftragter (Art. 37-39)</h2>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={settingsForm.dpo_name || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, dpo_name: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="Name des DSB"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
                  <input
                    type="email"
                    value={settingsForm.dpo_email || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, dpo_email: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="dsb@praxis.de"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                  <input
                    type="tel"
                    value={settingsForm.dpo_phone || ''}
                    onChange={e => setSettingsForm(prev => ({ ...prev, dpo_phone: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                    placeholder="+49 ..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Aufbewahrungsfristen */}
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">⏱️ Aufbewahrungsfristen (Art. 5 Abs. 1 lit. e)</h2>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Benutzerdaten (Tage)</label>
                  <input
                    type="number"
                    value={settingsForm.retention_user_data || '365'}
                    onChange={e => setSettingsForm(prev => ({ ...prev, retention_user_data: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Audit-Log (Tage)</label>
                  <input
                    type="number"
                    value={settingsForm.retention_audit_log || '730'}
                    onChange={e => setSettingsForm(prev => ({ ...prev, retention_audit_log: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Feedback (Tage)</label>
                  <input
                    type="number"
                    value={settingsForm.retention_feedback || '365'}
                    onChange={e => setSettingsForm(prev => ({ ...prev, retention_feedback: e.target.value }))}
                    disabled={!editingSettings}
                    className="w-full border rounded-lg px-3 py-2 text-sm disabled:bg-gray-50"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Speichern / Abbrechen */}
          {editingSettings && (
            <div className="flex gap-3">
              <button
                onClick={saveSettings}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Speichern...' : 'Einstellungen speichern'}
              </button>
              <button
                onClick={() => { setEditingSettings(false); setSettingsForm(settings); }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                <X className="h-4 w-4" />
                Abbrechen
              </button>
            </div>
          )}
        </div>
      )}

      {/* Betroffenenrechte Tab */}
      {activeTab === 'rights' && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-semibold text-blue-800 mb-2">ℹ️ Betroffenenrechte nach DSGVO</h3>
            <p className="text-sm text-blue-700">
              Alle Benutzer können ihre Rechte über ihr Profil oder die folgenden API-Endpunkte ausüben.
              Als Administrator haben Sie die Pflicht, Anfragen innerhalb von 30 Tagen zu bearbeiten (Art. 12 Abs. 3 DSGVO).
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm">
            <div className="divide-y">
              {dataSubjectRights.map((right, i) => (
                <div key={i} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-blue-100 text-blue-700 text-xs font-mono px-2 py-1 rounded">{right.article}</span>
                      <h3 className="font-semibold text-sm">{right.title}</h3>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                      ✅ Implementiert
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{right.desc}</p>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600">{right.endpoint}</code>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Technische Maßnahmen Tab */}
      {activeTab === 'measures' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Technische und Organisatorische Maßnahmen (TOM) — Art. 32 DSGVO</h2>
            </div>
            <div className="divide-y">
              {technicalMeasures.map((measure, i) => {
                const Icon = measure.icon;
                return (
                  <div key={i} className="p-4 flex items-start gap-3 hover:bg-gray-50">
                    <div className="bg-primary-100 p-2 rounded-lg flex-shrink-0">
                      <Icon className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{measure.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">{measure.desc}</p>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full flex-shrink-0">
                      Aktiv
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Dokumente Tab */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">DSGVO-Dokumentation</h2>
            </div>
            <div className="divide-y">
              <Link to="/privacy" target="_blank" className="p-4 flex items-center gap-3 hover:bg-gray-50">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">Datenschutzerklärung</h3>
                  <p className="text-xs text-gray-500">Art. 13/14 DSGVO — Informationspflichten</p>
                </div>
                <ExternalLink className="h-4 w-4 text-gray-400" />
              </Link>

              <div className="p-4 flex items-center gap-3 hover:bg-gray-50">
                <div className="bg-green-100 p-2 rounded-lg">
                  <BookOpen className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">Verarbeitungsverzeichnis</h3>
                  <p className="text-xs text-gray-500">Art. 30 DSGVO — docs/VERARBEITUNGSVERZEICHNIS.md</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Vorhanden</span>
              </div>

              <div className="p-4 flex items-center gap-3 hover:bg-gray-50">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <FileText className="h-5 w-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">Zweckbestimmung</h3>
                  <p className="text-xs text-gray-500">MDR/IEC 62304 — docs/ZWECKBESTIMMUNG.md</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Vorhanden</span>
              </div>

              <div className="p-4 flex items-center gap-3 hover:bg-gray-50">
                <div className="bg-orange-100 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">DSGVO-Referenz für Gesundheits-Apps</h3>
                  <p className="text-xs text-gray-500">Referenzdokument für DSGVO-Konformität</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Vorhanden</span>
              </div>

              <div className="p-4 flex items-center gap-3 hover:bg-gray-50">
                <div className="bg-red-100 p-2 rounded-lg">
                  <FileText className="h-5 w-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">MDR/IEC 62304 Referenz</h3>
                  <p className="text-xs text-gray-500">Referenz für medizinische Software-Entwicklung</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Vorhanden</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
