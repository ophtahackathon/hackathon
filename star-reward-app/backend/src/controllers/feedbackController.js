/**
 * Feedback-Controller
 * 
 * Verwaltet anonymes Feedback von Mitarbeitern.
 * 
 * @module controllers/feedbackController
 */

const { v4: uuidv4 } = require('uuid');
const { dbGet, dbRun, dbAll } = require('../models/database');

/**
 * Anonymes Feedback einreichen
 * POST /api/feedback
 * 
 * WICHTIG: Dieser Endpunkt speichert KEINE Benutzerinformationen,
 * um vollständige Anonymität zu gewährleisten.
 */
async function submitFeedback(req, res) {
    try {
        const { message, category = 'general' } = req.body;

        // Feedback ohne Benutzer-Referenz speichern (anonym)
        const feedbackId = uuidv4();
        await dbRun(
            'INSERT INTO anonymous_feedback (id, message, category) VALUES (?, ?, ?)',
            [feedbackId, message, category]
        );

        res.status(201).json({
            success: true,
            message: 'Vielen Dank für Ihr Feedback! Es wurde anonym übermittelt.'
        });

    } catch (error) {
        console.error('Fehler beim Einreichen des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Feedback-Kategorien abrufen
 * GET /api/feedback/categories
 */
async function getCategories(req, res) {
    res.json({
        success: true,
        data: [
            { id: 'general', name: 'Allgemein', description: 'Allgemeines Feedback' },
            { id: 'suggestion', name: 'Verbesserungsvorschlag', description: 'Ideen zur Verbesserung' },
            { id: 'complaint', name: 'Beschwerde', description: 'Etwas läuft nicht gut' },
            { id: 'praise', name: 'Lob', description: 'Positives Feedback' },
            { id: 'other', name: 'Sonstiges', description: 'Andere Themen' }
        ]
    });
}

// === ADMIN-FUNKTIONEN ===

/**
 * Alles Feedback abrufen (Admin)
 * GET /api/feedback/admin
 */
async function getAllFeedback(req, res) {
    try {
        const { category, isRead, limit = 50, offset = 0 } = req.query;

        let sql = 'SELECT id, message, category, is_read, created_at FROM anonymous_feedback';
        const params = [];
        const conditions = [];

        if (category) {
            conditions.push('category = ?');
            params.push(category);
        }

        if (isRead !== undefined) {
            conditions.push('is_read = ?');
            params.push(isRead === 'true' ? 1 : 0);
        }

        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const feedback = await dbAll(sql, params);

        // Statistiken
        const stats = await dbGet(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN is_read = 0 THEN 1 ELSE 0 END) as unread,
                SUM(CASE WHEN category = 'complaint' THEN 1 ELSE 0 END) as complaints,
                SUM(CASE WHEN category = 'suggestion' THEN 1 ELSE 0 END) as suggestions,
                SUM(CASE WHEN category = 'praise' THEN 1 ELSE 0 END) as praise
            FROM anonymous_feedback
        `);

        res.json({
            success: true,
            data: {
                feedback: feedback.map(f => ({
                    id: f.id,
                    message: f.message,
                    category: f.category,
                    categoryName: getCategoryName(f.category),
                    isRead: f.is_read === 1,
                    createdAt: f.created_at
                })),
                stats: {
                    total: stats.total,
                    unread: stats.unread,
                    complaints: stats.complaints,
                    suggestions: stats.suggestions,
                    praise: stats.praise
                }
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Einzelnes Feedback abrufen (Admin)
 * GET /api/feedback/admin/:id
 */
async function getFeedbackById(req, res) {
    try {
        const feedbackId = req.params.id;

        const feedback = await dbGet(
            'SELECT id, message, category, is_read, created_at FROM anonymous_feedback WHERE id = ?',
            [feedbackId]
        );

        if (!feedback) {
            return res.status(404).json({
                success: false,
                message: 'Feedback nicht gefunden.'
            });
        }

        // Als gelesen markieren
        if (feedback.is_read === 0) {
            await dbRun('UPDATE anonymous_feedback SET is_read = 1 WHERE id = ?', [feedbackId]);
        }

        res.json({
            success: true,
            data: {
                id: feedback.id,
                message: feedback.message,
                category: feedback.category,
                categoryName: getCategoryName(feedback.category),
                isRead: true,
                createdAt: feedback.created_at
            }
        });

    } catch (error) {
        console.error('Fehler beim Abrufen des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Feedback als gelesen markieren (Admin)
 * PUT /api/feedback/admin/:id/read
 */
async function markAsRead(req, res) {
    try {
        const feedbackId = req.params.id;

        await dbRun('UPDATE anonymous_feedback SET is_read = 1 WHERE id = ?', [feedbackId]);

        res.json({
            success: true,
            message: 'Feedback als gelesen markiert.'
        });

    } catch (error) {
        console.error('Fehler beim Markieren des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Mehrere Feedbacks als gelesen markieren (Admin)
 * PUT /api/feedback/admin/mark-all-read
 */
async function markAllAsRead(req, res) {
    try {
        const result = await dbRun('UPDATE anonymous_feedback SET is_read = 1 WHERE is_read = 0');

        res.json({
            success: true,
            message: `${result.changes} Feedback(s) als gelesen markiert.`
        });

    } catch (error) {
        console.error('Fehler beim Markieren des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Feedback löschen (Admin)
 * DELETE /api/feedback/admin/:id
 */
async function deleteFeedback(req, res) {
    try {
        const feedbackId = req.params.id;

        await dbRun('DELETE FROM anonymous_feedback WHERE id = ?', [feedbackId]);

        res.json({
            success: true,
            message: 'Feedback erfolgreich gelöscht.'
        });

    } catch (error) {
        console.error('Fehler beim Löschen des Feedbacks:', error);
        res.status(500).json({
            success: false,
            message: 'Ein Fehler ist aufgetreten.'
        });
    }
}

/**
 * Hilfsfunktion: Kategorie-Namen abrufen
 * @param {string} categoryId - Kategorie-ID
 * @returns {string} Kategorie-Name
 */
function getCategoryName(categoryId) {
    const categories = {
        'general': 'Allgemein',
        'suggestion': 'Verbesserungsvorschlag',
        'complaint': 'Beschwerde',
        'praise': 'Lob',
        'other': 'Sonstiges'
    };
    return categories[categoryId] || 'Unbekannt';
}

module.exports = {
    submitFeedback,
    getCategories,
    getAllFeedback,
    getFeedbackById,
    markAsRead,
    markAllAsRead,
    deleteFeedback
};
