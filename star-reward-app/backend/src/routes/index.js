/**
 * API-Routen Hauptdatei
 * 
 * Bündelt alle Routen-Module und exportiert den Hauptrouter.
 * 
 * @module routes/index
 */

const express = require('express');
const router = express.Router();

// Routen-Module importieren
const authRoutes = require('./authRoutes');
const starsRoutes = require('./starsRoutes');
const rewardsRoutes = require('./rewardsRoutes');
const usersRoutes = require('./usersRoutes');
const adminRoutes = require('./adminRoutes');
const feedbackRoutes = require('./feedbackRoutes');
const timetecRoutes = require('./timetecRoutes');
const gdprRoutes = require('./gdprRoutes');
const settingsRoutes = require('./settingsRoutes');

// Routen registrieren
router.use('/auth', authRoutes);
router.use('/stars', starsRoutes);
router.use('/rewards', rewardsRoutes);
router.use('/users', usersRoutes);
router.use('/admin', adminRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/timetec', timetecRoutes);
router.use('/gdpr', gdprRoutes);
router.use('/settings', settingsRoutes);

// Health-Check Endpunkt
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'StarReward API läuft!',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// API-Info Endpunkt
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Willkommen bei der StarReward API!',
        version: '1.0.0',
        documentation: '/api/docs',
        endpoints: {
            auth: '/api/auth - Authentifizierung (Login, Registrierung)',
            stars: '/api/stars - Sterne vergeben und empfangen',
            rewards: '/api/rewards - Belohnungskatalog und Einlösung',
            users: '/api/users - Benutzerprofile und Suche',
            admin: '/api/admin - Admin-Funktionen (nur Admin)',
            feedback: '/api/feedback - Anonymes Feedback'
        }
    });
});

module.exports = router;
