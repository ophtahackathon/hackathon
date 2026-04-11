/**
 * Benutzer-Routen
 * @module routes/usersRoutes
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const usersController = require('../controllers/usersController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { updateProfileValidation, uuidParamValidation } = require('../middleware/validation');

// Multer-Konfiguration für Profilbilder
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads/profiles'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Nur Bildformate (JPEG, PNG, GIF, WebP) erlaubt.'));
        }
    }
});

// Öffentliche Routen
router.get('/practices', usersController.getPractices);
router.get('/leaderboard', optionalAuth, usersController.getLeaderboard);

// Authentifizierte Routen
router.get('/search', authenticateToken, usersController.searchUsers);
router.put('/profile', authenticateToken, updateProfileValidation, usersController.updateProfile);
router.post('/profile/image', authenticateToken, upload.single('image'), usersController.uploadProfileImage);

// Öffentliches Profil (mit optionaler Auth)
router.get('/:id', optionalAuth, uuidParamValidation, usersController.getUserProfile);

module.exports = router;
