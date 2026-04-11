/**
 * TimeTec Cloud API Service
 * 
 * Dieser Service stellt die Verbindung zur TimeTec Cloud API her.
 * Dokumentation: https://www.timeteccloud.com/developer-program/timetec/
 * 
 * KONFIGURATION:
 * Setzen Sie die folgenden Umgebungsvariablen in .env:
 * - TIMETEC_API_URL: Die Basis-URL der TimeTec API (z.B. https://api.timeteccloud.com/api)
 * - TIMETEC_API_KEY: Ihr API-Schlüssel
 * - TIMETEC_COMPANY_ID: Ihre Firmen-ID
 * 
 * @module services/timetecService
 */

const axios = require('axios');

// TimeTec API Konfiguration aus Umgebungsvariablen
const TIMETEC_CONFIG = {
    baseURL: process.env.TIMETEC_API_URL || 'https://api.timeteccloud.com/api',
    apiKey: process.env.TIMETEC_API_KEY || '',
    companyId: process.env.TIMETEC_COMPANY_ID || '',
    timeout: parseInt(process.env.TIMETEC_TIMEOUT) || 30000
};

/**
 * Axios-Instanz für TimeTec API-Aufrufe
 */
const timetecClient = axios.create({
    baseURL: TIMETEC_CONFIG.baseURL,
    timeout: TIMETEC_CONFIG.timeout,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

/**
 * Request-Interceptor: API-Key und Company-ID hinzufügen
 */
timetecClient.interceptors.request.use((config) => {
    // API-Key im Header
    if (TIMETEC_CONFIG.apiKey) {
        config.headers['Authorization'] = `Bearer ${TIMETEC_CONFIG.apiKey}`;
    }
    
    // Company-ID als Parameter oder Header (je nach TimeTec-Anforderung)
    if (TIMETEC_CONFIG.companyId) {
        config.headers['X-Company-ID'] = TIMETEC_CONFIG.companyId;
    }
    
    return config;
}, (error) => {
    return Promise.reject(error);
});

/**
 * Response-Interceptor: Fehlerbehandlung
 */
timetecClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const customError = {
            message: error.response?.data?.message || error.message || 'TimeTec API Fehler',
            status: error.response?.status || 500,
            code: error.response?.data?.code || 'TIMETEC_ERROR'
        };
        console.error('❌ TimeTec API Fehler:', customError);
        return Promise.reject(customError);
    }
);

/**
 * Prüft ob die TimeTec-Integration konfiguriert ist
 * @returns {boolean}
 */
function isConfigured() {
    return !!(TIMETEC_CONFIG.apiKey && TIMETEC_CONFIG.companyId);
}

/**
 * Gibt den aktuellen Konfigurationsstatus zurück
 * @returns {Object}
 */
function getConfigStatus() {
    return {
        configured: isConfigured(),
        baseURL: TIMETEC_CONFIG.baseURL,
        hasApiKey: !!TIMETEC_CONFIG.apiKey,
        hasCompanyId: !!TIMETEC_CONFIG.companyId
    };
}

// ==========================================
// MITARBEITER-VERWALTUNG
// ==========================================

/**
 * Holt alle Mitarbeiter von TimeTec
 * @param {Object} options - Filter-Optionen
 * @param {number} options.page - Seitennummer
 * @param {number} options.limit - Anzahl pro Seite
 * @param {string} options.department - Abteilung filtern
 * @returns {Promise<Array>} Liste der Mitarbeiter
 */
async function getEmployees(options = {}) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/employee/list', {
            params: {
                page: options.page || 1,
                limit: options.limit || 100,
                department: options.department || undefined
            }
        });
        
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Holt einen einzelnen Mitarbeiter
 * @param {string} employeeId - TimeTec Mitarbeiter-ID
 * @returns {Promise<Object>} Mitarbeiterdaten
 */
async function getEmployeeById(employeeId) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get(`/employee/${employeeId}`);
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Sucht Mitarbeiter nach verschiedenen Kriterien
 * @param {Object} criteria - Suchkriterien
 * @param {string} criteria.name - Name (Teil-Suche)
 * @param {string} criteria.email - E-Mail
 * @param {string} criteria.employeeNo - Mitarbeiternummer
 * @returns {Promise<Array>} Gefundene Mitarbeiter
 */
async function searchEmployees(criteria) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/employee/search', {
            params: criteria
        });
        return response.data.data || response.data || [];
    } catch (error) {
        throw error;
    }
}

// ==========================================
// URLAUBS-/ABWESENHEITS-VERWALTUNG
// ==========================================

