/**
 * TimeTec Integration Routes
 * 
 * API-Endpunkte für die TimeTec-Integration.
 * Alle Endpunkte erfordern Admin-Berechtigung (außer Status).
 * 
 * @module routes/timetecRoutes
 */

const express = require('express');
const router = express.Router();
const timetecController = require('../controllers/timetecController');
const { authenticateToken: authenticate, requireAdmin } = require('../middleware/auth');

// ==========================================
// ÖFFENTLICHE ENDPUNKTE (mit Auth)
// ==========================================

/**
 * @route GET /api/timetec/status
 * @desc Gibt den Konfigurationsstatus der TimeTec-Integration zurück
 * @access Authenticated
 */
router.get('/status', authenticate, timetecController.getStatus);

// ==========================================
// ADMIN-ENDPUNKTE
// ==========================================

/**
 * @route GET /api/timetec/test-connection
 * @desc Testet die Verbindung zur TimeTec API
 * @access Admin only
 */
router.get('/test-connection', authenticate, requireAdmin, timetecController.testConnection);

// --- Mitarbeiter ---

/**
 * @route GET /api/timetec/employees
 * @desc Holt alle Mitarbeiter von TimeTec (oder Mock-Daten)
 * @access Admin only
 */
router.get('/employees', authenticate, requireAdmin, timetecController.getEmployees);

/**
 * @route POST /api/timetec/sync/employees
 * @desc Synchronisiert Mitarbeiter von TimeTec nach StarReward
 * @body { dryRun: boolean, useMockData: boolean }
 * @access Admin only
 */
router.post('/sync/employees', authenticate, requireAdmin, timetecController.syncEmployees);

// --- Urlaub ---

/**
 * @route GET /api/timetec/leave-types
 * @desc Holt alle Urlaubstypen von TimeTec
 * @access Admin only
 */
router.get('/leave-types', authenticate, requireAdmin, timetecController.getLeaveTypes);

/**
 * @route POST /api/timetec/leave/request
 * @desc Trägt einen Urlaubstag in TimeTec ein (z.B. für Belohnungseinlösung)
 * @body { userId: string, date: string, reason: string }
 * @access Admin only
 */
router.post('/leave/request', authenticate, requireAdmin, timetecController.requestLeaveDay);

/**
 * @route GET /api/timetec/leave/balance/:userId
 * @desc Holt den Urlaubsanspruch eines Benutzers
 * @param userId - StarReward User-ID
 * @query year - Jahr (optional, Standard: aktuelles Jahr)
 * @access Admin only
 */
router.get('/leave/balance/:userId', authenticate, requireAdmin, timetecController.getLeaveBalance);

// --- Abteilungen ---

/**
 * @route GET /api/timetec/departments
 * @desc Holt alle Abteilungen von TimeTec
 * @access Admin only
 */
router.get('/departments', authenticate, requireAdmin, timetecController.getDepartments);

/**
 * @route POST /api/timetec/sync/departments
 * @desc Synchronisiert Abteilungen von TimeTec als Praxen
 * @body { dryRun: boolean }
 * @access Admin only
 */
router.post('/sync/departments', authenticate, requireAdmin, timetecController.syncDepartments);

// --- Anwesenheit ---

/**
 * @route GET /api/timetec/attendance/:userId
 * @desc Holt Anwesenheitsdaten eines Benutzers
 * @param userId - StarReward User-ID
 * @query startDate - Startdatum (YYYY-MM-DD)
 * @query endDate - Enddatum (YYYY-MM-DD)
 * @access Admin only
 */
router.get('/attendance/:userId', authenticate, requireAdmin, timetecController.getAttendance);

module.exports = router;
