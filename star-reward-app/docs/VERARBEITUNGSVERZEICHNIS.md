# Verzeichnis von Verarbeitungstätigkeiten (Art. 30 DSGVO)

**Verantwortlicher:** [Name/Organisation eintragen]  
**Vertreter:** [Falls zutreffend]  
**Datenschutzbeauftragter:** [Name, E-Mail eintragen]  
**Datum der letzten Aktualisierung:** April 2026  
**System:** StarReward v1.0.0

---

## Verarbeitungstätigkeit 1: Benutzerregistrierung und Authentifizierung

| Feld | Inhalt |
|------|--------|
| **Zweck** | Erstellung und Verwaltung von Benutzerkonten; Zugangssteuerung |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) |
| **Kategorien betroffener Personen** | Mitarbeiter der Arztpraxis |
| **Kategorien personenbezogener Daten** | E-Mail-Adresse, Vorname, Nachname, Passwort (bcrypt-Hash), Praxisname, Praxisstandort, Biografie (optional), Profilbild (optional), Rolle (user/admin) |
| **Empfänger** | Keine Weitergabe an Dritte |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | Bei Löschung des Benutzerkontos |
| **TOMs** | bcrypt-Hashing (Faktor 12), JWT-Authentifizierung, Rate-Limiting, Account-Lockout nach 5 Fehlversuchen |

## Verarbeitungstätigkeit 2: Sternvergabe (Mitarbeiter-Anerkennung)

| Feld | Inhalt |
|------|--------|
| **Zweck** | Gegenseitige Anerkennung und Wertschätzung unter Mitarbeitern |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. a DSGVO (Einwilligung) |
| **Kategorien betroffener Personen** | Mitarbeiter (Sender und Empfänger) |
| **Kategorien personenbezogener Daten** | Sender-ID, Empfänger-ID, Nachricht, Kategorie, Anzahl Sterne, Zeitstempel |
| **Empfänger** | Empfänger der Sterne (begrenzt: Name, Nachricht); Administratoren (vollständig) |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | 24 Monate, danach Anonymisierung |
| **TOMs** | Zugriffskontrollen (nur eigene Daten einsehbar), Audit-Logging |

## Verarbeitungstätigkeit 3: Belohnungseinlösung

| Feld | Inhalt |
|------|--------|
| **Zweck** | Einlösung gesammelter Sterne gegen Belohnungen |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung) |
| **Kategorien betroffener Personen** | Mitarbeiter |
| **Kategorien personenbezogener Daten** | Benutzer-ID, Belohnungs-ID, Status, Zeitstempel |
| **Empfänger** | Administratoren (zur Bearbeitung) |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | Bei Löschung des Benutzerkontos |
| **TOMs** | Rollenbasierte Zugriffskontrolle |

## Verarbeitungstätigkeit 4: Anonymes Feedback

| Feld | Inhalt |
|------|--------|
| **Zweck** | Anonyme Rückmeldung an Praxisleitung |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **Kategorien betroffener Personen** | Mitarbeiter (anonym) |
| **Kategorien personenbezogener Daten** | Feedback-Text, Kategorie — KEINE Benutzer-ID oder sonstige identifizierende Daten |
| **Empfänger** | Administratoren |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | 12 Monate nach Erstellung |
| **TOMs** | Kein Rückschluss auf Absender möglich (Design) |

## Verarbeitungstätigkeit 5: Sicherheitsprotokollierung

| Feld | Inhalt |
|------|--------|
| **Zweck** | Schutz vor unbefugtem Zugriff, Erkennung von Sicherheitsvorfällen |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse) |
| **Kategorien betroffener Personen** | Alle Nutzer der Anwendung |
| **Kategorien personenbezogener Daten** | IP-Adresse, User-Agent, Zeitstempel, Ereignistyp (Login-Versuch, Zugriffsverletzung) |
| **Empfänger** | Administratoren; ggf. Behörden bei Sicherheitsvorfällen |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | 90 Tage |
| **TOMs** | Nur Admin-Zugriff auf Logs, automatische Löschung nach 90 Tagen |

## Verarbeitungstätigkeit 6: Audit-Logging (DSGVO-Rechenschaftspflicht)

| Feld | Inhalt |
|------|--------|
| **Zweck** | Nachweis der DSGVO-Compliance; Nachvollziehbarkeit von Datenverarbeitungen |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. c DSGVO (rechtliche Verpflichtung) i.V.m. Art. 5 Abs. 2 DSGVO (Rechenschaftspflicht) |
| **Kategorien betroffener Personen** | Alle Nutzer |
| **Kategorien personenbezogener Daten** | Benutzer-ID, Aktion, betroffene Ressource, IP-Adresse, Zeitstempel |
| **Empfänger** | Administratoren; Aufsichtsbehörden bei Prüfung |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | 3 Jahre |
| **TOMs** | Nur-Lese-Zugriff, Integritätsschutz |

## Verarbeitungstätigkeit 7: Einwilligungsverwaltung

| Feld | Inhalt |
|------|--------|
| **Zweck** | Nachweis erteilter und widerrufener Einwilligungen (Art. 7 Abs. 1 DSGVO) |
| **Rechtsgrundlage** | Art. 6 Abs. 1 lit. c DSGVO (rechtliche Verpflichtung) |
| **Kategorien betroffener Personen** | Alle registrierten Nutzer |
| **Kategorien personenbezogener Daten** | Benutzer-ID, Einwilligungstyp, Status (granted/revoked), IP-Adresse, Zeitstempel |
| **Empfänger** | Aufsichtsbehörden bei Prüfung |
| **Drittlandübermittlung** | Keine |
| **Löschfrist** | 3 Jahre nach Widerruf (Nachweispflicht) |
| **TOMs** | Unveränderliche Protokollierung, Zeitstempel |

---

## Technische und Organisatorische Maßnahmen (TOMs) — Übersicht (Art. 32 DSGVO)

| Maßnahme | Implementierung |
|----------|-----------------|
| **Pseudonymisierung** | UUIDs als Benutzer-IDs statt Klarnamen in Referenztabellen |
| **Verschlüsselung at Rest** | ⚠️ SQLite-Datenbank nicht verschlüsselt — Empfehlung: SQLCipher oder Datenbank-Verschlüsselung |
| **Verschlüsselung in Transit** | HTTPS/TLS erforderlich (Konfiguration in Produktionsumgebung) |
| **Zugriffskontrolle** | JWT-basierte Authentifizierung, RBAC (user/admin) |
| **Passwortschutz** | bcrypt mit Kostenfaktor 12 |
| **Brute-Force-Schutz** | Account-Lockout nach 5 Fehlversuchen in 15 Minuten |
| **Rate-Limiting** | ⚠️ Empfohlen, aber noch nicht flächendeckend implementiert |
| **Audit-Logging** | Vollständige Protokollierung aller datenschutzrelevanten Aktionen |
| **Datensicherung** | ⚠️ Kein automatisches Backup konfiguriert — muss eingerichtet werden |
| **Löschroutinen** | ⚠️ Automatische Löschung nach Ablauf der Fristen empfohlen |

---

*Dieses Verzeichnis muss bei jeder Änderung der Verarbeitungstätigkeiten aktualisiert werden. Mindestens jährliche Überprüfung erforderlich.*
