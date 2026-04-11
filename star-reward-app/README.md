# ⭐ StarReward - Mitarbeiter-Belohnungssystem

Ein vollständiges Web-basiertes Belohnungssystem für Mitarbeiter, das gegenseitige Anerkennung und Motivation fördert.

## 📋 Funktionsübersicht

### Für Mitarbeiter
- **Sterne vergeben**: Jeder Mitarbeiter erhält 10 Sterne pro Monat (120 im Jahr), um Kollegen zu loben
- **Belohnungen einlösen**: Gesammelte Sterne können gegen Prämien eingetauscht werden
- **Profil verwalten**: Persönliche Informationen und Praxiszugehörigkeit
- **Rangliste einsehen**: Wer hat die meisten Sterne erhalten/vergeben
- **Anonymes Feedback**: Verbesserungsvorschläge ohne Namensnennung

### Für Administratoren (Dr. Med. Jan Jerrentrup)
- **Dashboard**: Übersicht über alle Statistiken
- **Benutzerverwaltung**: Rollen zuweisen, Übersicht pro Praxis
- **Belohnungen verwalten**: Neue Prämien erstellen, bearbeiten, löschen
- **Feedback lesen**: Alle anonymen Rückmeldungen einsehen
- **TimeTec Integration**: Mitarbeiter synchronisieren, Urlaub verwalten

## 🎁 Belohnungen im Katalog

1. **Digitale Grußkarte** (automatisch bei 20 erhaltenen Sternen)
2. **Urlaubstag** (100 Sterne)
3. **Monetäre Belohnung (50€)** (50 Sterne)
4. **Gutschein Restaurant** (30 Sterne)
5. **Wellness-Gutschein** (40 Sterne)
6. **Fortbildung Wunschthema** (80 Sterne)
7. **Team-Event Teilnahme** (60 Sterne)
8. **Premium Parkplatz (1 Monat)** (25 Sterne)

## 🛡️ Sicherheitskonzept

- **Passwort-Hashing**: bcrypt mit Salt-Rounds
- **JWT-Authentifizierung**: Sichere Token mit Ablaufzeit
- **Rate Limiting**: Schutz vor Brute-Force-Angriffen
- **Helmet.js**: Sichere HTTP-Header
- **CORS**: Konfigurierte Ursprünge
- **Input-Validierung**: Alle Eingaben werden geprüft
- **SQL-Injection-Schutz**: Prepared Statements

## 🚀 Installation & Start

### Voraussetzungen
- Node.js 18+
- npm oder yarn

### Schnellstart (Backend + Frontend gleichzeitig)

```bash
cd star-reward-app

# Alle Abhängigkeiten installieren (Root, Backend & Frontend)
npm install
npm run install:all

# Datenbank initialisieren (erstellt Admin-User und Belohnungen)
cd backend && npm run init-db && cd ..

# Backend + Frontend im Entwicklungsmodus starten
npm run dev
```

Das startet **beide Server gleichzeitig** in einem Terminal:
- 🖥️ **Frontend**: http://localhost:3000
- ⚙️ **Backend API**: http://localhost:3001

### Verfügbare npm-Befehle (Root-Verzeichnis)

| Befehl | Beschreibung |
|--------|-------------|
| `npm run dev` | Startet Backend (nodemon) + Frontend (vite) im **Entwicklungsmodus** |
| `npm start` | Startet Backend (node) + Frontend (vite preview) im **Produktionsmodus** |
| `npm run install:all` | Installiert Abhängigkeiten für Backend und Frontend |
| `npm run build` | Baut das Frontend für Produktion |
| `npm run backend:dev` | Startet nur das Backend (mit nodemon) |
| `npm run frontend:dev` | Startet nur das Frontend (mit vite) |

### Backend einzeln starten

```bash
cd star-reward-app/backend

# Abhängigkeiten installieren
npm install

# Datenbank initialisieren (erstellt Admin-User und Belohnungen)
npm run init-db

# Server starten
npm start
```

Der Backend-Server läuft auf **http://localhost:3001**

### Frontend einzeln starten

```bash
cd star-reward-app/frontend

# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npm run dev
```

Die Anwendung ist unter **http://localhost:3000** erreichbar.

## 👤 Standard-Accounts

Nach der Datenbank-Initialisierung (`npm run init-db`) stehen folgende Accounts zur Verfügung:

### Admin-Account
- **E-Mail**: `jan.jerrentrup@praxis.de`
- **Passwort**: `Admin123!Sicher`
- **Rolle**: Administrator (voller Zugriff)

### Test-Benutzer
- **E-Mail**: `test@test.de`
- **Passwort**: `test123`
- **Rolle**: Normaler Benutzer

## 🔗 TimeTec Integration (Plug & Play)

StarReward bietet eine vollständige Integration mit TimeTec Cloud für die Synchronisation von Mitarbeitern und Urlaubsverwaltung.

### Konfiguration

Setzen Sie folgende Umgebungsvariablen in der `.env`-Datei:

```bash
# TimeTec API Konfiguration
TIMETEC_API_URL=https://api.timeteccloud.com/api
TIMETEC_API_KEY=ihr-api-schluessel
TIMETEC_COMPANY_ID=ihre-firmen-id
TIMETEC_TIMEOUT=30000
```

