/**
 * Admin TimeTec Integration Seite
 * Verwaltung der TimeTec-Anbindung für Mitarbeiter-Synchronisation und Urlaubsverwaltung
 */
import { useState, useEffect } from 'react';
import { timetecAPI } from '../../services/api';
import { RefreshCw, Users, Building, Calendar, Wifi, WifiOff, CheckCircle, AlertCircle, Play, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminTimeTec() {
  const [status, setStatus] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [activeTab, setActiveTab] = useState('status');

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const res = await timetecAPI.getStatus();
      setStatus(res.data.data);
    } catch (error) {
      console.error('Fehler beim Laden des Status:', error);
      toast.error('Fehler beim Laden des TimeTec-Status');
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const res = await timetecAPI.getEmployees();
      setEmployees(res.data.data || []);
    } catch (error) {
      toast.error('Fehler beim Laden der Mitarbeiter');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const res = await timetecAPI.getDepartments();
      setDepartments(res.data.data || []);
    } catch (error) {
      toast.error('Fehler beim Laden der Abteilungen');
    } finally {
      setLoading(false);
    }
  };

  const loadLeaveTypes = async () => {
    try {
      setLoading(true);
      const res = await timetecAPI.getLeaveTypes();
      setLeaveTypes(res.data.data || []);
    } catch (error) {
      toast.error('Fehler beim Laden der Urlaubstypen');
    } finally {
      setLoading(false);
    }
  };

  const handleSyncEmployees = async (dryRun = true) => {
    try {
      setSyncing(true);
      const res = await timetecAPI.syncEmployees({ dryRun, useMockData: !status?.configured });
      setSyncResult(res.data.data);
      toast.success(dryRun ? 'Simulation abgeschlossen' : 'Synchronisation abgeschlossen!');
    } catch (error) {
      toast.error('Fehler bei der Synchronisation');
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncDepartments = async (dryRun = true) => {
    try {
      setSyncing(true);
      const res = await timetecAPI.syncDepartments({ dryRun });
      setSyncResult(res.data.data);
      toast.success(dryRun ? 'Simulation abgeschlossen' : 'Praxen-Synchronisation abgeschlossen!');
    } catch (error) {
      toast.error('Fehler bei der Abteilungs-Synchronisation');
    } finally {
      setSyncing(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSyncResult(null);
    if (tab === 'employees') loadEmployees();
    if (tab === 'departments') loadDepartments();
    if (tab === 'leave') loadLeaveTypes();
  };

  if (loading && !status) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'status', label: 'Status', icon: Wifi },
    { id: 'employees', label: 'Mitarbeiter', icon: Users },
    { id: 'departments', label: 'Abteilungen', icon: Building },
    { id: 'leave', label: 'Urlaub', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-xl md:text-2xl font-bold">TimeTec Integration</h1>
        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs md:text-sm font-medium ${
          status?.configured 
            ? 'bg-green-100 text-green-700' 
            : 'bg-yellow-100 text-yellow-700'
        }`}>
          {status?.configured ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          {status?.configured ? 'Verbunden' : 'Mock-Modus'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto scrollbar-hide">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handleTabChange(id)}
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

      {/* Status Tab */}
      {activeTab === 'status' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="font-semibold text-base md:text-lg mb-4">Konfigurationsstatus</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-600">API-URL</span>
                <span className="font-mono text-sm">{status?.apiUrl || 'Nicht konfiguriert'}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-600">API-Key</span>
                <span className={`font-medium ${status?.hasApiKey ? 'text-green-600' : 'text-red-600'}`}>
                  {status?.hasApiKey ? '✅ Gesetzt' : '❌ Fehlt'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-600">Company-ID</span>
                <span className={`font-medium ${status?.hasCompanyId ? 'text-green-600' : 'text-red-600'}`}>
                  {status?.hasCompanyId ? '✅ Gesetzt' : '❌ Fehlt'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-600">Status</span>
                <span className={`font-medium ${status?.configured ? 'text-green-600' : 'text-yellow-600'}`}>
                  {status?.configured ? 'Live-Modus' : 'Mock-Modus (Testdaten)'}
                </span>
              </div>
            </div>
            <p className="mt-4 text-sm text-gray-500">{status?.message}</p>
          </div>

          {!status?.configured && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Mock-Modus aktiv</h3>
              <p className="text-sm text-yellow-700 mb-3">
                TimeTec ist nicht konfiguriert. Die Synchronisation verwendet Testdaten. 
                Für die Live-Anbindung setzen Sie folgende Umgebungsvariablen in der <code className="bg-yellow-100 px-1 rounded">.env</code>-Datei:
              </p>
              <pre className="bg-yellow-100 p-3 rounded text-xs overflow-x-auto">
{`TIMETEC_API_URL=https://api.timeteccloud.com/api
TIMETEC_API_KEY=ihr-api-schluessel
TIMETEC_COMPANY_ID=ihre-firmen-id`}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Employees Tab */}
      {activeTab === 'employees' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={() => handleSyncEmployees(true)}
              disabled={syncing}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors disabled:opacity-50 text-sm"
            >
              <Eye className="h-4 w-4" />
              Simulation (Dry Run)
            </button>
            <button
              onClick={() => handleSyncEmployees(false)}
              disabled={syncing}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
            >
              {syncing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Jetzt synchronisieren
            </button>
          </div>

          {syncResult && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold mb-3">Synchronisationsergebnis {syncResult.dryRun && '(Simulation)'}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold">{syncResult.total}</p>
                  <p className="text-xs text-gray-500">Gesamt</p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-green-600">{syncResult.created}</p>
                  <p className="text-xs text-gray-500">Neu erstellt</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-blue-600">{syncResult.updated}</p>
                  <p className="text-xs text-gray-500">Aktualisiert</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-yellow-600">{syncResult.skipped}</p>
                  <p className="text-xs text-gray-500">Übersprungen</p>
                </div>
              </div>
              {syncResult.isMockData && (
                <p className="mt-3 text-xs text-yellow-600">⚠️ Mock-Daten wurden verwendet</p>
              )}
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b flex items-center justify-between">
              <h2 className="font-semibold">Mitarbeiter von TimeTec</h2>
              <span className="text-sm text-gray-500">{employees.length} Einträge</span>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            ) : employees.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">Keine Mitarbeiter gefunden</p>
            ) : (
              <div className="divide-y max-h-96 overflow-y-auto">
                {employees.map((emp, i) => (
                  <div key={i} className="p-3 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-sm">{emp.firstName || emp.first_name} {emp.lastName || emp.last_name}</p>
                      <p className="text-xs text-gray-500">{emp.email}</p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">{emp.department || emp.departmentName || '-'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Departments Tab */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={() => handleSyncDepartments(true)}
              disabled={syncing}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors disabled:opacity-50 text-sm"
            >
              <Eye className="h-4 w-4" />
              Simulation
            </button>
            <button
              onClick={() => handleSyncDepartments(false)}
              disabled={syncing}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 text-sm"
            >
              {syncing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Als Praxen synchronisieren
            </button>
          </div>

          {syncResult && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="font-semibold mb-3">Ergebnis {syncResult.dryRun && '(Simulation)'}</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold">{syncResult.total}</p>
                  <p className="text-xs text-gray-500">Gesamt</p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-green-600">{syncResult.created}</p>
                  <p className="text-xs text-gray-500">Neu erstellt</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-yellow-600">{syncResult.skipped}</p>
                  <p className="text-xs text-gray-500">Bereits vorhanden</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Abteilungen von TimeTec</h2>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            ) : departments.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">Keine Abteilungen gefunden</p>
            ) : (
              <div className="divide-y">
                {departments.map((dept, i) => (
                  <div key={i} className="p-3 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-sm">{dept.name}</p>
                      <p className="text-xs text-gray-500">{dept.location || 'Kein Standort'}</p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">ID: {dept.id}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Leave Tab */}
      {activeTab === 'leave' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Urlaubstypen</h2>
            </div>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
              </div>
            ) : leaveTypes.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">Keine Urlaubstypen gefunden</p>
            ) : (
              <div className="divide-y">
                {leaveTypes.map((lt, i) => (
                  <div key={i} className="p-3 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-sm">{lt.name}</p>
                      <p className="text-xs text-gray-500">{lt.description || lt.code || ''}</p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{lt.code || lt.id}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-semibold text-blue-800 mb-2">ℹ️ Urlaubs-Integration</h3>
            <p className="text-sm text-blue-700">
              Wenn ein Mitarbeiter die Belohnung "Extra Urlaubstag" einlöst, wird automatisch ein Urlaubsantrag 
              in TimeTec erstellt. Dies erfordert eine konfigurierte TimeTec-Verbindung.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
