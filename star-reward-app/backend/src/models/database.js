/**
 * Datenbank-Konfiguration und Verbindung
 * 
 * Dieses Modul stellt die SQLite-Datenbankverbindung her und
 * exportiert Hilfsfunktionen für Datenbankoperationen.
 * 
 * @module models/database
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
require('dotenv').config();

// Datenbankpfad aus Umgebungsvariablen oder Standard
const DB_PATH = process.env.DATABASE_PATH || './database.sqlite';
const absoluteDbPath = path.resolve(__dirname, '../../', DB_PATH);

// Singleton-Instanz der Datenbankverbindung
let db = null;

/**
 * Erstellt oder gibt die bestehende Datenbankverbindung zurück
 * @returns {sqlite3.Database} Die Datenbankverbindung
 */
function getDatabase() {
    if (!db) {
        db = new sqlite3.Database(absoluteDbPath, (err) => {
            if (err) {
                console.error('❌ Fehler beim Verbinden zur Datenbank:', err.message);
                throw err;
            }
            console.log('✅ Verbunden mit SQLite Datenbank');
        });

        // Aktiviere Foreign Keys für Datenintegrität
        db.run('PRAGMA foreign_keys = ON');
    }
    return db;
}

/**
 * Führt eine SQL-Abfrage aus und gibt alle Ergebnisse zurück
 * @param {string} sql - Die SQL-Abfrage
 * @param {Array} params - Parameter für prepared statement
 * @returns {Promise<Array>} Array mit allen Ergebniszeilen
 */
function dbAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDatabase().all(sql, params, (err, rows) => {
            if (err) {
                console.error('❌ DB Query Error:', err.message);
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

/**
 * Führt eine SQL-Abfrage aus und gibt die erste Zeile zurück
 * @param {string} sql - Die SQL-Abfrage
 * @param {Array} params - Parameter für prepared statement
 * @returns {Promise<Object|undefined>} Die erste Ergebniszeile oder undefined
 */
function dbGet(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDatabase().get(sql, params, (err, row) => {
            if (err) {
                console.error('❌ DB Query Error:', err.message);
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

/**
 * Führt eine SQL-Abfrage aus (INSERT, UPDATE, DELETE)
 * @param {string} sql - Die SQL-Abfrage
 * @param {Array} params - Parameter für prepared statement
 * @returns {Promise<{lastID: number, changes: number}>} Ergebnis mit lastID und Änderungsanzahl
 */
function dbRun(sql, params = []) {
    return new Promise((resolve, reject) => {
        getDatabase().run(sql, params, function(err) {
            if (err) {
                console.error('❌ DB Run Error:', err.message);
                reject(err);
            } else {
                resolve({ lastID: this.lastID, changes: this.changes });
            }
        });
    });
}

/**
 * Schließt die Datenbankverbindung
 * @returns {Promise<void>}
 */
function closeDatabase() {
    return new Promise((resolve, reject) => {
        if (db) {
            db.close((err) => {
                if (err) {
                    reject(err);
                } else {
                    db = null;
                    console.log('✅ Datenbankverbindung geschlossen');
                    resolve();
                }
            });
        } else {
            resolve();
        }
    });
}

module.exports = {
    getDatabase,
    dbAll,
    dbGet,
    dbRun,
    closeDatabase
};
