/**
 * Sterne-Routen
 * @module routes/starsRoutes
 */

const express = require('express');
const router = express.Router();
const starsController = require('../controllers/starsController');
const { authenticateToken } = require('../middleware/auth');
const { giveStarsValidation } = require('../middleware/validation');

// Alle Routen erfordern Authentifizierung
router.use(authenticateToken);

// POST /api/stars/give - Sterne an Kollegen vergeben
router.post('/give', giveStarsValidation, starsController.giveStars);

// GET /api/stars/received - Erhaltene Sterne abrufen
router.get('/received', starsController.getReceivedStars);

// GET /api/stars/given - Vergebene Sterne abrufen
router.get('/given', starsController.getGivenStars);

// GET /api/stars/feed - Öffentlicher Lob-Feed
router.get('/feed', starsController.getStarsFeed);

// GET /api/stars/stats - Eigene Statistiken
router.get('/stats', starsController.getStarsStats);

module.exports = router;
