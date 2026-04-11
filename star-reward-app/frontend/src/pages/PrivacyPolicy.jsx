/**
 * Datenschutzerklärung (Art. 13/14 DSGVO)
 * Dynamische Datenschutzerklärung — Firmendaten werden aus den Admin-Einstellungen geladen
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';
import { settingsAPI } from '../services/api';

export default function PrivacyPolicy() {
  const [org, setOrg] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsAPI.getPublicPrivacy()
      .then(res => setOrg(res.data.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const orgName = org.org_name || '[Name des Verantwortlichen / Unternehmen]';
  const orgAddress = org.org_address || '[Adresse]';
  const orgEmail = org.org_email || 'datenschutz@[domain].de';
  const orgPhone = org.org_phone || '[Telefonnummer]';
  const dpoName = org.dpo_name || '[Name des DSB]';
  const dpoEmail = org.dpo_email || 'dsb@[domain].de';
  const dpoPhone = org.dpo_phone || '';

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-primary-600 hover:underline mb-6">
          <ArrowLeft className="h-4 w-4" /> Zurück
        </Link>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="h-8 w-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-gray-900">Datenschutzerklärung</h1>
          </div>
          <p className="text-sm text-gray-500 mb-8">Stand: April 2026 — Version 1.0</p>

          {/* 1. Verantwortlicher */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">1. Verantwortlicher (Art. 13 Abs. 1 lit. a DSGVO)</h2>
            <p className="text-gray-700">
              {orgName}<br />
              {orgAddress}<br />
              E-Mail: {orgEmail}<br />
              Telefon: {orgPhone}
            </p>
          </section>

          {/* 2. Datenschutzbeauftragter */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">2. Datenschutzbeauftragter (Art. 37 DSGVO)</h2>
            <p className="text-gray-700">
              {dpoName}<br />
              E-Mail: {dpoEmail}
              {dpoPhone && <><br />Telefon: {dpoPhone}</>}
            </p>
          </section>

          {/* 3. Zwecke und Rechtsgrundlagen */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">3. Zwecke und Rechtsgrundlagen der Verarbeitung (Art. 6, Art. 9 DSGVO)</h2>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border p-2 text-left">Zweck</th>
                  <th className="border p-2 text-left">Daten</th>
                  <th className="border p-2 text-left">Rechtsgrundlage</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="border p-2">Benutzerregistrierung & Authentifizierung</td><td className="border p-2">E-Mail, Name, Passwort (gehasht)</td><td className="border p-2">Art. 6 Abs. 1 lit. b DSGVO (Vertrag)</td></tr>
                <tr><td className="border p-2">Sternvergabe & Anerkennung</td><td className="border p-2">Sender-/Empfänger-ID, Nachricht, Kategorie</td><td className="border p-2">Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)</td></tr>
                <tr><td className="border p-2">Belohnungseinlösung</td><td className="border p-2">Benutzer-ID, Belohnungs-ID, Zeitstempel</td><td className="border p-2">Art. 6 Abs. 1 lit. b DSGVO (Vertrag)</td></tr>
                <tr><td className="border p-2">Anonymes Feedback</td><td className="border p-2">Feedback-Text, Kategorie (keine Benutzer-ID)</td><td className="border p-2">Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse)</td></tr>
                <tr><td className="border p-2">Sicherheitsprotokollierung</td><td className="border p-2">IP-Adresse, User-Agent, Zeitstempel</td><td className="border p-2">Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse)</td></tr>
              </tbody>
            </table>
          </section>

          {/* 4. Empfänger */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">4. Empfänger der Daten (Art. 13 Abs. 1 lit. e DSGVO)</h2>
            <p className="text-gray-700">
              Ihre Daten werden grundsätzlich nicht an Dritte weitergegeben. Eine Übermittlung findet nur statt an:
            </p>
            <ul className="list-disc ml-6 text-gray-700 mt-2">
              <li>IT-Dienstleister für Hosting und Wartung (Auftragsverarbeitung gemäß Art. 28 DSGVO)</li>
              <li>Behörden bei gesetzlicher Verpflichtung</li>
            </ul>
          </section>

          {/* 5. Speicherdauer */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">5. Speicherdauer (Art. 13 Abs. 2 lit. a DSGVO)</h2>
            <ul className="list-disc ml-6 text-gray-700">
              <li>Benutzerdaten: Bis zur Löschung des Kontos</li>
              <li>Sternvergabe-Daten: 24 Monate, danach automatische Anonymisierung</li>
              <li>Sicherheitsprotokolle: 90 Tage</li>
              <li>Einwilligungsprotokolle: 3 Jahre nach Widerruf (Nachweispflicht)</li>
            </ul>
          </section>

          {/* 6. Betroffenenrechte */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">6. Ihre Rechte (Art. 15–22 DSGVO)</h2>
            <ul className="list-disc ml-6 text-gray-700 space-y-1">
              <li><strong>Auskunftsrecht (Art. 15):</strong> Sie können eine Kopie Ihrer Daten anfordern.</li>
              <li><strong>Berichtigung (Art. 16):</strong> Sie können fehlerhafte Daten korrigieren lassen.</li>
              <li><strong>Löschung (Art. 17):</strong> Sie können die Löschung Ihres Kontos und aller Daten verlangen.</li>
              <li><strong>Einschränkung (Art. 18):</strong> Sie können die Verarbeitung einschränken lassen.</li>
              <li><strong>Datenübertragbarkeit (Art. 20):</strong> Sie können Ihre Daten im JSON-Format exportieren.</li>
              <li><strong>Widerspruch (Art. 21):</strong> Sie können der Verarbeitung widersprechen.</li>
              <li><strong>Widerruf (Art. 7 Abs. 3):</strong> Erteilte Einwilligungen können jederzeit widerrufen werden.</li>
            </ul>
            <p className="text-gray-700 mt-3">
              Diese Rechte können Sie unter <strong>Profil → Datenschutz</strong> oder per E-Mail an {orgEmail} ausüben.
            </p>
          </section>

          {/* 7. Beschwerderecht */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">7. Beschwerderecht (Art. 77 DSGVO)</h2>
            <p className="text-gray-700">
              Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer Daten gegen die DSGVO verstößt.
            </p>
          </section>

          {/* 8. Sicherheitsmaßnahmen */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">8. Technische und organisatorische Maßnahmen (Art. 32 DSGVO)</h2>
            <ul className="list-disc ml-6 text-gray-700 space-y-1">
              <li>Passwörter werden mit bcrypt (Kostenfaktor 12) gehasht</li>
              <li>HTTPS/TLS-Verschlüsselung für alle Datenübertragungen</li>
              <li>JWT-basierte Authentifizierung mit Ablaufzeiten</li>
              <li>Rollenbasierte Zugriffskontrolle (RBAC)</li>
              <li>Rate-Limiting zum Schutz vor Brute-Force-Angriffen</li>
              <li>Umfassende Audit-Protokollierung</li>
              <li>Account-Sperrung nach fehlgeschlagenen Anmeldeversuchen</li>
            </ul>
          </section>

          {/* 9. Automatisierte Entscheidungsfindung */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">9. Automatisierte Entscheidungsfindung (Art. 22 DSGVO)</h2>
            <p className="text-gray-700">
              Es findet keine automatisierte Entscheidungsfindung oder Profiling im Sinne von Art. 22 DSGVO statt. Alle Entscheidungen innerhalb der Anwendung werden von den Nutzern selbst getroffen.
            </p>
          </section>

          {/* 10. Drittlandtransfers */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">10. Datenübermittlung in Drittländer (Art. 44–49 DSGVO)</h2>
            <p className="text-gray-700">
              Die Datenverarbeitung erfolgt ausschließlich auf Servern innerhalb der Europäischen Union. Eine Übermittlung in Drittländer findet grundsätzlich nicht statt. Sollte dies erforderlich werden, erfolgt dies nur auf Grundlage eines Angemessenheitsbeschlusses oder unter Verwendung von Standardvertragsklauseln.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