/**
 * Holt alle Urlaubstypen
 * @returns {Promise<Array>} Liste der Urlaubstypen
 */
async function getLeaveTypes() {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/leave/types');
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Holt den Urlaubsanspruch eines Mitarbeiters
 * @param {string} employeeId - TimeTec Mitarbeiter-ID
 * @param {number} year - Jahr (Standard: aktuelles Jahr)
 * @returns {Promise<Object>} Urlaubsanspruch-Daten
 */
async function getLeaveBalance(employeeId, year = new Date().getFullYear()) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get(`/leave/balance/${employeeId}`, {
            params: { year }
        });
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Beantragt Urlaub für einen Mitarbeiter
 * @param {Object} leaveRequest - Urlaubsantrag-Daten
 * @param {string} leaveRequest.employeeId - TimeTec Mitarbeiter-ID
 * @param {string} leaveRequest.leaveTypeId - Urlaubstyp-ID
 * @param {string} leaveRequest.startDate - Startdatum (YYYY-MM-DD)
 * @param {string} leaveRequest.endDate - Enddatum (YYYY-MM-DD)
 * @param {string} leaveRequest.reason - Grund
 * @param {number} leaveRequest.days - Anzahl Tage
 * @returns {Promise<Object>} Erstellter Urlaubsantrag
 */
async function requestLeave(leaveRequest) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.post('/leave/request', {
            employee_id: leaveRequest.employeeId,
            leave_type_id: leaveRequest.leaveTypeId,
            start_date: leaveRequest.startDate,
            end_date: leaveRequest.endDate,
            reason: leaveRequest.reason || 'StarReward Belohnung: Extra Urlaubstag',
            days: leaveRequest.days || 1,
            // Automatisch genehmigt da es eine Belohnung ist
            auto_approve: true,
            source: 'StarReward'
        });
        
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Storniert einen Urlaubsantrag
 * @param {string} leaveRequestId - Urlaubsantrag-ID
 * @returns {Promise<Object>} Stornierungsergebnis
 */
async function cancelLeaveRequest(leaveRequestId) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.delete(`/leave/request/${leaveRequestId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
}

// ==========================================
// ANWESENHEITS-/ZEITERFASSUNGS-DATEN
// ==========================================

/**
 * Holt Anwesenheitsdaten eines Mitarbeiters
 * @param {string} employeeId - TimeTec Mitarbeiter-ID
 * @param {string} startDate - Startdatum (YYYY-MM-DD)
 * @param {string} endDate - Enddatum (YYYY-MM-DD)
 * @returns {Promise<Array>} Anwesenheitsdaten
 */
async function getAttendance(employeeId, startDate, endDate) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/attendance/records', {
            params: {
                employee_id: employeeId,
                start_date: startDate,
                end_date: endDate
            }
        });
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

/**
 * Holt Anwesenheits-Zusammenfassung (für Dashboard)
 * @param {string} employeeId - TimeTec Mitarbeiter-ID
 * @param {string} month - Monat (YYYY-MM)
 * @returns {Promise<Object>} Zusammenfassung
 */
async function getAttendanceSummary(employeeId, month) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/attendance/summary', {
            params: {
                employee_id: employeeId,
                month: month
            }
        });
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

// ==========================================
// ABTEILUNGEN & STRUKTUR
// ==========================================

/**
 * Holt alle Abteilungen
 * @returns {Promise<Array>} Liste der Abteilungen
 */
async function getDepartments() {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    try {
        const response = await timetecClient.get('/organization/departments');
        return response.data.data || response.data;
    } catch (error) {
        throw error;
    }
}

// ==========================================
// SYNCHRONISATION MIT STARREWARD
// ==========================================

/**
 * Mappt TimeTec-Mitarbeiter auf StarReward-Benutzerformat
 * @param {Object} timetecEmployee - TimeTec Mitarbeiter-Objekt
 * @returns {Object} StarReward-kompatibles Benutzerobjekt
 */
function mapEmployeeToUser(timetecEmployee) {
    return {
        timetec_id: timetecEmployee.employee_id || timetecEmployee.id,
        email: timetecEmployee.email,
        first_name: timetecEmployee.first_name || timetecEmployee.name?.split(' ')[0] || '',
        last_name: timetecEmployee.last_name || timetecEmployee.name?.split(' ').slice(1).join(' ') || '',
        practice_name: timetecEmployee.department || timetecEmployee.branch || 'Hauptpraxis',
        practice_location: timetecEmployee.location || timetecEmployee.work_location || '',
        profile_image: timetecEmployee.photo_url || null,
        employee_no: timetecEmployee.employee_no || null
    };
}

/**
 * Synchronisiert Mitarbeiter von TimeTec nach StarReward
 * HINWEIS: Diese Methode muss mit dem StarReward-User-Model verknüpft werden
 * 
 * @param {Function} upsertUserCallback - Callback-Funktion zum Erstellen/Aktualisieren von Benutzern
 * @returns {Promise<Object>} Synchronisationsergebnis
 */
async function syncEmployeesToStarReward(upsertUserCallback) {
    if (!isConfigured()) {
        throw { message: 'TimeTec ist nicht konfiguriert', code: 'NOT_CONFIGURED' };
    }
    
    const result = {
        total: 0,
        created: 0,
        updated: 0,
        failed: 0,
        errors: []
    };
    
    try {
        // Alle Mitarbeiter von TimeTec holen
        const employees = await getEmployees({ limit: 1000 });
        result.total = employees.length;
        
        for (const employee of employees) {
            try {
                const userData = mapEmployeeToUser(employee);
                
                if (userData.email) {
                    const wasCreated = await upsertUserCallback(userData);
                    if (wasCreated) {
                        result.created++;
                    } else {
                        result.updated++;
                    }
                }
            } catch (err) {
                result.failed++;
                result.errors.push({
                    employee: employee.employee_id,
                    error: err.message
                });
            }
        }
        
        return result;
    } catch (error) {
        throw error;
    }
}

// ==========================================
// MOCK-DATEN FÜR ENTWICKLUNG
// ==========================================

/**
 * Gibt Mock-Daten zurück wenn TimeTec nicht konfiguriert ist
 * Nützlich für Entwicklung und Tests
 */
const mockData = {
    employees: [
        {
            employee_id: 'TT001',
            email: 'max.mustermann@praxis.de',
            first_name: 'Max',
            last_name: 'Mustermann',
            department: 'Hauptpraxis Dr. Jerrentrup',
            location: 'Marburg',
            employee_no: 'EMP001'
        },
        {
            employee_id: 'TT002',
            email: 'anna.schmidt@praxis.de',
            first_name: 'Anna',
            last_name: 'Schmidt',
            department: 'Zweigpraxis Nord',
            location: 'Gießen',
            employee_no: 'EMP002'
        },
        {
            employee_id: 'TT003',
            email: 'peter.mueller@praxis.de',
            first_name: 'Peter',
            last_name: 'Müller',
            department: 'Zweigpraxis Süd',
            location: 'Frankfurt',
            employee_no: 'EMP003'
        }
    ],
    leaveTypes: [
        { id: 'LT001', name: 'Urlaub', days_per_year: 30, color: '#4CAF50' },
        { id: 'LT002', name: 'Krankheit', days_per_year: null, color: '#F44336' },
        { id: 'LT003', name: 'Sonderurlaub', days_per_year: 5, color: '#2196F3' },
        { id: 'LT004', name: 'StarReward Bonus', days_per_year: null, color: '#FFD700' }
    ],
    departments: [
        { id: 'D001', name: 'Hauptpraxis Dr. Jerrentrup', location: 'Marburg' },
        { id: 'D002', name: 'Zweigpraxis Nord', location: 'Gießen' },
        { id: 'D003', name: 'Zweigpraxis Süd', location: 'Frankfurt' }
    ]
};

/**
 * Holt Mock-Mitarbeiter (für Entwicklung ohne API-Zugang)
 */
function getMockEmployees() {
    return mockData.employees;
}

/**
 * Holt Mock-Urlaubstypen (für Entwicklung ohne API-Zugang)
 */
function getMockLeaveTypes() {
    return mockData.leaveTypes;
}

/**
 * Holt Mock-Abteilungen (für Entwicklung ohne API-Zugang)
 */
function getMockDepartments() {
    return mockData.departments;
}

module.exports = {
    // Konfiguration
    isConfigured,
    getConfigStatus,
    
    // Mitarbeiter
    getEmployees,
    getEmployeeById,
    searchEmployees,
    
    // Urlaub
    getLeaveTypes,
    getLeaveBalance,
    requestLeave,
    cancelLeaveRequest,
    
    // Anwesenheit
    getAttendance,
    getAttendanceSummary,
    
    // Organisation
    getDepartments,
    
    // Synchronisation
    mapEmployeeToUser,
    syncEmployeesToStarReward,
    
    // Mock-Daten für Entwicklung
    getMockEmployees,
    getMockLeaveTypes,
    getMockDepartments
};
