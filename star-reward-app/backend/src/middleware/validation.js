/**
 * Validierungs-Middleware
 * 
 * Stellt Validierungsregeln für verschiedene Endpunkte bereit.
 * Verwendet express-validator für robuste Eingabevalidierung.
 * 
 * @module middleware/validation
 */

const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware: Verarbeitet Validierungsergebnisse
 * @param {Object} req - Express Request
 * @param {Object} res - Express Response
 * @param {Function} next - Next Middleware
 */
function handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validierungsfehler',
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }
    next();
}

/**
 * Validierungsregeln für Benutzerregistrierung
 */
const registerValidation = [
    body('email')
        .isEmail()
        .withMessage('Bitte geben Sie eine gültige E-Mail-Adresse ein.')
        .normalizeEmail()
        .isLength({ max: 255 })
        .withMessage('E-Mail darf maximal 255 Zeichen lang sein.'),
    
    body('password')
        .isLength({ min: 8 })
        .withMessage('Passwort muss mindestens 8 Zeichen lang sein.')
        .matches(/[A-Z]/)
        .withMessage('Passwort muss mindestens einen Großbuchstaben enthalten.')
        .matches(/[a-z]/)
        .withMessage('Passwort muss mindestens einen Kleinbuchstaben enthalten.')
        .matches(/[0-9]/)
        .withMessage('Passwort muss mindestens eine Zahl enthalten.')
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage('Passwort muss mindestens ein Sonderzeichen enthalten.'),
    
    body('firstName')
        .trim()
        .notEmpty()
        .withMessage('Vorname ist erforderlich.')
        .isLength({ min: 2, max: 50 })
        .withMessage('Vorname muss zwischen 2 und 50 Zeichen lang sein.')
        .matches(/^[\p{L}\s-]+$/u)
        .withMessage('Vorname darf nur Buchstaben, Leerzeichen und Bindestriche enthalten.'),
    
    body('lastName')
        .trim()
        .notEmpty()
        .withMessage('Nachname ist erforderlich.')
        .isLength({ min: 2, max: 50 })
        .withMessage('Nachname muss zwischen 2 und 50 Zeichen lang sein.')
        .matches(/^[\p{L}\s-]+$/u)
        .withMessage('Nachname darf nur Buchstaben, Leerzeichen und Bindestriche enthalten.'),
    
    body('practiceName')
        .trim()
        .notEmpty()
        .withMessage('Praxisname ist erforderlich.')
        .isLength({ max: 100 })
        .withMessage('Praxisname darf maximal 100 Zeichen lang sein.'),
    
    body('practiceLocation')
        .trim()
        .notEmpty()
        .withMessage('Standort ist erforderlich.')
        .isLength({ max: 100 })
        .withMessage('Standort darf maximal 100 Zeichen lang sein.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Login
 */
const loginValidation = [
    body('email')
        .isEmail()
        .withMessage('Bitte geben Sie eine gültige E-Mail-Adresse ein.')
        .normalizeEmail(),
    
    body('password')
        .notEmpty()
        .withMessage('Passwort ist erforderlich.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Sterne vergeben
 */
const giveStarsValidation = [
    body('toUserId')
        .notEmpty()
        .withMessage('Empfänger ist erforderlich.')
        .isUUID()
        .withMessage('Ungültige Benutzer-ID.'),
    
    body('stars')
        .isInt({ min: 1, max: 10 })
        .withMessage('Anzahl der Sterne muss zwischen 1 und 10 liegen.'),
    
    body('message')
        .trim()
        .notEmpty()
        .withMessage('Eine Begründung für das Lob ist erforderlich.')
        .isLength({ min: 10, max: 500 })
        .withMessage('Die Begründung muss zwischen 10 und 500 Zeichen lang sein.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Profil-Update
 */
const updateProfileValidation = [
    body('firstName')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Vorname muss zwischen 2 und 50 Zeichen lang sein.')
        .matches(/^[\p{L}\s-]+$/u)
        .withMessage('Vorname darf nur Buchstaben, Leerzeichen und Bindestriche enthalten.'),
    
    body('lastName')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Nachname muss zwischen 2 und 50 Zeichen lang sein.')
        .matches(/^[\p{L}\s-]+$/u)
        .withMessage('Nachname darf nur Buchstaben, Leerzeichen und Bindestriche enthalten.'),
    
    body('bio')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ max: 500 })
        .withMessage('Bio darf maximal 500 Zeichen lang sein.'),
    
    body('practiceName')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ max: 100 })
        .withMessage('Praxisname darf maximal 100 Zeichen lang sein.'),
    
    body('practiceLocation')
        .optional({ values: 'falsy' })
        .trim()
        .isLength({ max: 100 })
        .withMessage('Standort darf maximal 100 Zeichen lang sein.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Belohnung erstellen (Admin)
 */
const createRewardValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Name ist erforderlich.')
        .isLength({ min: 3, max: 100 })
        .withMessage('Name muss zwischen 3 und 100 Zeichen lang sein.'),
    
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Beschreibung ist erforderlich.')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Beschreibung muss zwischen 10 und 1000 Zeichen lang sein.'),
    
    body('starCost')
        .isInt({ min: 0, max: 1000 })
        .withMessage('Kosten müssen zwischen 0 und 1000 Sternen liegen.'),
    
    body('isPurchasable')
        .optional()
        .isBoolean()
        .withMessage('isPurchasable muss ein Boolean sein.'),
    
    body('isAutomatic')
        .optional()
        .isBoolean()
        .withMessage('isAutomatic muss ein Boolean sein.'),
    
    body('automaticThreshold')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Schwellenwert muss eine positive Zahl sein.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für anonymes Feedback
 */
const feedbackValidation = [
    body('message')
        .trim()
        .notEmpty()
        .withMessage('Feedback-Nachricht ist erforderlich.')
        .isLength({ min: 10, max: 2000 })
        .withMessage('Feedback muss zwischen 10 und 2000 Zeichen lang sein.'),
    
    body('category')
        .optional()
        .trim()
        .isIn(['general', 'suggestion', 'complaint', 'praise', 'other'])
        .withMessage('Ungültige Kategorie.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Belohnung einlösen
 */
const redeemRewardValidation = [
    body('rewardId')
        .notEmpty()
        .withMessage('Belohnung ist erforderlich.')
        .isUUID()
        .withMessage('Ungültige Belohnungs-ID.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für UUID-Parameter
 */
const uuidParamValidation = [
    param('id')
        .isUUID()
        .withMessage('Ungültige ID.'),
    
    handleValidationErrors
];

/**
 * Validierungsregeln für Passwort ändern
 */
const changePasswordValidation = [
    body('currentPassword')
        .notEmpty()
        .withMessage('Aktuelles Passwort ist erforderlich.'),
    
    body('newPassword')
        .isLength({ min: 8 })
        .withMessage('Neues Passwort muss mindestens 8 Zeichen lang sein.')
        .matches(/[A-Z]/)
        .withMessage('Neues Passwort muss mindestens einen Großbuchstaben enthalten.')
        .matches(/[a-z]/)
        .withMessage('Neues Passwort muss mindestens einen Kleinbuchstaben enthalten.')
        .matches(/[0-9]/)
        .withMessage('Neues Passwort muss mindestens eine Zahl enthalten.')
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage('Neues Passwort muss mindestens ein Sonderzeichen enthalten.'),
    
    handleValidationErrors
];

module.exports = {
    handleValidationErrors,
    registerValidation,
    loginValidation,
    giveStarsValidation,
    updateProfileValidation,
    createRewardValidation,
    feedbackValidation,
    redeemRewardValidation,
    uuidParamValidation,
    changePasswordValidation
};
