/**
 * Datenbank-Initialisierungsskript
 * 
 * Erstellt alle notwendigen Tabellen und fügt Standarddaten ein.
 * Führe dieses Skript mit `npm run init-db` aus.
 * 
 * @module utils/initDatabase
 */

const { dbRun, dbGet, closeDatabase } = require('../models/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

/**
 * SQL-Statements zum Erstellen der Tabellen
 */
const createTablesSQL = `
-- Benutzer-Tabelle
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    profile_image TEXT DEFAULT NULL,
    bio TEXT DEFAULT '',
    practice_name TEXT NOT NULL,
    practice_location TEXT NOT NULL,
    role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin', 'dpo')),
    stars_received INTEGER DEFAULT 0,
    stars_given_this_month INTEGER DEFAULT 0,
    stars_available INTEGER DEFAULT 10,
    last_star_reset DATE DEFAULT (date('now')),
    timetec_id TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sterne-Transaktionen (Lob vergeben)
CREATE TABLE IF NOT EXISTS star_transactions (
    id TEXT PRIMARY KEY,
    from_user_id TEXT NOT NULL,
    to_user_id TEXT NOT NULL,
    stars INTEGER NOT NULL CHECK(stars > 0 AND stars <= 10),
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Belohnungen im Katalog
CREATE TABLE IF NOT EXISTS rewards (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    star_cost INTEGER NOT NULL CHECK(star_cost >= 0),
    image TEXT DEFAULT NULL,
    is_purchasable INTEGER DEFAULT 1,
    is_automatic INTEGER DEFAULT 0,
    automatic_threshold INTEGER DEFAULT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Eingelöste Belohnungen
CREATE TABLE IF NOT EXISTS redeemed_rewards (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    reward_id TEXT NOT NULL,
    stars_spent INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'delivered', 'rejected')),
    redeemed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE
);

-- Digitale Grußkarten (automatisch versandt)
CREATE TABLE IF NOT EXISTS greeting_cards (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    milestone INTEGER NOT NULL,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Anonymes Feedback
CREATE TABLE IF NOT EXISTS anonymous_feedback (
    id TEXT PRIMARY KEY,
    category TEXT DEFAULT 'general',
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Praxen/Standorte
CREATE TABLE IF NOT EXISTS practices (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    location TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- GDPR: Einwilligungs-Tracking (Art. 7 DSGVO)
CREATE TABLE IF NOT EXISTS user_consents (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    consent_type TEXT NOT NULL,
    consent_version TEXT DEFAULT '1.0',
    granted INTEGER DEFAULT 1,
    granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME DEFAULT NULL,
    ip_address TEXT DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- GDPR: Audit-Log (Art. 5 Abs. 2 / Art. 30 DSGVO)
CREATE TABLE IF NOT EXISTS audit_log (
    id TEXT PRIMARY KEY,
    user_id TEXT DEFAULT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT DEFAULT NULL,
    details TEXT DEFAULT NULL,
    ip_address TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- GDPR: Sicherheitsereignisse (Art. 33/34 DSGVO)
CREATE TABLE IF NOT EXISTS security_events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    severity TEXT DEFAULT 'info' CHECK(severity IN ('info', 'warning', 'critical')),
    details TEXT DEFAULT NULL,
    ip_address TEXT DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- GDPR: Datenlöschungsanfragen (Art. 17 DSGVO)
CREATE TABLE IF NOT EXISTS deletion_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'completed', 'rejected')),
    requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indizes für bessere Performance
CREATE INDEX IF NOT EXISTS idx_star_transactions_to_user ON star_transactions(to_user_id);
CREATE INDEX IF NOT EXISTS idx_star_transactions_from_user ON star_transactions(from_user_id);
CREATE INDEX IF NOT EXISTS idx_star_transactions_created ON star_transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_users_practice ON users(practice_name);
CREATE INDEX IF NOT EXISTS idx_redeemed_rewards_user ON redeemed_rewards(user_id);
CREATE INDEX IF NOT EXISTS idx_redeemed_rewards_status ON redeemed_rewards(status);
CREATE INDEX IF NOT EXISTS idx_audit_log_user ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created ON audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_created ON security_events(created_at);
CREATE INDEX IF NOT EXISTS idx_user_consents_user ON user_consents(user_id);
`;

/**
 * Standard-Belohnungen
 */
const defaultRewards = [
    {
        name: 'Digitale Grußkarte',
        description: 'Eine personalisierte digitale Grußkarte als Anerkennung für deine Leistungen. Wird automatisch bei 20 erhaltenen Sternen versandt.',
        star_cost: 0,
        is_purchasable: 0,
        is_automatic: 1,
        automatic_threshold: 20,
        image: '/images/rewards/greeting-card.png'
    },
    {
        name: 'Extra Urlaubstag',
        description: 'Genieße einen zusätzlichen freien Tag! Perfekt für eine verlängertes Wochenende oder einen persönlichen Tag.',
        star_cost: 100,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/vacation.png'
    },
    {
        name: 'Monetäre Belohnung (50€)',
        description: 'Eine Auszahlung von 50€ als Anerkennung für deine herausragenden Leistungen.',
        star_cost: 50,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/money.png'
    },
    {
        name: 'Restaurant-Gutschein',
        description: 'Ein Gutschein im Wert von 25€ für ein Restaurant deiner Wahl. Gönne dir ein leckeres Essen!',
        star_cost: 25,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/restaurant.png'
    },
    {
        name: 'Weiterbildungsgutschein',
        description: 'Investiere in deine Zukunft! Ein Gutschein für eine Weiterbildung, Kurs oder Fachbuch deiner Wahl.',
        star_cost: 80,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/education.png'
    },
    {
        name: 'Wellness & Massage',
        description: 'Entspanne dich mit einer wohltuenden Massage oder einem Wellness-Gutschein.',
        star_cost: 60,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/wellness.png'
    },
    {
        name: 'Überraschungspaket',
        description: 'Lass dich überraschen! Ein liebevoll zusammengestelltes Paket mit tollen Goodies wartet auf dich.',
        star_cost: 40,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/surprise.png'
    },
    {
        name: 'Home-Office Tag',
        description: 'Arbeite einen Tag von zu Hause aus - flexibel und nach deinen Bedürfnissen.',
        star_cost: 30,
        is_purchasable: 1,
        is_automatic: 0,
        image: '/images/rewards/homeoffice.png'
    }
];

/**
 * Standard-Praxen
 */
const defaultPractices = [
    { name: 'Hauptpraxis Dr. Jerrentrup', location: 'Marburg' },
    { name: 'Zweigpraxis Nord', location: 'Gießen' },
    { name: 'Zweigpraxis Süd', location: 'Frankfurt' }
];

/**
 * Initialisiert die Datenbank mit allen Tabellen und Standarddaten
 */
async function initializeDatabase() {
    console.log('🚀 Starte Datenbank-Initialisierung...\n');

    try {
        // Tabellen erstellen
        console.log('📋 Erstelle Tabellen...');
        const statements = createTablesSQL.split(';').filter(s => s.trim());
        for (const statement of statements) {
            if (statement.trim()) {
                await dbRun(statement);
            }
        }
        console.log('✅ Tabellen erfolgreich erstellt\n');

        // Praxen einfügen
        console.log('🏥 Füge Praxen ein...');
        for (const practice of defaultPractices) {
            const existing = await dbGet('SELECT id FROM practices WHERE name = ?', [practice.name]);
            if (!existing) {
                await dbRun(
                    'INSERT INTO practices (id, name, location) VALUES (?, ?, ?)',
                    [uuidv4(), practice.name, practice.location]
                );
                console.log(`   ✅ Praxis hinzugefügt: ${practice.name}`);
            } else {
                console.log(`   ⏭️  Praxis existiert bereits: ${practice.name}`);
            }
        }
        console.log('');

        // Belohnungen einfügen
        console.log('🎁 Füge Belohnungen ein...');
        for (const reward of defaultRewards) {
            const existing = await dbGet('SELECT id FROM rewards WHERE name = ?', [reward.name]);
            if (!existing) {
                await dbRun(
                    `INSERT INTO rewards (id, name, description, star_cost, image, is_purchasable, is_automatic, automatic_threshold) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                    [uuidv4(), reward.name, reward.description, reward.star_cost, reward.image, 
                     reward.is_purchasable, reward.is_automatic, reward.automatic_threshold]
                );
                console.log(`   ✅ Belohnung hinzugefügt: ${reward.name}`);
            } else {
                console.log(`   ⏭️  Belohnung existiert bereits: ${reward.name}`);
            }
        }
        console.log('');

        // Admin-Benutzer erstellen
        console.log('👤 Erstelle Admin-Benutzer...');
        const adminEmail = process.env.ADMIN_EMAIL || 'jan.jerrentrup@praxis.de';
        const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!Sicher';
        
        const existingAdmin = await dbGet('SELECT id FROM users WHERE email = ?', [adminEmail]);
        if (!existingAdmin) {
            const passwordHash = await bcrypt.hash(adminPassword, 12);
            await dbRun(
                `INSERT INTO users (id, email, password_hash, first_name, last_name, practice_name, practice_location, role, stars_available) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [uuidv4(), adminEmail, passwordHash, 'Dr. Med. Jan', 'Jerrentrup', 
                 'Hauptpraxis Dr. Jerrentrup', 'Marburg', 'admin', 10]
            );
            console.log(`   ✅ Admin erstellt: ${adminEmail}`);
            console.log(`   ⚠️  Standard-Passwort: ${adminPassword}`);
            console.log('   🔒 WICHTIG: Bitte Passwort nach dem ersten Login ändern!\n');
        } else {
            console.log(`   ⏭️  Admin existiert bereits: ${adminEmail}\n`);
        }

        // Test-Benutzer erstellen
        console.log('👤 Erstelle Test-Benutzer...');
        const testEmail = 'test@test.de';
        const testPassword = 'test123';
        
        const existingTestUser = await dbGet('SELECT id FROM users WHERE email = ?', [testEmail]);
        if (!existingTestUser) {
            const testPasswordHash = await bcrypt.hash(testPassword, 12);
            await dbRun(
                `INSERT INTO users (id, email, password_hash, first_name, last_name, practice_name, practice_location, role, stars_available, stars_received) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [uuidv4(), testEmail, testPasswordHash, 'Test', 'Benutzer', 
                 'Hauptpraxis Dr. Jerrentrup', 'Marburg', 'user', 10, 25]
            );
            console.log(`   ✅ Test-Benutzer erstellt: ${testEmail}`);
            console.log(`   ⚠️  Passwort: ${testPassword}\n`);
        } else {
            console.log(`   ⏭️  Test-Benutzer existiert bereits: ${testEmail}\n`);
        }

        console.log('🎉 Datenbank-Initialisierung abgeschlossen!\n');

    } catch (error) {
        console.error('❌ Fehler bei der Datenbank-Initialisierung:', error);
        throw error;
    } finally {
        await closeDatabase();
    }
}

// Skript ausführen wenn direkt aufgerufen
if (require.main === module) {
    initializeDatabase()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

module.exports = { initializeDatabase };
