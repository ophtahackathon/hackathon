/**
 * Admin-Controller
 * 
 * Verwaltungsfunktionen für Dr. Med. Jan Jerrentrup
 * Enthält Übersichten, Statistiken und Verwaltungsfunktionen.
 * 
 * @module controllers/adminController
 */

const { dbGet, dbRun, dbAll } = require('../models/database');

/**
 * Dashboard-Übersicht für Admin
 * GET /api/admin/dashboard
 */
async function getDashboard(req, res) {
    try {
        // Gesamtstatistiken
        const totalUsers = await dbGet('SELECT COUNT(*) as count FROM users WHERE role = "user"');
        const totalStarsGiven = await dbGet('SELECT COALESCE(SUM(stars), 0) as total FROM star_transactions');
        const totalRedemptions = await dbGet('SELECT COUNT(*) as count FROM redeemed_rewards');
        const pendingRedemptions = await dbGet('SELECT COUNT(*) as count FROM redeemed_rewards WHERE status = "pending"');

        // Statistiken dieses Monats
        const thisMonthStars = await dbGet(`
            SELECT COALESCE(SUM(stars), 0) as total FROM star_transactions 
            WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
        `);
        const thisMonthNewUsers = await dbGet(`
            SELECT COUNT(*) as count FROM users 
            WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
        `);

        // Top 5 Empfänger (diesen Monat)
        const topReceivers = await dbAll(`
            SELECT u.id, u.first_name, u.last_name, u.practice_name,
                   COALESCE(SUM(st.stars), 0) as stars_this_month
            FROM users u
            LEFT JOIN star_transactions st ON u.id = st.to_user_id 
                AND strftime('%Y-%m', st.created_at) = strftime('%Y-%m', 'now')
            GROUP BY u.id
            ORDER BY stars_this_month DESC
            LIMIT 5
        `);

        // Top 5 Geber (diesen Monat)
        const topGivers = await dbAll(`
            SELECT u.id, u.first_name, u.last_name, u.practice_name,
                   COALESCE(SUM(st.stars), 0) as stars_given
            FROM users u
            LEFT JOIN star_transactions st ON u.id = st.from_user_id 
                AND strftime('%Y-%m', st.created_at) = strftime('%Y-%m', 'now')
            GROUP BY u.id
            ORDER BY stars_given DESC
            LIMIT 5
        `);

        // Ungelesenes Feedback
        const unreadFeedback = await dbGet('SELECT COUNT(*) as count FROM anonymous_feedback WHERE is_read = 0');

        res.json({
            success: true,
            data: {
                overview: {
                    totalUsers: totalUsers.count,
                    totalStarsGiven: totalStarsGiven.total,
                    totalRedemptions: totalRedemptions.count,
                    pendingRedemptions: pendingRedemptions.count,
                    unreadFeedback: unreadFeedback.count
                },
                thisMonth: {
                    starsGiven: thisMonthStars.total,
                    newUsers: thisMonthNewUsers.count
                },
                topReceivers: topReceivers.map(u => ({
                    id: u.id,
                    name: `${u.first_name} ${u.last_name}`,
                    practiceName: u.practice_name,
                    starsThisMonth: u.stars_this_month
                })),
                topGivers: topGivers.map(u => ({
                    id: u.id,
                    name: `${u.first_name} ${u.last_name}`,
                    practiceName: u.practice_name,
                    starsGiven: u.stars_given
                }))
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Dashboards:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Statistiken pro Praxis
 * GET /api/admin/practices/stats
 */
async function getPracticeStats(req, res) {
    try {
        const practiceStats = await dbAll(`
            SELECT 
                u.practice_name,
                u.practice_location,
                COUNT(DISTINCT u.id) as user_count,
                COALESCE(SUM(u.stars_received), 0) as total_stars_received,
                COALESCE((
                    SELECT SUM(st.stars) FROM star_transactions st 
                    JOIN users sender ON st.from_user_id = sender.id 
                    WHERE sender.practice_name = u.practice_name
                ), 0) as total_stars_given
            FROM users u
            WHERE u.role = 'user'
            GROUP BY u.practice_name, u.practice_location
            ORDER BY total_stars_received DESC
        `);

        res.json({
            success: true,
            data: practiceStats.map(p => ({
                practiceName: p.practice_name,
                practiceLocation: p.practice_location,
                userCount: p.user_count,
                totalStarsReceived: p.total_stars_received,
                totalStarsGiven: p.total_stars_given,
                averageStarsPerUser: p.user_count > 0 ? Math.round(p.total_stars_received / p.user_count) : 0
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Praxis-Statistiken:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Alle Benutzer mit Details abrufen
 * GET /api/admin/users
 */
async function getAllUsers(req, res) {
    try {
        const { practice, sortBy = 'stars_received', order = 'DESC', limit = 50, offset = 0 } = req.query;

        let sql = `
            SELECT u.id, u.email, u.first_name, u.last_name, u.practice_name, u.practice_location,
                   u.role, u.stars_received, u.stars_available, u.stars_given_this_month,
                   u.created_at,
                   (SELECT COALESCE(SUM(st.stars), 0) FROM star_transactions st WHERE st.from_user_id = u.id) as total_stars_given
            FROM users u
        `;
        const params = [];

        if (practice) {
            sql += ` WHERE u.practice_name = ?`;
            params.push(practice);
        }

        // Sortierung validieren
        const allowedSortFields = ['stars_received', 'first_name', 'last_name', 'created_at', 'total_stars_given'];
        const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'stars_received';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        sql += ` ORDER BY ${sortField} ${sortOrder} LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), parseInt(offset));

        const users = await dbAll(sql, params);

        const total = await dbGet(
            practice 
                ? 'SELECT COUNT(*) as count FROM users WHERE practice_name = ?' 
                : 'SELECT COUNT(*) as count FROM users',
            practice ? [practice] : []
        );

        res.json({
            success: true,
            data: {
                users: users.map(u => ({
                    id: u.id,
                    email: u.email,
                    firstName: u.first_name,
                    lastName: u.last_name,
                    practiceName: u.practice_name,
                    practiceLocation: u.practice_location,
                    role: u.role,
                    starsReceived: u.stars_received,
                    starsAvailable: u.stars_available,
                    starsGivenThisMonth: u.stars_given_this_month,
                    totalStarsGiven: u.total_stars_given,
                    createdAt: u.created_at
                })),
                pagination: {
                    total: total.count,
                    limit: parseInt(limit),
                    offset: parseInt(offset)
                }
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Benutzer:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Detaillierte Rangliste
 * GET /api/admin/leaderboard
 */
async function getDetailedLeaderboard(req, res) {
    try {
        const { practice, type = 'received', period = 'all' } = req.query;

        let dateFilter = '';
        if (period === 'month') {
            dateFilter = `AND strftime('%Y-%m', st.created_at) = strftime('%Y-%m', 'now')`;
        } else if (period === 'year') {
            dateFilter = `AND strftime('%Y', st.created_at) = strftime('%Y', 'now')`;
        }

        let sql;
        if (type === 'received') {
            sql = `
                SELECT u.id, u.first_name, u.last_name, u.practice_name, u.profile_image,
                       COALESCE(SUM(st.stars), 0) as total_stars,
                       COUNT(st.id) as transaction_count
                FROM users u
                LEFT JOIN star_transactions st ON u.id = st.to_user_id ${dateFilter}
                ${practice ? 'WHERE u.practice_name = ?' : ''}
                GROUP BY u.id
                ORDER BY total_stars DESC
                LIMIT 50
            `;
        } else {
            sql = `
                SELECT u.id, u.first_name, u.last_name, u.practice_name, u.profile_image,
                       COALESCE(SUM(st.stars), 0) as total_stars,
                       COUNT(st.id) as transaction_count
                FROM users u
                LEFT JOIN star_transactions st ON u.id = st.from_user_id ${dateFilter}
                ${practice ? 'WHERE u.practice_name = ?' : ''}
                GROUP BY u.id
                ORDER BY total_stars DESC
                LIMIT 50
            `;
        }

        const params = practice ? [practice] : [];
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
                totalStars: u.total_stars,
                transactionCount: u.transaction_count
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

/**
 * Benutzerrolle ändern
 * PUT /api/admin/users/:id/role
 */
async function updateUserRole(req, res) {
    try {
        const userId = req.params.id;
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Ungültige Rolle.'
            });
        }

        // Verhindern, dass sich Admin selbst degradiert
        if (userId === req.user.id && role !== 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Sie können Ihre eigene Rolle nicht ändern.'
            });
        }

        await dbRun('UPDATE users SET role = ? WHERE id = ?', [role, userId]);

        res.json({
            success: true,
            message: `Rolle erfolgreich auf "${role}" geändert.`
        });

    } catch (error) {
        console.error('Fehler beim Ändern der Rolle:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Sterne manuell anpassen (Admin-Korrektur)
 * PUT /api/admin/users/:id/stars
 */
async function adjustUserStars(req, res) {
    try {
        const userId = req.params.id;
        const { starsReceived, starsAvailable, reason } = req.body;

        const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden.'
            });
        }

        const updates = [];
        const params = [];

        if (starsReceived !== undefined) {
            updates.push('stars_received = ?');
            params.push(starsReceived);
        }

        if (starsAvailable !== undefined) {
            updates.push('stars_available = ?');
            params.push(starsAvailable);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Keine Änderungen angegeben.'
            });
        }

        params.push(userId);
        await dbRun(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

        // Log für Audit (könnte in separate Tabelle gespeichert werden)
        console.log(`[ADMIN] Sterne-Anpassung für User ${userId} durch Admin ${req.user.id}: ${reason || 'Kein Grund angegeben'}`);

        res.json({
            success: true,
            message: 'Sterne erfolgreich angepasst.'
        });

    } catch (error) {
        console.error('Fehler beim Anpassen der Sterne:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Aktivitätsprotokoll abrufen
 * GET /api/admin/activity
 */
async function getActivityLog(req, res) {
    try {
        const { limit = 50, offset = 0 } = req.query;

        // Letzte Sterne-Transaktionen
        const transactions = await dbAll(`
            SELECT st.id, st.stars, st.message, st.created_at,
                   sender.first_name as sender_first, sender.last_name as sender_last,
                   recipient.first_name as recipient_first, recipient.last_name as recipient_last
            FROM star_transactions st
            JOIN users sender ON st.from_user_id = sender.id
            JOIN users recipient ON st.to_user_id = recipient.id
            ORDER BY st.created_at DESC
            LIMIT ? OFFSET ?
        `, [parseInt(limit), parseInt(offset)]);

        res.json({
            success: true,
            data: transactions.map(t => ({
                id: t.id,
                type: 'star_transaction',
                stars: t.stars,
                message: t.message,
                createdAt: t.created_at,
                sender: `${t.sender_first} ${t.sender_last}`,
                recipient: `${t.recipient_first} ${t.recipient_last}`
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Aktivitätsprotokolls:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Neue Praxis hinzufügen
 * POST /api/admin/practices
 */
async function createPractice(req, res) {
    try {
        const { name, location } = req.body;

        if (!name || !location) {
            return res.status(400).json({
                success: false,
                message: 'Name und Standort sind erforderlich.'
            });
        }

        const { v4: uuidv4 } = require('uuid');
        const practiceId = uuidv4();

        await dbRun(
            'INSERT INTO practices (id, name, location) VALUES (?, ?, ?)',
            [practiceId, name, location]
        );

        res.status(201).json({
            success: true,
            message: 'Praxis erfolgreich erstellt.',
            data: { id: practiceId, name, location }
        });

    } catch (error) {
        if (error.message.includes('UNIQUE constraint')) {
            return res.status(409).json({
                success: false,
                message: 'Eine Praxis mit diesem Namen existiert bereits.'
            });
        }
        console.error('Fehler beim Erstellen der Praxis:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

module.exports = {
    getDashboard,
    getPracticeStats,
    getAllUsers,
    getDetailedLeaderboard,
    updateUserRole,
    adjustUserStars,
    getActivityLog,
    createPractice
};
