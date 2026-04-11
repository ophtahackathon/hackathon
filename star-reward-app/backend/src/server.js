/**
 * StarReward Backend Server
 * 
 * Haupt-Einstiegspunkt für das Backend.
 * Konfiguriert Express-Server mit allen Middleware und Routen.
 * 
 * @module server
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

// Datenbank initialisieren
const { getDatabase } = require('./models/database');

// Routen importieren
const apiRoutes = require('./routes');

// Express-App erstellen
const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy für korrektes Rate Limiting hinter Reverse Proxy
app.set('trust proxy', 1);

// ==========================================
// SICHERHEITS-MIDDLEWARE
// ==========================================

// Helmet für sichere HTTP-Header
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS-Konfiguration
const corsOptions = {
    origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 86400 // 24 Stunden
};
app.use(cors(corsOptions));

// Rate Limiting zum Schutz vor Brute-Force-Angriffen
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 Minuten
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        success: false,
        message: 'Zu viele Anfragen. Bitte versuchen Sie es später erneut.'
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api/', limiter);

// Strengeres Rate Limiting für Auth-Endpunkte
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Minuten
    max: 10, // Max 10 Versuche
    message: {
        success: false,
        message: 'Zu viele Anmeldeversuche. Bitte warten Sie 15 Minuten.'
    }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// ==========================================
// ALLGEMEINE MIDDLEWARE
// ==========================================

// JSON-Body-Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request-Logging (einfache Version)
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
});

// ==========================================
// STATISCHE DATEIEN
// ==========================================

// Upload-Verzeichnisse erstellen falls nicht vorhanden
const uploadsDir = path.join(__dirname, '../uploads');
const profilesDir = path.join(uploadsDir, 'profiles');
const rewardsDir = path.join(uploadsDir, 'rewards');

[uploadsDir, profilesDir, rewardsDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Verzeichnis erstellt: ${dir}`);
    }
});

// Statische Dateien bereitstellen
app.use('/uploads', express.static(uploadsDir));

// ==========================================
// API-ROUTEN
// ==========================================

// Root-Endpunkt für direkte Backend-Zugriffe
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'StarReward Backend API Server',
        version: '1.0.0',
        api: '/api',
        health: '/api/health',
        documentation: 'Bitte verwenden Sie /api als Basis-URL für alle API-Aufrufe.'
    });
});

app.use('/api', apiRoutes);

// ==========================================
// FEHLERBEHANDLUNG
// ==========================================

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Endpunkt nicht gefunden.',
        path: req.path
    });
});

// Globaler Fehlerhandler
app.use((err, req, res, next) => {
    console.error('❌ Server-Fehler:', err);

    // Multer-Fehler (Datei-Upload)
    if (err.name === 'MulterError') {
        return res.status(400).json({
            success: false,
            message: err.code === 'LIMIT_FILE_SIZE' 
                ? 'Datei zu groß. Maximal 5MB erlaubt.'
                : 'Fehler beim Datei-Upload.'
        });
    }

    // Validierungsfehler
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validierungsfehler.',
            errors: err.errors
        });
    }

    // Standard-Fehler
    res.status(err.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === 'development' 
            ? err.message 
            : 'Ein interner Fehler ist aufgetreten.',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ==========================================
// SERVER STARTEN
// ==========================================

async function startServer() {
    try {
        // Datenbank-Verbindung testen
        getDatabase();
        console.log('✅ Datenbankverbindung hergestellt');

        // Server starten
        app.listen(PORT, () => {
            console.log('\n🌟 ================================');
            console.log('   STARREWARD BACKEND SERVER');
            console.log('================================\n');
            console.log(`✅ Server läuft auf Port ${PORT}`);
            console.log(`📍 API: http://localhost:${PORT}/api`);
            console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
            console.log(`🔒 Umgebung: ${process.env.NODE_ENV || 'development'}`);
            console.log('\n================================\n');
        });

    } catch (error) {
        console.error('❌ Server konnte nicht gestartet werden:', error);
        process.exit(1);
    }
}

// Graceful Shutdown
process.on('SIGTERM', async () => {
    console.log('\n👋 Server wird heruntergefahren...');
    const { closeDatabase } = require('./models/database');
    await closeDatabase();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('\n👋 Server wird heruntergefahren...');
    const { closeDatabase } = require('./models/database');
    await closeDatabase();
    process.exit(0);
});

// Server starten
startServer();

module.exports = app;
