/**
 * GDPR/DSGVO Controller
 * 
 * Implements data subject rights per GDPR Articles 15-22:
 * - Art. 15: Right of access (data export)
 * - Art. 16: Right to rectification (handled by profile update)
 * - Art. 17: Right to erasure (account deletion)
 * - Art. 20: Right to data portability (JSON export)
 * - Consent management (Art. 7)
 * 
 * @module controllers/gdprController
 */

const { v4: uuidv4 } = require('uuid');
const { dbGet, dbAll, dbRun } = require('../models/database');
const { createAuditLog } = require('../middleware/auditLog');

/**
 * Record user consent
 * POST /api/gdpr/consent
 */
async function recordConsent(req, res) {
    try {
        const { consentType, granted } = req.body;
        const userId = req.user.id;

        if (!consentType) {
            return res.status(400).json({ success: false, message: 'consentType ist erforderlich.' });
        }

        // Revoke existing consent of same type
        await dbRun(
            `UPDATE user_consents SET granted = 0, revoked_at = CURRENT_TIMESTAMP 
             WHERE user_id = ? AND consent_type = ? AND granted = 1`,
            [userId, consentType]
        );

        // Record new consent
        await dbRun(
            `INSERT INTO user_consents (id, user_id, consent_type, granted, ip_address)
             VALUES (?, ?, ?, ?, ?)`,
            [uuidv4(), userId, consentType, granted ? 1 : 0, req.ip]
        );

        await createAuditLog(userId, granted ? 'CONSENT_GRANTED' : 'CONSENT_REVOKED', 'consent', null, consentType, req.ip);

        res.json({ success: true, message: `Einwilligung ${granted ? 'erteilt' : 'widerrufen'}.` });
    } catch (error) {
        console.error('Consent-Fehler:', error);
        res.status(500).json({ success: false, message: 'Fehler bei der Einwilligungsverarbeitung.' });
    }
}

/**
 * Get user's consent status
 * GET /api/gdpr/consent
 */
async function getConsents(req, res) {
    try {
        const consents = await dbAll(
            `SELECT consent_type, consent_version, granted, granted_at, revoked_at 
             FROM user_consents WHERE user_id = ? ORDER BY granted_at DESC`,
            [req.user.id]
        );
        res.json({ success: true, data: consents });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Fehler beim Abrufen der Einwilligungen.' });
    }
}

/**
 * Export all user data (Art. 15 & Art. 20 DSGVO)
 * GET /api/gdpr/export
 */
