/**
 * Audit-Logging-Middleware (DSGVO Art. 5 Abs. 2 / Art. 30)
 * Protokolliert Zugriffe auf personenbezogene Daten
 * @module middleware/auditLog
 */
const { v4: uuidv4 } = require('uuid');
const { dbRun } = require('../models/database');

/**
 * Erstellt einen Audit-Log-Eintrag
 */
async function createAuditLog(userId, action, resourceType, resourceId = null, details = null, ipAddress = null) {
    try {
        await dbRun(
            `INSERT INTO audit_log (id, user_id, action, resource_type, resource_id, details, ip_address)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [uuidv4(), userId, action, resourceType, resourceId, details, ipAddress]
        );
    } catch (err) {
        console.error('Audit-Log-Fehler:', err.message);
    }
}

/**
 * Erstellt einen Sicherheitsereignis-Eintrag
 */
async function createSecurityEvent(eventType, severity = 'info', details = null, ipAddress = null, userAgent = null) {
    try {
        await dbRun(
            `INSERT INTO security_events (id, event_type, severity, details, ip_address, user_agent)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [uuidv4(), eventType, severity, details, ipAddress, userAgent]
        );
    } catch (err) {
        console.error('Security-Event-Fehler:', err.message);
    }
}

/**
 * Middleware: Automatisches Audit-Logging für Schreiboperationen
 */
function auditMiddleware(resourceType) {
    return (req, res, next) => {
        const originalJson = res.json.bind(res);
        res.json = function(data) {
            if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method) && res.statusCode < 400) {
                const userId = req.user?.id || 'anonymous';
                const action = `${req.method} ${req.originalUrl}`;
                createAuditLog(userId, action, resourceType, null, null, req.ip);
            }
            return originalJson(data);
        };
        next();
    };
}

module.exports = { createAuditLog, createSecurityEvent, auditMiddleware };