### Funktionen

| Funktion | Beschreibung |
|----------|--------------|
| **Mitarbeiter-Synchronisation** | Importiert alle Mitarbeiter aus TimeTec automatisch in StarReward |
| **Abteilungs-Synchronisation** | Synchronisiert Abteilungen/Praxen aus TimeTec |
| **Urlaubs-Integration** | Trägt eingelöste Urlaubstage automatisch in TimeTec ein |
| **Anwesenheitsdaten** | Ruft Anwesenheitsdaten für Statistiken ab |

### API-Endpunkte

```
GET  /api/timetec/status              - Konfigurationsstatus prüfen
GET  /api/timetec/test-connection     - Verbindung testen
GET  /api/timetec/employees           - Mitarbeiter von TimeTec abrufen
POST /api/timetec/sync/employees      - Mitarbeiter synchronisieren
GET  /api/timetec/departments         - Abteilungen abrufen
POST /api/timetec/sync/departments    - Abteilungen als Praxen synchronisieren
GET  /api/timetec/leave-types         - Urlaubstypen abrufen
POST /api/timetec/leave/request       - Urlaubstag eintragen
GET  /api/timetec/leave/balance/:id   - Urlaubsanspruch abfragen
GET  /api/timetec/attendance/:id      - Anwesenheitsdaten abrufen
```

### Mock-Modus

Wenn TimeTec nicht konfiguriert ist, verwendet das System automatisch Mock-Daten für Entwicklung und Tests:

```javascript
// Beispiel: Synchronisation mit Mock-Daten testen
POST /api/timetec/sync/employees
Body: { "useMockData": true, "dryRun": true }
```

### Synchronisation durchführen

```bash
# Als Admin einloggen und dann:

# 1. Status prüfen
curl -H "Authorization: Bearer TOKEN" http://localhost:3001/api/timetec/status

# 2. Mitarbeiter synchronisieren (erst Simulation)
curl -X POST -H "Authorization: Bearer TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"dryRun": true}' \
     http://localhost:3001/api/timetec/sync/employees

# 3. Echte Synchronisation
curl -X POST -H "Authorization: Bearer TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"dryRun": false}' \
     http://localhost:3001/api/timetec/sync/employees
```

## 📁 Projektstruktur

```
star-reward-app/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API-Logik
│   │   │   └── timetecController.js
│   │   ├── services/        # Business-Logik
│   │   │   └── timetecService.js
│   │   ├── middleware/      # Auth & Validierung
│   │   ├── models/          # Datenbank-Schema
│   │   ├── routes/          # API-Endpunkte
│   │   │   └── timetecRoutes.js
│   │   ├── utils/           # Hilfsfunktionen
│   │   └── server.js        # Express-Server
│   ├── uploads/             # Hochgeladene Dateien
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Wiederverwendbare Komponenten
│   │   ├── context/         # React Context (Auth)
│   │   ├── pages/           # Seiten-Komponenten
│   │   │   └── admin/       # Admin-Seiten
│   │   ├── services/        # API-Aufrufe
│   │   └── App.jsx          # Haupt-Komponente
│   └── package.json
│
└── README.md
```

## 🔌 API-Endpunkte

### Authentifizierung
- `POST /api/auth/register` - Registrierung
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Aktueller Benutzer

### Sterne
- `POST /api/stars/give` - Sterne vergeben
- `GET /api/stars/received` - Erhaltene Sterne
- `GET /api/stars/feed` - Öffentlicher Feed
- `GET /api/stars/stats` - Statistiken

### Belohnungen
- `GET /api/rewards` - Alle Belohnungen
- `POST /api/rewards/redeem` - Einlösen
- `GET /api/rewards/my/redemptions` - Meine Einlösungen

### Benutzer
- `GET /api/users/search` - Suche
- `GET /api/users/leaderboard` - Rangliste
- `PUT /api/users/profile` - Profil aktualisieren

### Feedback
- `POST /api/feedback` - Anonym senden
- `GET /api/feedback/categories` - Kategorien

### Admin
- `GET /api/admin/dashboard` - Übersicht
- `GET /api/admin/users` - Alle Benutzer
- `PUT /api/admin/users/:id/role` - Rolle ändern
- `POST /api/rewards/admin/create` - Belohnung erstellen

## 📱 Mobile-Kompatibilität

Die Anwendung ist vollständig responsiv und für mobile Geräte optimiert:
- Hamburger-Menü auf kleinen Bildschirmen
- Touch-freundliche Bedienelemente
- Optimierte Kartenansichten

## � Umgebungsvariablen

Backend `.env`:
```bash
# Server
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=ihr-geheimer-schluessel
JWT_EXPIRES_IN=24h

# Datenbank
DATABASE_PATH=./database.sqlite

# Admin
ADMIN_EMAIL=jan.jerrentrup@praxis.de
ADMIN_PASSWORD=Admin123!Sicher

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# TimeTec Integration (optional)
TIMETEC_API_URL=https://api.timeteccloud.com/api
TIMETEC_API_KEY=
TIMETEC_COMPANY_ID=
TIMETEC_TIMEOUT=30000
```

## 📝 Lizenz

MIT License - Frei zur Verwendung und Modifikation.

---

Entwickelt für das Hackathon 2024 🏆