async function exportData(req, res) {
    try {
        const userId = req.user.id;

        const user = await dbGet(
            `SELECT id, email, first_name, last_name, bio, practice_name, practice_location, 
                    role, stars_received, stars_available, created_at, updated_at
             FROM users WHERE id = ?`, [userId]
        );

        const starsReceived = await dbAll(
            `SELECT st.stars, st.message, st.created_at, u.first_name || ' ' || u.last_name as from_user
             FROM star_transactions st JOIN users u ON st.from_user_id = u.id
             WHERE st.to_user_id = ?`, [userId]
        );

        const starsGiven = await dbAll(
            `SELECT st.stars, st.message, st.created_at, u.first_name || ' ' || u.last_name as to_user
             FROM star_transactions st JOIN users u ON st.to_user_id = u.id
             WHERE st.from_user_id = ?`, [userId]
        );

        const rewards = await dbAll(
            `SELECT rr.stars_spent, rr.status, rr.redeemed_at, r.name as reward_name
             FROM redeemed_rewards rr JOIN rewards r ON rr.reward_id = r.id
             WHERE rr.user_id = ?`, [userId]
        );

        const consents = await dbAll(
            `SELECT consent_type, consent_version, granted, granted_at, revoked_at
             FROM user_consents WHERE user_id = ?`, [userId]
        );

        const exportData = {
            exportDate: new Date().toISOString(),
            legalBasis: 'DSGVO Art. 15 (Auskunftsrecht) / Art. 20 (Datenübertragbarkeit)',
            personalData: user,
            starsReceived,
            starsGiven,
            redeemedRewards: rewards,
            consents,
            dataCategories: ['Kontaktdaten', 'Nutzungsdaten', 'Sterne-Transaktionen', 'Belohnungen', 'Einwilligungen'],
            processingPurposes: ['Mitarbeiteranerkennung', 'Belohnungssystem', 'Praxismanagement'],
            retentionPolicy: 'Daten werden nach Kontolöschung oder spätestens 2 Jahre nach letzter Aktivität gelöscht.'
        };

        await createAuditLog(userId, 'DATA_EXPORT', 'user', userId, 'Vollständiger Datenexport', req.ip);

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="starreward-datenexport-${new Date().toISOString().split('T')[0]}.json"`);
        res.json({ success: true, data: exportData });
    } catch (error) {
        console.error('Export-Fehler:', error);
        res.status(500).json({ success: false, message: 'Fehler beim Datenexport.' });
    }
}

/**
 * Request account deletion (Art. 17 DSGVO)
 * DELETE /api/gdpr/account
 */
async function deleteAccount(req, res) {
    try {
        const userId = req.user.id;
        const { password } = req.body;
        const bcrypt = require('bcryptjs');

        // Verify password
        const user = await dbGet('SELECT password_hash, role FROM users WHERE id = ?', [userId]);
        if (!user) {
            return res.status(404).json({ success: false, message: 'Benutzer nicht gefunden.' });
        }

        if (user.role === 'admin') {
            return res.status(403).json({ success: false, message: 'Admin-Konten können nicht selbst gelöscht werden. Kontaktieren Sie den Datenschutzbeauftragten.' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ success: false, message: 'Falsches Passwort.' });
        }

        // Log deletion request
        await dbRun(
            `INSERT INTO deletion_requests (id, user_id, status) VALUES (?, ?, 'processing')`,
            [uuidv4(), userId]
        );

        // Anonymize star transactions (keep for data integrity but remove PII)
        await dbRun(`UPDATE star_transactions SET message = '[gelöscht]' WHERE from_user_id = ? OR to_user_id = ?`, [userId, userId]);

        // Delete user data
        await dbRun('DELETE FROM user_consents WHERE user_id = ?', [userId]);
        await dbRun('DELETE FROM redeemed_rewards WHERE user_id = ?', [userId]);
        await dbRun('DELETE FROM greeting_cards WHERE user_id = ?', [userId]);

        // Anonymize user record instead of hard delete (for referential integrity)
        await dbRun(
            `UPDATE users SET email = ?, password_hash = '', first_name = 'Gelöscht', last_name = 'Benutzer',
             bio = '', profile_image = NULL, practice_name = '', practice_location = '', 
             timetec_id = NULL, updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [`deleted-${userId}@anonymized.local`, userId]
        );

        await createAuditLog(userId, 'ACCOUNT_DELETED', 'user', userId, 'Konto auf Wunsch des Nutzers gelöscht (Art. 17 DSGVO)', req.ip);

        // Mark deletion complete
        await dbRun(
            `UPDATE deletion_requests SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE user_id = ?`,
            [userId]
        );

        res.json({ success: true, message: 'Ihr Konto wurde gelöscht. Alle personenbezogenen Daten wurden entfernt.' });
    } catch (error) {
        console.error('Lösch-Fehler:', error);
        res.status(500).json({ success: false, message: 'Fehler bei der Kontolöschung.' });
    }
}

/**
 * Get privacy policy metadata
 * GET /api/gdpr/privacy-info
 */
async function getPrivacyInfo(req, res) {
    res.json({
        success: true,
        data: {
            controller: {
                name: 'Augenarztpraxis Dr. med. Jan Jerrentrup',
                address: 'Marburg, Deutschland',
                email: 'datenschutz@praxis-jerrentrup.de'
            },
            dpo: {
                name: 'Datenschutzbeauftragter',
                email: 'datenschutz@praxis-jerrentrup.de'
            },
            purposes: [
                { purpose: 'Mitarbeiteranerkennung durch Sterne-Vergabe', legalBasis: 'Art. 6 Abs. 1 lit. a DSGVO (Einwilligung)' },
                { purpose: 'Belohnungssystem-Verwaltung', legalBasis: 'Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung)' },
                { purpose: 'Praxis-interne Kommunikation', legalBasis: 'Art. 6 Abs. 1 lit. f DSGVO (Berechtigtes Interesse)' }
            ],
            dataCategories: ['Name', 'E-Mail', 'Praxis-Zugehörigkeit', 'Sterne-Transaktionen', 'Belohnungshistorie'],
            retentionPeriod: 'Bis zur Kontolöschung oder 2 Jahre nach letzter Aktivität',
            rights: ['Auskunft (Art. 15)', 'Berichtigung (Art. 16)', 'Löschung (Art. 17)', 'Einschränkung (Art. 18)', 'Datenübertragbarkeit (Art. 20)', 'Widerspruch (Art. 21)'],
            supervisoryAuthority: 'Der Hessische Beauftragte für Datenschutz und Informationsfreiheit',
            consentTypes: [
                { type: 'privacy_policy', name: 'Datenschutzerklärung', required: true },
                { type: 'data_processing', name: 'Datenverarbeitung für Sterne-System', required: true },
                { type: 'leaderboard_visible', name: 'Sichtbarkeit im Leaderboard', required: false }
            ]
        }
    });
}

module.exports = { recordConsent, getConsents, exportData, deleteAccount, getPrivacyInfo };
