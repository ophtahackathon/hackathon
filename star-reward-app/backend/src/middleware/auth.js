/**
 * Authentifizierungs-Middleware
 * 
 * Stellt JWT-basierte Authentifizierung und Autorisierung bereit.
 * 
 * @module middleware/auth
 */

const jwt = require('jsonwebtoken');
const { dbGet } = require('../models/database');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';

/**
 * Generiert einen JWT-Token für einen Benutzer
 * @param {Object} user - Benutzerobjekt
 * @returns {string} JWT-Token
 */
function generateToken(user) {
    return jwt.sign(
        { 
            userId: user.id, 
            email: user.email,
            role: user.role 
        },
        JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
}

/**
 * Generiert einen Refresh-Token
 * @param {Object} user - Benutzerobjekt
 * @returns {string} Refresh-Token
 */
function generateRefreshToken(user) {
    return jwt.sign(
        { userId: user.id, type: 'refresh' },
        JWT_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );
}

/**
 * Middleware: Überprüft ob der Benutzer authentifiziert ist
 * @param {Object} req - Express Request
 * @param {Object} res - Express Response
 * @param {Function} next - Next Middleware
 */
async function authenticateToken(req, res, next) {
    try {
        // Token aus Header extrahieren
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // "Bearer TOKEN"

        if (!token) {
            return res.status(401).json({ 
                success: false,
                message: 'Authentifizierung erforderlich. Bitte melden Sie sich an.' 
            });
        }

        // Token verifizieren
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Benutzer aus Datenbank laden
        const user = await dbGet(
            'SELECT id, email, first_name, last_name, role, stars_received, stars_available FROM users WHERE id = ?',
            [decoded.userId]
        );

        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: 'Benutzer nicht gefunden. Bitte erneut anmelden.' 
            });
        }

        // Benutzer an Request anhängen
        req.user = user;
        next();

    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                success: false,
                message: 'Sitzung abgelaufen. Bitte erneut anmelden.',
                code: 'TOKEN_EXPIRED'
            });
        }
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(403).json({ 
                success: false,
                message: 'Ungültiger Token.' 
            });
        }

        console.error('Auth Middleware Error:', error);
        return res.status(500).json({ 
            success: false,
            message: 'Authentifizierungsfehler.' 
        });
    }
}

/**
 * Middleware: Überprüft ob der Benutzer Admin-Rechte hat
 * @param {Object} req - Express Request
 * @param {Object} res - Express Response
 * @param {Function} next - Next Middleware
 */
function requireAdmin(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ 
            success: false,
            message: 'Authentifizierung erforderlich.' 
        });
    }

    if (req.user.role !== 'admin') {
        return res.status(403).json({ 
            success: false,
            message: 'Zugriff verweigert. Admin-Rechte erforderlich.' 
        });
    }

    next();
}

/**
 * Optionale Authentifizierung - fügt Benutzer hinzu falls vorhanden
 * @param {Object} req - Express Request
 * @param {Object} res - Express Response
 * @param {Function} next - Next Middleware
 */
async function optionalAuth(req, res, next) {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            const decoded = jwt.verify(token, JWT_SECRET);
            const user = await dbGet(
                'SELECT id, email, first_name, last_name, role FROM users WHERE id = ?',
                [decoded.userId]
            );
            req.user = user || null;
        } else {
            req.user = null;
        }
        next();
    } catch (error) {
        req.user = null;
        next();
    }
}

module.exports = {
    generateToken,
    generateRefreshToken,
    authenticateToken,
    authenticate: authenticateToken,
    requireAdmin,
    optionalAuth
};
