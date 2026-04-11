/**
 * Benutzer-Controller
 * 
 * Verwaltet Benutzerprofile und Benutzersuche.
 * 
 * @module controllers/usersController
 */

const { dbGet, dbRun, dbAll } = require('../models/database');
const path = require('path');
const fs = require('fs');

/**
 * Benutzerprofil aktualisieren
 * PUT /api/users/profile
 */
async function updateProfile(req, res) {
    try {
        const userId = req.user.id;
        const { firstName, lastName, bio, practiceName, practiceLocation } = req.body;

        await dbRun(
            `UPDATE users SET 
                first_name = COALESCE(?, first_name),
                last_name = COALESCE(?, last_name),
                bio = COALESCE(?, bio),
                practice_name = COALESCE(?, practice_name),
                practice_location = COALESCE(?, practice_location),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [firstName, lastName, bio, practiceName, practiceLocation, userId]
        );

        // Aktualisiertes Profil abrufen
        const user = await dbGet(
            `SELECT id, email, first_name, last_name, practice_name, practice_location, 
                    bio, profile_image, role, stars_received, stars_available
             FROM users WHERE id = ?`,
            [userId]
        );

        res.json({
            success: true,
            message: 'Profil erfolgreich aktualisiert.',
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
                starsAvailable: user.stars_available
            }
        });

    } catch (error) {
        console.error('Fehler beim Aktualisieren des Profils:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Profilbild hochladen
 * POST /api/users/profile/image
 */
async function uploadProfileImage(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Kein Bild hochgeladen.'
            });
        }

        const userId = req.user.id;
        const imagePath = `/uploads/profiles/${req.file.filename}`;

        // Altes Bild löschen falls vorhanden
        const user = await dbGet('SELECT profile_image FROM users WHERE id = ?', [userId]);
        if (user.profile_image) {
            const oldImagePath = path.join(__dirname, '../../', user.profile_image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
        }

        // Neues Bild speichern
        await dbRun(
            'UPDATE users SET profile_image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [imagePath, userId]
        );

        res.json({
            success: true,
            message: 'Profilbild erfolgreich hochgeladen.',
            data: { profileImage: imagePath }
        });

    } catch (error) {
        console.error('Fehler beim Hochladen des Profilbilds:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Öffentliches Profil eines Benutzers abrufen
 * GET /api/users/:id
 */
async function getUserProfile(req, res) {
    try {
        const userId = req.params.id;

        const user = await dbGet(
            `SELECT id, first_name, last_name, practice_name, practice_location, 
                    bio, profile_image, stars_received, created_at
             FROM users WHERE id = ?`,
            [userId]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden.'
            });
        }

        // Letzte erhaltene Lobe abrufen (öffentlich sichtbar)
        const recentPraise = await dbAll(
            `SELECT st.stars, st.message, st.created_at,
                    u.first_name, u.last_name, u.profile_image
             FROM star_transactions st
             JOIN users u ON st.from_user_id = u.id
             WHERE st.to_user_id = ?
             ORDER BY st.created_at DESC
             LIMIT 5`,
            [userId]
        );

        res.json({
            success: true,
            data: {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                practiceName: user.practice_name,
                practiceLocation: user.practice_location,
                bio: user.bio,
                profileImage: user.profile_image,
                starsReceived: user.stars_received,
                memberSince: user.created_at,
                recentPraise: recentPraise.map(p => ({
                    stars: p.stars,
                    message: p.message,
                    createdAt: p.created_at,
                    from: {
                        firstName: p.first_name,
                        lastName: p.last_name,
                        profileImage: p.profile_image
                    }
                }))
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Profils:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Alle Benutzer durchsuchen (für Stern-Vergabe)
 * GET /api/users/search
 */
async function searchUsers(req, res) {
    try {
        const { query, practice, limit = 20, offset = 0 } = req.query;
        const currentUserId = req.user.id;

        let sql = `
            SELECT id, first_name, last_name, practice_name, practice_location, profile_image
            FROM users 
            WHERE id != ?
        `;
        const params = [currentUserId];

        // Suchbegriff
        if (query) {
            sql += ` AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)`;
            const searchTerm = `%${query}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // Nach Praxis filtern
        if (practice) {
            sql += ` AND practice_name = ?`;
            params.push(practice);
        }

        sql += ` ORDER BY first_name, last_name LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const users = await dbAll(sql, params);

        res.json({
            success: true,
            data: users.map(u => ({
                id: u.id,
                firstName: u.first_name,
                lastName: u.last_name,
                practiceName: u.practice_name,
                practiceLocation: u.practice_location,
                profileImage: u.profile_image
            }))
        });

    } catch (error) {
        console.error('Fehler bei der Benutzersuche:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Liste aller Praxen abrufen
 * GET /api/users/practices
 */
async function getPractices(req, res) {
    try {
        const practices = await dbAll(
            'SELECT id, name, location FROM practices ORDER BY name'
        );

        // Alternativ: Praxen aus Benutzern extrahieren
        const userPractices = await dbAll(
            'SELECT DISTINCT practice_name, practice_location FROM users ORDER BY practice_name'
        );

        res.json({
            success: true,
            data: {
                registered: practices.map(p => ({
                    id: p.id,
                    name: p.name,
                    location: p.location
                })),
                fromUsers: userPractices.map(p => ({
                    name: p.practice_name,
                    location: p.practice_location
                }))
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Praxen:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Rangliste der Top-Benutzer
 * GET /api/users/leaderboard
 */
async function getLeaderboard(req, res) {
    try {
        const { type = 'received', practice, limit = 10 } = req.query;

        let sql;
        if (type === 'given') {
            sql = `
                SELECT u.id, u.first_name, u.last_name, u.practice_name, u.profile_image,
                       COALESCE(SUM(st.stars), 0) as total_stars
                FROM users u
                LEFT JOIN star_transactions st ON u.id = st.from_user_id
            `;
        } else {
            sql = `
                SELECT u.id, u.first_name, u.last_name, u.practice_name, u.profile_image,
                       u.stars_received as total_stars
                FROM users u
            `;
        }

        const params = [];
        if (practice) {
            sql += ` WHERE u.practice_name = ?`;
            params.push(practice);
        }

        if (type === 'given') {
            sql += ` GROUP BY u.id`;
        }

        sql += ` ORDER BY total_stars DESC LIMIT ?`;
        params.push(parseInt(limit));

        const leaderboard = await dbAll(sql, params);

        res.json({
            success: true,
            data: leaderboard.map((u, index) => ({
                rank: index + 1,
                id: u.id,
                firstName: u.first_name,
                lastName: u.last_name,
                practiceName: u.practice_name,
                profileImage: u.profile_image,
                totalStars: u.total_stars
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Rangliste:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

module.exports = {
    updateProfile,
    uploadProfileImage,
    getUserProfile,
    searchUsers,
    getPractices,
    getLeaderboard
};
