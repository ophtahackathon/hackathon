/**
 * TimeTec Integration Controller
 * 
 * Verwaltet alle TimeTec-bezogenen API-Endpunkte.
 * Ermöglicht die Synchronisation von Mitarbeitern, Urlaubsverwaltung und mehr.
 * 
 * @module controllers/timetecController
 */

const timetecService = require('../services/timetecService');
const { dbRun, dbGet, dbAll } = require('../models/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ==========================================
// STATUS & KONFIGURATION
// ==========================================

/**
 * Gibt den Status der TimeTec-Integration zurück
 * GET /api/timetec/status
 */
const getStatus = async (req, res) => {
    try {
        const status = timetecService.getConfigStatus();
        
        res.json({
            success: true,
            data: {
                ...status,
                message: status.configured 
                    ? 'TimeTec-Integration ist konfiguriert und bereit.'
                    : 'TimeTec-Integration ist nicht konfiguriert. Bitte setzen Sie die Umgebungsvariablen TIMETEC_API_KEY und TIMETEC_COMPANY_ID.'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen des TimeTec-Status',
            error: error.message
        });
    }
};

/**
 * Testet die Verbindung zur TimeTec API
 * GET /api/timetec/test-connection
 */
const testConnection = async (req, res) => {
    try {
        if (!timetecService.isConfigured()) {
            return res.status(400).json({
                success: false,
                message: 'TimeTec ist nicht konfiguriert. Bitte setzen Sie die Umgebungsvariablen.',
                useMockData: true,
                mockData: {
                    employees: timetecService.getMockEmployees().length,
                    departments: timetecService.getMockDepartments().length,
                    leaveTypes: timetecService.getMockLeaveTypes().length
                }
            });
        }
        
        // Versuche eine einfache API-Anfrage
        const departments = await timetecService.getDepartments();
        
        res.json({
            success: true,
            message: 'Verbindung zu TimeTec erfolgreich!',
            data: {
                departmentsFound: departments.length
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Verbindung zu TimeTec fehlgeschlagen',
            error: error.message,
            hint: 'Überprüfen Sie die API-URL, API-Key und Company-ID'
        });
    }
};

// ==========================================
// MITARBEITER-SYNCHRONISATION
// ==========================================

/**
 * Holt alle Mitarbeiter von TimeTec (oder Mock-Daten)
 * GET /api/timetec/employees
 */
const getEmployees = async (req, res) => {
    try {
        let employees;
        let isMockData = false;
        
        if (timetecService.isConfigured()) {
            employees = await timetecService.getEmployees(req.query);
        } else {
            // Fallback auf Mock-Daten für Entwicklung
            employees = timetecService.getMockEmployees();
            isMockData = true;
        }
        
        res.json({
            success: true,
            data: employees,
            meta: {
                count: employees.length,
                isMockData,
                message: isMockData 
                    ? 'Mock-Daten werden verwendet (TimeTec nicht konfiguriert)'
                    : 'Live-Daten von TimeTec'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen der Mitarbeiter',
            error: error.message
        });
    }
};

/**
 * Synchronisiert Mitarbeiter von TimeTec nach StarReward
 * POST /api/timetec/sync/employees
 * 
 * Body (optional):
 * - dryRun: boolean - Nur simulieren, keine Änderungen
 * - useMockData: boolean - Mock-Daten für Test verwenden
 */
const syncEmployees = async (req, res) => {
    const { dryRun = false, useMockData = false } = req.body;
    
    try {
        let employees;
        let isMockData = false;
        
        // Mitarbeiter holen
        if (useMockData || !timetecService.isConfigured()) {
            employees = timetecService.getMockEmployees();
            isMockData = true;
        } else {
            employees = await timetecService.getEmployees({ limit: 1000 });
        }
        
        const result = {
            total: employees.length,
            created: 0,
            updated: 0,
            skipped: 0,
            failed: 0,
            errors: [],
            dryRun,
            isMockData
        };
        
        // Jeden Mitarbeiter verarbeiten
        for (const employee of employees) {
            const userData = timetecService.mapEmployeeToUser(employee);
            
            if (!userData.email) {
                result.skipped++;
                continue;
            }
            
            try {
                // Prüfe ob Benutzer existiert
                const existingUser = await dbGet(
                    'SELECT id, timetec_id FROM users WHERE email = ? OR timetec_id = ?',
                    [userData.email, userData.timetec_id]
                );
                
                if (dryRun) {
                    // Nur zählen, keine Änderungen
                    if (existingUser) {
                        result.updated++;
                    } else {
                        result.created++;
                    }
                } else {
                    if (existingUser) {
                        // Benutzer aktualisieren
                        await dbRun(`
                            UPDATE users SET
                                first_name = ?,
                                last_name = ?,
                                practice_name = ?,
                                practice_location = ?,
                                timetec_id = ?,
                                updated_at = CURRENT_TIMESTAMP
                            WHERE id = ?
                        `, [
                            userData.first_name,
                            userData.last_name,
                            userData.practice_name,
                            userData.practice_location,
                            userData.timetec_id,
                            existingUser.id
                        ]);
                        result.updated++;
                    } else {
                        // Neuen Benutzer erstellen
                        const defaultPassword = await bcrypt.hash('StarReward2024!', 12);
                        await dbRun(`
                            INSERT INTO users (
                                id, email, password_hash, first_name, last_name,
                                practice_name, practice_location, timetec_id,
                                role, stars_available
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'user', 10)
                        `, [
                            uuidv4(),
                            userData.email,
                            defaultPassword,
                            userData.first_name,
                            userData.last_name,
                            userData.practice_name,
                            userData.practice_location,
                            userData.timetec_id
                        ]);
                        result.created++;
                    }
                }
            } catch (err) {
                result.failed++;
                result.errors.push({
                    employee: userData.email,
                    error: err.message
                });
            }
        }
        
        res.json({
            success: true,
            message: dryRun 
                ? 'Simulation abgeschlossen (keine Änderungen vorgenommen)'
                : 'Synchronisation abgeschlossen',
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler bei der Mitarbeiter-Synchronisation',
            error: error.message
        });
    }
};

// ==========================================
// URLAUBS-INTEGRATION
// ==========================================

/**
 * Holt alle Urlaubstypen (oder Mock-Daten)
 * GET /api/timetec/leave-types
 */
const getLeaveTypes = async (req, res) => {
    try {
        let leaveTypes;
        let isMockData = false;
        
        if (timetecService.isConfigured()) {
            leaveTypes = await timetecService.getLeaveTypes();
        } else {
            leaveTypes = timetecService.getMockLeaveTypes();
            isMockData = true;
        }
        
        res.json({
            success: true,
            data: leaveTypes,
            meta: { isMockData }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen der Urlaubstypen',
            error: error.message
        });
    }
};

/**
 * Trägt einen Urlaubstag in TimeTec ein (für Belohnungs-Einlösung)
 * POST /api/timetec/leave/request
 * 
 * Body:
 * - userId: StarReward User-ID
 * - date: Datum des Urlaubstags (YYYY-MM-DD)
 * - reason: Grund (optional)
 */
const requestLeaveDay = async (req, res) => {
    const { userId, date, reason } = req.body;
    
    if (!userId || !date) {
        return res.status(400).json({
            success: false,
            message: 'userId und date sind erforderlich'
        });
    }
    
    try {
        // Benutzer mit TimeTec-ID finden
        const user = await dbGet(
            'SELECT id, email, first_name, last_name, timetec_id FROM users WHERE id = ?',
            [userId]
        );
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }
        
        if (!timetecService.isConfigured()) {
            // Simulierter Erfolg für Entwicklung
            return res.json({
                success: true,
                message: 'Urlaubstag wurde simuliert eingetragen (TimeTec nicht konfiguriert)',
                data: {
                    simulated: true,
                    user: `${user.first_name} ${user.last_name}`,
                    date,
                    reason: reason || 'StarReward Belohnung: Extra Urlaubstag'
                }
            });
        }
        
        if (!user.timetec_id) {
            return res.status(400).json({
                success: false,
                message: 'Benutzer hat keine TimeTec-ID. Bitte erst synchronisieren.'
            });
        }
        
        // Urlaubsantrag in TimeTec erstellen
        const leaveRequest = await timetecService.requestLeave({
            employeeId: user.timetec_id,
            leaveTypeId: 'LT004', // StarReward Bonus Urlaubstyp
            startDate: date,
            endDate: date,
            reason: reason || 'StarReward Belohnung: Extra Urlaubstag',
            days: 1
        });
        
        res.json({
            success: true,
            message: 'Urlaubstag erfolgreich in TimeTec eingetragen',
            data: leaveRequest
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Eintragen des Urlaubstags',
            error: error.message
        });
    }
};

/**
 * Holt den Urlaubsanspruch eines Benutzers
 * GET /api/timetec/leave/balance/:userId
 */
const getLeaveBalance = async (req, res) => {
    const { userId } = req.params;
    const { year } = req.query;
    
    try {
        const user = await dbGet(
            'SELECT id, timetec_id FROM users WHERE id = ?',
            [userId]
        );
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }
        
        if (!timetecService.isConfigured()) {
            // Mock-Daten für Entwicklung
            return res.json({
                success: true,
                data: {
                    simulated: true,
                    totalDays: 30,
                    usedDays: 12,
                    remainingDays: 18,
                    starRewardBonusDays: 2
                },
                meta: { isMockData: true }
            });
        }
        
        if (!user.timetec_id) {
            return res.status(400).json({
                success: false,
                message: 'Benutzer hat keine TimeTec-ID'
            });
        }
        
        const balance = await timetecService.getLeaveBalance(
            user.timetec_id, 
            year || new Date().getFullYear()
        );
        
        res.json({
            success: true,
            data: balance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen des Urlaubsanspruchs',
            error: error.message
        });
    }
};

// ==========================================
// ABTEILUNGEN
// ==========================================

/**
 * Holt alle Abteilungen (oder Mock-Daten)
 * GET /api/timetec/departments
 */
const getDepartments = async (req, res) => {
    try {
        let departments;
        let isMockData = false;
        
        if (timetecService.isConfigured()) {
            departments = await timetecService.getDepartments();
        } else {
            departments = timetecService.getMockDepartments();
            isMockData = true;
        }
        
        res.json({
            success: true,
            data: departments,
            meta: { isMockData }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen der Abteilungen',
            error: error.message
        });
    }
};

/**
 * Synchronisiert Abteilungen von TimeTec als Praxen
 * POST /api/timetec/sync/departments
 */
const syncDepartments = async (req, res) => {
    const { dryRun = false } = req.body;
    
    try {
        let departments;
        let isMockData = false;
        
        if (timetecService.isConfigured()) {
            departments = await timetecService.getDepartments();
        } else {
            departments = timetecService.getMockDepartments();
            isMockData = true;
        }
        
        const result = {
            total: departments.length,
            created: 0,
            skipped: 0,
            dryRun,
            isMockData
        };
        
        for (const dept of departments) {
            const existing = await dbGet(
                'SELECT id FROM practices WHERE name = ?',
                [dept.name]
            );
            
            if (existing) {
                result.skipped++;
            } else {
                if (!dryRun) {
                    await dbRun(
                        'INSERT INTO practices (id, name, location) VALUES (?, ?, ?)',
                        [uuidv4(), dept.name, dept.location || '']
                    );
                }
                result.created++;
            }
        }
        
        res.json({
            success: true,
            message: dryRun 
                ? 'Simulation abgeschlossen'
                : 'Praxen-Synchronisation abgeschlossen',
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler bei der Abteilungs-Synchronisation',
            error: error.message
        });
    }
};

// ==========================================
// ANWESENHEIT (optional)
// ==========================================

/**
 * Holt Anwesenheitsdaten eines Benutzers
 * GET /api/timetec/attendance/:userId
 */
const getAttendance = async (req, res) => {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
        return res.status(400).json({
            success: false,
            message: 'startDate und endDate sind erforderlich (Format: YYYY-MM-DD)'
        });
    }
    
    try {
        const user = await dbGet(
            'SELECT id, timetec_id FROM users WHERE id = ?',
            [userId]
        );
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }
        
        if (!timetecService.isConfigured()) {
            // Mock-Daten
            return res.json({
                success: true,
                data: {
                    simulated: true,
                    records: [
                        { date: startDate, checkIn: '08:00', checkOut: '17:00', hoursWorked: 8 },
                        { date: endDate, checkIn: '08:30', checkOut: '17:30', hoursWorked: 8 }
                    ]
                },
                meta: { isMockData: true }
            });
        }
        
        if (!user.timetec_id) {
            return res.status(400).json({
                success: false,
                message: 'Benutzer hat keine TimeTec-ID'
            });
        }
        
        const attendance = await timetecService.getAttendance(
            user.timetec_id,
            startDate,
            endDate
        );
        
        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Fehler beim Abrufen der Anwesenheitsdaten',
            error: error.message
        });
    }
};

module.exports = {
    // Status
    getStatus,
    testConnection,
    
    // Mitarbeiter
    getEmployees,
    syncEmployees,
    
    // Urlaub
    getLeaveTypes,
    requestLeaveDay,
    getLeaveBalance,
    
    // Abteilungen
    getDepartments,
    syncDepartments,
    
    // Anwesenheit
    getAttendance
};
