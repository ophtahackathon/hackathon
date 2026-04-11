/**
 * Admin-Routen
 * @module routes/adminRoutes
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Alle Admin-Routen erfordern Authentifizierung und Admin-Rechte
router.use(authenticateToken);
router.use(requireAdmin);

// GET /api/admin/dashboard - Dashboard-Übersicht
router.get('/dashboard', adminController.getDashboard);

// GET /api/admin/practices/stats - Praxis-Statistiken
router.get('/practices/stats', adminController.getPracticeStats);

// POST /api/admin/practices - Neue Praxis erstellen
router.post('/practices', adminController.createPractice);

// GET /api/admin/users - Alle Benutzer abrufen
router.get('/users', adminController.getAllUsers);

// PUT /api/admin/users/:id/role - Benutzerrolle ändern
router.put('/users/:id/role', adminController.updateUserRole);

// PUT /api/admin/users/:id/stars - Sterne manuell anpassen
router.put('/users/:id/stars', adminController.adjustUserStars);

// GET /api/admin/leaderboard - Detaillierte Rangliste
router.get('/leaderboard', adminController.getDetailedLeaderboard);

// GET /api/admin/activity - Aktivitätsprotokoll
router.get('/activity', adminController.getActivityLog);

module.exports = router;
