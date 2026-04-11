/**
 * Belohnungs-Controller
 * 
 * Verwaltet den Belohnungskatalog und das Einlösen von Belohnungen.
 * 
 * @module controllers/rewardsController
 */

const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('../models/database');

/**
 * Alle verfügbaren Belohnungen abrufen
 * GET /api/rewards
 */
async function getAllRewards(req, res) {
    try {
        const rewards = await dbAll(
            `SELECT id, name, description, star_cost, image, is_purchasable, is_automatic, automatic_threshold
             FROM rewards 
             WHERE is_active = 1
             ORDER BY star_cost ASC`
        );

        res.json({
            success: true,
            data: rewards.map(r => ({
                id: r.id,
                name: r.name,
                description: r.description,
                starCost: r.star_cost,
                image: r.image,
                isPurchasable: r.is_purchasable === 1,
                isAutomatic: r.is_automatic === 1,
                automaticThreshold: r.automatic_threshold
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Belohnungen:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Einzelne Belohnung abrufen
 * GET /api/rewards/:id
 */
async function getRewardById(req, res) {
    try {
        const reward = await dbGet(
            `SELECT id, name, description, star_cost, image, is_purchasable, is_automatic, automatic_threshold
             FROM rewards WHERE id = ? AND is_active = 1`,
            [req.params.id]
        );

        if (!reward) {
            return res.status(404).json({
                success: false,
                message: 'Belohnung nicht gefunden.'
            });
        }

        res.json({
            success: true,
            data: {
                id: reward.id,
                name: reward.name,
                description: reward.description,
                starCost: reward.star_cost,
                image: reward.image,
                isPurchasable: reward.is_purchasable === 1,
                isAutomatic: reward.is_automatic === 1,
                automaticThreshold: reward.automatic_threshold
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Belohnung:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Belohnung einlösen
 * POST /api/rewards/redeem
 */
async function redeemReward(req, res) {
    try {
        const { rewardId } = req.body;
        const userId = req.user.id;

        // Belohnung prüfen
        const reward = await dbGet(
            'SELECT * FROM rewards WHERE id = ? AND is_active = 1',
            [rewardId]
        );

        if (!reward) {
            return res.status(404).json({
                success: false,
                message: 'Belohnung nicht gefunden.'
            });
        }

        // Prüfen ob einlösbar
        if (reward.is_purchasable !== 1) {
            return res.status(400).json({
                success: false,
                message: 'Diese Belohnung kann nicht eingelöst werden.'
            });
        }

        // Sterne des Benutzers prüfen
        const user = await dbGet('SELECT stars_received FROM users WHERE id = ?', [userId]);

        if (user.stars_received < reward.star_cost) {
            return res.status(400).json({
                success: false,
                message: `Sie benötigen ${reward.star_cost} Sterne für diese Belohnung. Sie haben derzeit ${user.stars_received} Sterne.`
            });
        }

        // Einlösung erstellen
        const redemptionId = uuidv4();
        await dbRun(
            `INSERT INTO redeemed_rewards (id, user_id, reward_id, stars_spent, status)
             VALUES (?, ?, ?, ?, 'pending')`,
            [redemptionId, userId, rewardId, reward.star_cost]
        );

        // Sterne abziehen
        await dbRun(
            'UPDATE users SET stars_received = stars_received - ? WHERE id = ?',
            [reward.star_cost, userId]
        );

        res.status(201).json({
            success: true,
            message: `🎁 "${reward.name}" erfolgreich eingelöst! Die Bearbeitung ist in Bearbeitung.`,
            data: {
                redemptionId,
                rewardName: reward.name,
                starsSpent: reward.star_cost,
                remainingStars: user.stars_received - reward.star_cost,
                status: 'pending'
            }
        });

    } catch (error) {
        console.error('Fehler beim Einlösen der Belohnung:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Eigene eingelöste Belohnungen abrufen
 * GET /api/rewards/my-redemptions
 */
async function getMyRedemptions(req, res) {
    try {
        const userId = req.user.id;

        const redemptions = await dbAll(
            `SELECT rr.id, rr.stars_spent, rr.status, rr.redeemed_at, rr.processed_at,
                    r.name, r.description, r.image
             FROM redeemed_rewards rr
             JOIN rewards r ON rr.reward_id = r.id
             WHERE rr.user_id = ?
             ORDER BY rr.redeemed_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: redemptions.map(r => ({
                id: r.id,
                starsSpent: r.stars_spent,
                status: r.status,
                redeemedAt: r.redeemed_at,
                processedAt: r.processed_at,
                reward: {
                    name: r.name,
                    description: r.description,
                    image: r.image
                }
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Einlösungen:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Erhaltene Grußkarten abrufen
 * GET /api/rewards/greeting-cards
 */
async function getGreetingCards(req, res) {
    try {
        const userId = req.user.id;

        const cards = await dbAll(
            `SELECT id, milestone, sent_at FROM greeting_cards 
             WHERE user_id = ? ORDER BY milestone ASC`,
            [userId]
        );

        res.json({
            success: true,
            data: cards.map(c => ({
                id: c.id,
                milestone: c.milestone,
                sentAt: c.sent_at,
                message: getMilestoneMessage(c.milestone)
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Grußkarten:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Hilfsfunktion: Meilenstein-Nachricht generieren
 * @param {number} milestone - Sterne-Meilenstein
 * @returns {string} Personalisierte Nachricht
 */
function getMilestoneMessage(milestone) {
    const messages = {
        20: '🌟 Herzlichen Glückwunsch! Sie haben 20 Sterne erreicht. Ihre Kollegen schätzen Ihre Arbeit!',
        40: '⭐⭐ Fantastisch! 40 Sterne! Sie sind ein geschätztes Teammitglied!',
        60: '🌟🌟🌟 Beeindruckend! 60 Sterne zeigen Ihr außergewöhnliches Engagement!',
        80: '✨ 80 Sterne! Sie inspirieren andere mit Ihrer hervorragenden Arbeit!',
        100: '🏆 WOW! 100 Sterne! Sie sind ein wahrer Star im Team!',
        150: '🎖️ Legendär! 150 Sterne - Ihre Beiträge sind unverzichtbar!',
        200: '👑 200 Sterne! Sie setzen den Goldstandard für Exzellenz!',
        300: '💎 300 Sterne! Eine außergewöhnliche Leistung!',
        500: '🚀 500 Sterne! Sie sind eine Inspiration für alle!'
    };
    return messages[milestone] || `🌟 Glückwunsch zu ${milestone} Sternen!`;
}

// === ADMIN-FUNKTIONEN ===

/**
 * Neue Belohnung erstellen (Admin)
 * POST /api/rewards/admin/create
 */
async function createReward(req, res) {
    try {
        const { name, description, starCost, isPurchasable, isAutomatic, automaticThreshold, image } = req.body;

        const rewardId = uuidv4();
        await dbRun(
            `INSERT INTO rewards (id, name, description, star_cost, image, is_purchasable, is_automatic, automatic_threshold)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [rewardId, name, description, starCost, image || null, 
             isPurchasable !== false ? 1 : 0, 
             isAutomatic === true ? 1 : 0, 
             automaticThreshold || null]
        );

        res.status(201).json({
            success: true,
            message: 'Belohnung erfolgreich erstellt.',
            data: { id: rewardId, name }
        });

    } catch (error) {
        console.error('Fehler beim Erstellen der Belohnung:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Belohnung aktualisieren (Admin)
 * PUT /api/rewards/admin/:id
 */
async function updateReward(req, res) {
    try {
        const rewardId = req.params.id;
        const { name, description, starCost, isPurchasable, isAutomatic, automaticThreshold, image, isActive } = req.body;

        const existing = await dbGet('SELECT id FROM rewards WHERE id = ?', [rewardId]);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Belohnung nicht gefunden.'
            });
        }

        await dbRun(
            `UPDATE rewards SET 
                name = COALESCE(?, name),
                description = COALESCE(?, description),
                star_cost = COALESCE(?, star_cost),
                image = COALESCE(?, image),
                is_purchasable = COALESCE(?, is_purchasable),
                is_automatic = COALESCE(?, is_automatic),
                automatic_threshold = COALESCE(?, automatic_threshold),
                is_active = COALESCE(?, is_active),
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [name, description, starCost, image, 
             isPurchasable !== undefined ? (isPurchasable ? 1 : 0) : null,
             isAutomatic !== undefined ? (isAutomatic ? 1 : 0) : null,
             automaticThreshold,
             isActive !== undefined ? (isActive ? 1 : 0) : null,
             rewardId]
        );

        res.json({
            success: true,
            message: 'Belohnung erfolgreich aktualisiert.'
        });

    } catch (error) {
        console.error('Fehler beim Aktualisieren der Belohnung:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Belohnung löschen/deaktivieren (Admin)
 * DELETE /api/rewards/admin/:id
 */
async function deleteReward(req, res) {
    try {
        const rewardId = req.params.id;

        // Soft-Delete: Nur deaktivieren
        await dbRun('UPDATE rewards SET is_active = 0 WHERE id = ?', [rewardId]);

        res.json({
            success: true,
            message: 'Belohnung erfolgreich deaktiviert.'
        });

    } catch (error) {
        console.error('Fehler beim Löschen der Belohnung:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Alle Einlösungen abrufen (Admin)
 * GET /api/rewards/admin/redemptions
 */
async function getAllRedemptions(req, res) {
    try {
        const status = req.query.status;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        let query = `
            SELECT rr.id, rr.stars_spent, rr.status, rr.redeemed_at, rr.processed_at,
                   r.name as reward_name, r.description as reward_description,
                   u.id as user_id, u.first_name, u.last_name, u.email, u.practice_name
            FROM redeemed_rewards rr
            JOIN rewards r ON rr.reward_id = r.id
            JOIN users u ON rr.user_id = u.id
        `;
        const params = [];

        if (status) {
            query += ' WHERE rr.status = ?';
            params.push(status);
        }

        query += ' ORDER BY rr.redeemed_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const redemptions = await dbAll(query, params);

        res.json({
            success: true,
            data: redemptions.map(r => ({
                id: r.id,
                starsSpent: r.stars_spent,
                status: r.status,
                redeemedAt: r.redeemed_at,
                processedAt: r.processed_at,
                reward: {
                    name: r.reward_name,
                    description: r.reward_description
                },
                user: {
                    id: r.user_id,
                    firstName: r.first_name,
                    lastName: r.last_name,
                    email: r.email,
                    practiceName: r.practice_name
                }
            }))
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Einlösungen:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Einlösungs-Status aktualisieren (Admin)
 * PUT /api/rewards/admin/redemptions/:id
 */
async function updateRedemptionStatus(req, res) {
    try {
        const redemptionId = req.params.id;
        const { status } = req.body;

        if (!['pending', 'approved', 'delivered', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Ungültiger Status.'
            });
        }

        await dbRun(
            'UPDATE redeemed_rewards SET status = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, redemptionId]
        );

        // Bei Ablehnung: Sterne zurückerstatten
        if (status === 'rejected') {
            const redemption = await dbGet(
                'SELECT user_id, stars_spent FROM redeemed_rewards WHERE id = ?',
                [redemptionId]
            );
            if (redemption) {
                await dbRun(
                    'UPDATE users SET stars_received = stars_received + ? WHERE id = ?',
                    [redemption.stars_spent, redemption.user_id]
                );
            }
        }

        res.json({
            success: true,
            message: `Status auf "${status}" aktualisiert.`
        });

    } catch (error) {
        console.error('Fehler beim Aktualisieren des Status:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

module.exports = {
    getAllRewards,
    getRewardById,
    redeemReward,
    getMyRedemptions,
    getGreetingCards,
    createReward,
    updateReward,
    deleteReward,
    getAllRedemptions,
    updateRedemptionStatus
};
