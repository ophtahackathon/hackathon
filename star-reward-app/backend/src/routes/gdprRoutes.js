/**
 * GDPR/DSGVO Routen
 * Implementiert Betroffenenrechte nach Art. 15-22 DSGVO
 * @module routes/gdprRoutes
 */
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { recordConsent, getConsents, exportData, deleteAccount, getPrivacyInfo } = require('../controllers/gdprController');

// Öffentlich: Datenschutzinformationen (Art. 13 DSGVO)
router.get('/privacy-info', getPrivacyInfo);

// Geschützt: Einwilligungsverwaltung (Art. 7 DSGVO)
router.get('/consent', authenticate, getConsents);
router.post('/consent', authenticate, recordConsent);

// Geschützt: Datenexport (Art. 15/20 DSGVO)
router.get('/export', authenticate, exportData);

// Geschützt: Kontolöschung (Art. 17 DSGVO)
router.delete('/account', authenticate, deleteAccount);

module.exports = router;
