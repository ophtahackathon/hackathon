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

### Backend starten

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

### Frontend starten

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

## 📁 Projektstruktur

```
star-reward-app/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API-Logik
│   │   ├── middleware/      # Auth & Validierung
│   │   ├── models/          # Datenbank-Schema
│   │   ├── routes/          # API-Endpunkte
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

## 🔧 Umgebungsvariablen

Backend `.env`:
```
PORT=3001
JWT_SECRET=ihr-geheimer-schluessel
JWT_EXPIRES_IN=7d
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000
```

## 📝 Lizenz

MIT License - Frei zur Verwendung und Modifikation.

---

Entwickelt für das Hackathon 2024 🏆
