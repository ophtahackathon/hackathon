/**
 * Sterne-Controller
 * 
 * Verwaltet das Vergeben und Abrufen von Sternen (Lob).
 * 
 * @module controllers/starsController
 */

const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('../models/database');

/**
 * Sterne an einen Kollegen vergeben
 * POST /api/stars/give
 */
async function giveStars(req, res) {
    try {
        const { toUserId, stars, message } = req.body;
        const fromUserId = req.user.id;

        // Selbst-Lob verhindern
        if (fromUserId === toUserId) {
            return res.status(400).json({
                success: false,
                message: 'Sie können sich nicht selbst Sterne geben.'
            });
        }

        // Empfänger prüfen
        const recipient = await dbGet('SELECT id, first_name, last_name, stars_received FROM users WHERE id = ?', [toUserId]);
        if (!recipient) {
            return res.status(404).json({
                success: false,
                message: 'Empfänger nicht gefunden.'
            });
        }

        // Verfügbare Sterne des Senders prüfen
        const sender = await dbGet('SELECT stars_available, stars_given_this_month FROM users WHERE id = ?', [fromUserId]);
        if (sender.stars_available < stars) {
            return res.status(400).json({
                success: false,
                message: `Sie haben nur noch ${sender.stars_available} Sterne diesen Monat verfügbar.`
            });
        }

        // Transaktion erstellen
        const transactionId = uuidv4();
        await dbRun(
            `INSERT INTO star_transactions (id, from_user_id, to_user_id, stars, message)
             VALUES (?, ?, ?, ?, ?)`,
            [transactionId, fromUserId, toUserId, stars, message]
        );

        // Sender-Sterne aktualisieren
        await dbRun(
            `UPDATE users SET 
                stars_available = stars_available - ?,
                stars_given_this_month = stars_given_this_month + ?
             WHERE id = ?`,
            [stars, stars, fromUserId]
        );

        // Empfänger-Sterne aktualisieren
        const newStarsReceived = recipient.stars_received + stars;
        await dbRun(
            'UPDATE users SET stars_received = ? WHERE id = ?',
            [newStarsReceived, toUserId]
        );

        // Automatische Grußkarte prüfen (bei jedem 20er-Meilenstein)
        await checkAndSendGreetingCard(toUserId, newStarsReceived);

        res.status(201).json({
            success: true,
            message: `🌟 ${stars} Stern${stars > 1 ? 'e' : ''} erfolgreich an ${recipient.first_name} ${recipient.last_name} vergeben!`,
            data: {
                transactionId,
                starsGiven: stars,
                recipientName: `${recipient.first_name} ${recipient.last_name}`,
                remainingStars: sender.stars_available - stars
            }
        });

    } catch (error) {
        console.error('Fehler beim Sterne-Vergeben:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Erhaltene Sterne (Lob-Nachrichten) abrufen
 * GET /api/stars/received
 */
async function getReceivedStars(req, res) {
    try {
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;

        const transactions = await dbAll(
            `SELECT st.id, st.stars, st.message, st.created_at,
                    u.id as sender_id, u.first_name, u.last_name, u.profile_image, u.practice_name
             FROM star_transactions st
             JOIN users u ON st.from_user_id = u.id
             WHERE st.to_user_id = ?
             ORDER BY st.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        const total = await dbGet(
            'SELECT COUNT(*) as count FROM star_transactions WHERE to_user_id = ?',
            [userId]
        );

        res.json({
            success: true,
            data: {
                transactions: transactions.map(t => ({
                    id: t.id,
                    stars: t.stars,
                    message: t.message,
                    createdAt: t.created_at,
                    sender: {
                        id: t.sender_id,
                        firstName: t.first_name,
                        lastName: t.last_name,
                        profileImage: t.profile_image,
                        practiceName: t.practice_name
                    }
                })),
                pagination: {
                    total: total.count,
                    limit,
                    offset,
                    hasMore: offset + transactions.length < total.count
                }
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen erhaltener Sterne:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Vergebene Sterne abrufen
 * GET /api/stars/given
 */
async function getGivenStars(req, res) {
    try {
        const userId = req.user.id;
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;

        const transactions = await dbAll(
            `SELECT st.id, st.stars, st.message, st.created_at,
                    u.id as recipient_id, u.first_name, u.last_name, u.profile_image, u.practice_name
             FROM star_transactions st
             JOIN users u ON st.to_user_id = u.id
             WHERE st.from_user_id = ?
             ORDER BY st.created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        const total = await dbGet(
            'SELECT COUNT(*) as count FROM star_transactions WHERE from_user_id = ?',
            [userId]
        );

        res.json({
            success: true,
            data: {
                transactions: transactions.map(t => ({
                    id: t.id,
                    stars: t.stars,
                    message: t.message,
                    createdAt: t.created_at,
                    recipient: {
                        id: t.recipient_id,
                        firstName: t.first_name,
                        lastName: t.last_name,
                        profileImage: t.profile_image,
                        practiceName: t.practice_name
                    }
                })),
                pagination: {
                    total: total.count,
                    limit,
                    offset,
                    hasMore: offset + transactions.length < total.count
                }
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen vergebener Sterne:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Öffentliche Lob-Feed (Ankündigungen)
 * GET /api/stars/feed
 */
async function getStarsFeed(req, res) {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;

        const transactions = await dbAll(
            `SELECT st.id, st.stars, st.message, st.created_at,
                    sender.id as sender_id, sender.first_name as sender_first, sender.last_name as sender_last, 
                    sender.profile_image as sender_image, sender.practice_name as sender_practice,
                    recipient.id as recipient_id, recipient.first_name as recipient_first, recipient.last_name as recipient_last,
                    recipient.profile_image as recipient_image, recipient.practice_name as recipient_practice
             FROM star_transactions st
             JOIN users sender ON st.from_user_id = sender.id
             JOIN users recipient ON st.to_user_id = recipient.id
             ORDER BY st.created_at DESC
             LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        const total = await dbGet('SELECT COUNT(*) as count FROM star_transactions');

        res.json({
            success: true,
            data: {
                feed: transactions.map(t => ({
                    id: t.id,
                    stars: t.stars,
                    message: t.message,
                    createdAt: t.created_at,
                    sender: {
                        id: t.sender_id,
                        firstName: t.sender_first,
                        lastName: t.sender_last,
                        profileImage: t.sender_image,
                        practiceName: t.sender_practice
                    },
                    recipient: {
                        id: t.recipient_id,
                        firstName: t.recipient_first,
                        lastName: t.recipient_last,
                        profileImage: t.recipient_image,
                        practiceName: t.recipient_practice
                    }
                })),
                pagination: {
                    total: total.count,
                    limit,
                    offset,
                    hasMore: offset + transactions.length < total.count
                }
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Feeds:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Sterne-Statistiken des Benutzers
 * GET /api/stars/stats
 */
async function getStarsStats(req, res) {
    try {
        const userId = req.user.id;

        const user = await dbGet(
            `SELECT stars_received, stars_available, stars_given_this_month FROM users WHERE id = ?`,
            [userId]
        );

        const totalGiven = await dbGet(
            'SELECT COALESCE(SUM(stars), 0) as total FROM star_transactions WHERE from_user_id = ?',
            [userId]
        );

        const totalReceived = await dbGet(
            'SELECT COALESCE(SUM(stars), 0) as total FROM star_transactions WHERE to_user_id = ?',
            [userId]
        );

        const thisMonthReceived = await dbGet(
            `SELECT COALESCE(SUM(stars), 0) as total FROM star_transactions 
             WHERE to_user_id = ? AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')`,
            [userId]
        );

        res.json({
            success: true,
            data: {
                starsAvailable: user.stars_available,
                starsGivenThisMonth: user.stars_given_this_month,
                totalStarsReceived: user.stars_received,
                totalStarsGiven: totalGiven.total,
                thisMonthReceived: thisMonthReceived.total,
                monthlyBudget: 10
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Statistiken:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Hilfsfunktion: Prüft und sendet automatische Grußkarte
 * @param {string} userId - Benutzer-ID
 * @param {number} totalStars - Neue Gesamtsterne
 */
async function checkAndSendGreetingCard(userId, totalStars) {
    // Prüfe ob ein 20er-Meilenstein erreicht wurde
    const milestones = [20, 40, 60, 80, 100, 150, 200, 300, 500];
    
    for (const milestone of milestones) {
        if (totalStars >= milestone) {
            // Prüfe ob Grußkarte für diesen Meilenstein bereits versandt
            const existing = await dbGet(
                'SELECT id FROM greeting_cards WHERE user_id = ? AND milestone = ?',
                [userId, milestone]
            );

            if (!existing) {
                // Grußkarte erstellen
                await dbRun(
                    'INSERT INTO greeting_cards (id, user_id, milestone) VALUES (?, ?, ?)',
                    [uuidv4(), userId, milestone]
                );
                console.log(`🎴 Grußkarte für Meilenstein ${milestone} an User ${userId} versandt`);
            }
        }
    }
}

module.exports = {
    giveStars,
    getReceivedStars,
    getGivenStars,
    getStarsFeed,
    getStarsStats
};
