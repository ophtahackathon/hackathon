/**
 * Authentifizierungs-Routen
 * @module routes/authRoutes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { registerValidation, loginValidation, changePasswordValidation } = require('../middleware/validation');

// POST /api/auth/register - Neuen Benutzer registrieren
router.post('/register', registerValidation, authController.register);

// POST /api/auth/login - Benutzer einloggen
router.post('/login', loginValidation, authController.login);

// GET /api/auth/me - Aktuellen Benutzer abrufen
router.get('/me', authenticateToken, authController.getCurrentUser);

// POST /api/auth/change-password - Passwort ändern
router.post('/change-password', authenticateToken, changePasswordValidation, authController.changePassword);

module.exports = router;
