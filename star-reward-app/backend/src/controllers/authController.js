/**
 * Authentifizierungs-Controller
 * 
 * Verwaltet Login, Registrierung und Passwort-Funktionen.
 * 
 * @module controllers/authController
 */

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('../models/database');
const { generateToken, generateRefreshToken } = require('../middleware/auth');
const { createAuditLog, createSecurityEvent } = require('../middleware/auditLog');

/**
 * Benutzerregistrierung
 * POST /api/auth/register
 */
async function register(req, res) {
    try {
        const { email, password, firstName, lastName, practiceName, practiceLocation, bio, privacyConsent, dataProcessingConsent } = req.body;

        // DSGVO Art. 7: Einwilligung prüfen
        if (!privacyConsent || !dataProcessingConsent) {
            return res.status(400).json({
                success: false,
                message: 'Sie müssen der Datenschutzerklärung und der Datenverarbeitung zustimmen.'
            });
        }

        // Prüfen ob E-Mail bereits existiert
        const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Diese E-Mail-Adresse ist bereits registriert.'
            });
        }

        // Passwort hashen
        const passwordHash = await bcrypt.hash(password, 12);

        // Benutzer erstellen
        const userId = uuidv4();
        await dbRun(
            `INSERT INTO users (id, email, password_hash, first_name, last_name, practice_name, practice_location, bio, stars_available, role)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, email.toLowerCase(), passwordHash, firstName, lastName, practiceName, practiceLocation, bio || '', 10, 'user']
        );

        // Benutzer abrufen (ohne Passwort)
        const user = await dbGet(
            `SELECT id, email, first_name, last_name, practice_name, practice_location, bio, role, 
                    stars_received, stars_available, created_at
             FROM users WHERE id = ?`,
            [userId]
        );

        // Token generieren
        const token = generateToken(user);
        const refreshToken = generateRefreshToken(user);

        res.status(201).json({
            success: true,
            message: 'Registrierung erfolgreich! Willkommen bei StarReward.',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    practiceName: user.practice_name,
                    practiceLocation: user.practice_location,
                    bio: user.bio,
                    role: user.role,
                    starsReceived: user.stars_received,
                    starsAvailable: user.stars_available
                },
                token,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Registrierungsfehler:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.'
        });
    }
}

/**
 * Benutzer-Login
 * POST /api/auth/login
 */
async function login(req, res) {
    try {
        const { email, password } = req.body;

        // Benutzer suchen
        const user = await dbGet(
            `SELECT id, email, password_hash, first_name, last_name, practice_name, practice_location, 
                    bio, profile_image, role, stars_received, stars_available, stars_given_this_month,
                    last_star_reset, created_at
             FROM users WHERE email = ?`,
            [email.toLowerCase()]
        );

        if (!user) {
            await createSecurityEvent('LOGIN_FAILED', 'warning', `Unbekannte E-Mail: ${email}`, req.ip, req.get('User-Agent'));
            return res.status(401).json({
                success: false,
                message: 'Ungültige E-Mail-Adresse oder Passwort.'
            });
        }

        // Account-Lockout prüfen: Max 5 fehlgeschlagene Versuche in 15 Min
        const recentFailures = await dbAll(
            `SELECT COUNT(*) as count FROM security_events 
             WHERE event_type = 'LOGIN_FAILED' AND ip_address = ? 
             AND created_at > datetime('now', '-15 minutes')`,
            [req.ip]
        );
        if (recentFailures[0]?.count >= 5) {
            await createSecurityEvent('ACCOUNT_LOCKOUT', 'critical', `IP gesperrt nach 5 Fehlversuchen`, req.ip, req.get('User-Agent'));
            return res.status(429).json({
                success: false,
                message: 'Zu viele fehlgeschlagene Anmeldeversuche. Bitte warten Sie 15 Minuten.'
            });
        }

        // Passwort überprüfen
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            await createSecurityEvent('LOGIN_FAILED', 'warning', `Falsches Passwort für: ${email}`, req.ip, req.get('User-Agent'));
            return res.status(401).json({
                success: false,
                message: 'Ungültige E-Mail-Adresse oder Passwort.'
            });
        }

        // Erfolgreichen Login loggen
        await createAuditLog(user.id, 'LOGIN_SUCCESS', 'auth', null, null, req.ip);

        // Monatliches Sterne-Reset prüfen
        await checkAndResetMonthlyStars(user);

        // Aktualisierte Benutzerdaten holen
        const updatedUser = await dbGet(
            `SELECT id, email, first_name, last_name, practice_name, practice_location, 
                    bio, profile_image, role, stars_received, stars_available, stars_given_this_month
             FROM users WHERE id = ?`,
            [user.id]
        );

        // Token generieren
        const token = generateToken(updatedUser);
        const refreshToken = generateRefreshToken(updatedUser);

        res.json({
            success: true,
            message: 'Login erfolgreich!',
            data: {
                user: {
                    id: updatedUser.id,
                    email: updatedUser.email,
                    firstName: updatedUser.first_name,
                    lastName: updatedUser.last_name,
                    practiceName: updatedUser.practice_name,
                    practiceLocation: updatedUser.practice_location,
                    bio: updatedUser.bio,
                    profileImage: updatedUser.profile_image,
                    role: updatedUser.role,
                    starsReceived: updatedUser.stars_received,
                    starsAvailable: updatedUser.stars_available,
                    starsGivenThisMonth: updatedUser.stars_given_this_month
                },
                token,
                refreshToken
            }
        });

    } catch (error) {
        console.error('Login-Fehler:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.'
        });
    }
}

/**
 * Passwort ändern
 * POST /api/auth/change-password
 */
async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.user.id;

        // Aktuelles Passwort überprüfen
        const user = await dbGet('SELECT password_hash FROM users WHERE id = ?', [userId]);
        const isValid = await bcrypt.compare(currentPassword, user.password_hash);

        if (!isValid) {
            return res.status(400).json({
                success: false,
                message: 'Das aktuelle Passwort ist nicht korrekt.'
            });
        }

        // Neues Passwort hashen und speichern
        const newPasswordHash = await bcrypt.hash(newPassword, 12);
        await dbRun(
            'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [newPasswordHash, userId]
        );

        res.json({
            success: true,
            message: 'Passwort erfolgreich geändert.'
        });

    } catch (error) {
        console.error('Passwort-Änderungsfehler:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Aktuellen Benutzer abrufen
 * GET /api/auth/me
 */
async function getCurrentUser(req, res) {
    try {
        const user = await dbGet(
            `SELECT id, email, first_name, last_name, practice_name, practice_location, 
                    bio, profile_image, role, stars_received, stars_available, stars_given_this_month,
                    created_at
             FROM users WHERE id = ?`,
            [req.user.id]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden.'
            });
        }

        res.json({
            success: true,
            data: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                practiceName: user.practice_name,
                practiceLocation: user.practice_location,
                bio: user.bio,
                profileImage: user.profile_image,
                role: user.role,
                starsReceived: user.stars_received,
                starsAvailable: user.stars_available,
                starsGivenThisMonth: user.stars_given_this_month,
                createdAt: user.created_at
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Benutzers:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Hilfsfunktion: Prüft und setzt monatliche Sterne zurück
 * @param {Object} user - Benutzerobjekt mit last_star_reset
 */
async function checkAndResetMonthlyStars(user) {
    const lastReset = new Date(user.last_star_reset);
    const now = new Date();
    
    // Prüfen ob ein neuer Monat begonnen hat
    if (lastReset.getMonth() !== now.getMonth() || lastReset.getFullYear() !== now.getFullYear()) {
        await dbRun(
            `UPDATE users SET 
                stars_available = 10,
                stars_given_this_month = 0,
                last_star_reset = date('now')
             WHERE id = ?`,
            [user.id]
        );
    }
}

module.exports = {
    register,
    login,
    changePassword,
    getCurrentUser
};
