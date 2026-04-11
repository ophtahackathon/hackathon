/**
 * Settings Routes
 * Zugriff für admin und dpo Rollen
 */
const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { authenticateToken } = require('../middleware/auth');

// Middleware: nur admin oder dpo dürfen Einstellungen verwalten
const requireAdminOrDpo = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'dpo') {
    return res.status(403).json({ success: false, message: 'Zugriff verweigert. Admin- oder Datenschutzbeauftragten-Berechtigung erforderlich.' });
  }
  next();
};

// Öffentlicher Endpunkt für Datenschutzerklärung (keine Auth nötig)
router.get('/public/privacy', settingsController.getPublicPrivacy);

router.use(authenticateToken, requireAdminOrDpo);

router.get('/', settingsController.getAll);
router.get('/category/:category', settingsController.getByCategory);
router.put('/', settingsController.update);
router.get('/compliance', settingsController.getCompliance);
router.put('/compliance/:id', settingsController.updateCompliance);

module.exports = router;
