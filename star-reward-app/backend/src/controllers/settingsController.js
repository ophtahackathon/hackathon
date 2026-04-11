/**
 * Settings Controller
 * Verwaltet App-Einstellungen (DSGVO, Compliance, Organisation)
 * Persistente Speicherung in SQLite app_settings Tabelle
 */
const { dbRun, dbGet, dbAll } = require('../models/database');
const { v4: uuidv4 } = require('uuid');

// Tabelle automatisch erstellen falls nicht vorhanden
const ensureTable = async () => {
  await dbRun(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      category TEXT DEFAULT 'general',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_by TEXT DEFAULT NULL
    )
  `);
  // Compliance-Checkliste Tabelle
  await dbRun(`
    CREATE TABLE IF NOT EXISTS compliance_checklist (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      detail TEXT DEFAULT '',
      status TEXT DEFAULT 'pending' CHECK(status IN ('done', 'pending', 'not_applicable')),
      resolved_at DATETIME DEFAULT NULL,
      resolved_by TEXT DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
};

// Sicherstellen, dass Tabelle existiert beim ersten Aufruf
let tableReady = false;
const init = async () => {
  if (!tableReady) {
    await ensureTable();
    await seedDefaults();
    tableReady = true;
  }
};

// Standard-Einstellungen einfügen
const seedDefaults = async () => {
  const defaults = {
    // Organisation
    'org_name': { value: '', category: 'organization' },
    'org_address': { value: '', category: 'organization' },
    'org_email': { value: '', category: 'organization' },
    'org_phone': { value: '', category: 'organization' },
    // Datenschutzbeauftragter
    'dpo_name': { value: '', category: 'dpo' },
    'dpo_email': { value: '', category: 'dpo' },
    'dpo_phone': { value: '', category: 'dpo' },
    // Auftragsverarbeitung
    'av_provider': { value: '', category: 'av' },
    'av_contract_date': { value: '', category: 'av' },
    'av_contract_status': { value: 'pending', category: 'av' },
    // Aufbewahrungsfristen
    'retention_user_data': { value: '365', category: 'retention' },
    'retention_audit_log': { value: '730', category: 'retention' },
    'retention_feedback': { value: '365', category: 'retention' },
  };

  for (const [key, { value, category }] of Object.entries(defaults)) {
    await dbRun(
      'INSERT OR IGNORE INTO app_settings (key, value, category) VALUES (?, ?, ?)',
      [key, value, category]
    );
  }

  // Standard compliance items
  const defaultItems = [
    { label: 'Datenschutzerklärung (Art. 13/14)', detail: 'Vollständige Datenschutzerklärung auf /privacy verfügbar', status: 'done' },
    { label: 'Einwilligungsmanagement (Art. 7)', detail: 'Consent-API implementiert unter /api/gdpr/consent', status: 'done' },
    { label: 'Recht auf Auskunft (Art. 15)', detail: 'Datenexport über /api/gdpr/export', status: 'done' },
    { label: 'Recht auf Löschung (Art. 17)', detail: 'Kontolöschung über /api/gdpr/account', status: 'done' },
    { label: 'Datenübertragbarkeit (Art. 20)', detail: 'JSON-Export aller Benutzerdaten', status: 'done' },
    { label: 'Privacy by Design (Art. 25)', detail: 'Passwort-Hashing, minimale Datenerhebung', status: 'done' },
    { label: 'Verarbeitungsverzeichnis (Art. 30)', detail: 'Dokumentiert in /docs/VERARBEITUNGSVERZEICHNIS.md', status: 'done' },
    { label: 'Technische Maßnahmen (Art. 32)', detail: 'Verschlüsselung, Rate-Limiting, Audit-Log', status: 'done' },
    { label: 'Audit-Protokollierung', detail: 'Alle sicherheitsrelevanten Aktionen werden protokolliert', status: 'done' },
    { label: 'Anonymes Feedback', detail: 'Feedback wird ohne Benutzer-ID gespeichert', status: 'done' },
    { label: 'Datenschutzbeauftragter (Art. 37)', detail: 'Benennung erforderlich bei >20 Mitarbeitern', status: 'pending' },
    { label: 'Auftragsverarbeitung (Art. 28)', detail: 'AV-Verträge mit Hosting-Provider abschließen', status: 'pending' },
  ];

  const count = await dbGet('SELECT COUNT(*) as c FROM compliance_checklist');
  if (count.c === 0) {
    for (const item of defaultItems) {
      await dbRun(
        'INSERT INTO compliance_checklist (id, label, detail, status) VALUES (?, ?, ?, ?)',
        [uuidv4(), item.label, item.detail, item.status]
      );
    }
  }
};

/**
 * GET /api/settings/public/privacy - Öffentliche Daten für Datenschutzerklärung (keine Auth nötig)
 */
exports.getPublicPrivacy = async (req, res) => {
  try {
    await init();
    const publicKeys = ['org_name', 'org_address', 'org_email', 'org_phone', 'dpo_name', 'dpo_email', 'dpo_phone'];
    const settings = await dbAll(
      `SELECT key, value FROM app_settings WHERE key IN (${publicKeys.map(() => '?').join(',')})`,
      publicKeys
    );
    const result = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Public privacy error:', error);
    res.status(500).json({ success: false, message: 'Fehler' });
  }
};

/**
 * GET /api/settings - Alle Einstellungen laden
 */
exports.getAll = async (req, res) => {
  try {
    await init();
    const settings = await dbAll('SELECT * FROM app_settings ORDER BY category, key');
    // Zu Object konvertieren
    const result = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Settings getAll error:', error);
    res.status(500).json({ success: false, message: 'Fehler beim Laden der Einstellungen' });
  }
};

/**
 * GET /api/settings/category/:category - Einstellungen nach Kategorie
 */
exports.getByCategory = async (req, res) => {
  try {
    await init();
    const { category } = req.params;
    const settings = await dbAll('SELECT * FROM app_settings WHERE category = ?', [category]);
    const result = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Fehler' });
  }
};

/**
 * PUT /api/settings - Einstellungen speichern (bulk update)
 */
exports.update = async (req, res) => {
  try {
    await init();
    const updates = req.body; // { key: value, key2: value2, ... }
    const userId = req.user.id;

    for (const [key, value] of Object.entries(updates)) {
      const existing = await dbGet('SELECT key FROM app_settings WHERE key = ?', [key]);
      if (existing) {
        await dbRun(
          'UPDATE app_settings SET value = ?, updated_at = CURRENT_TIMESTAMP, updated_by = ? WHERE key = ?',
          [String(value), userId, key]
        );
      } else {
        await dbRun(
          'INSERT INTO app_settings (key, value, category, updated_by) VALUES (?, ?, ?, ?)',
          [key, String(value), 'custom', userId]
        );
      }
    }

    // Auto-mark DSB compliance wenn DSB-Name gesetzt wird
    if (updates.dpo_name && updates.dpo_name.trim() !== '') {
      const dsbItem = await dbGet(
        "SELECT id FROM compliance_checklist WHERE label LIKE '%Datenschutzbeauftragter%' AND status = 'pending'"
      );
      if (dsbItem) {
        await dbRun(
          "UPDATE compliance_checklist SET status = 'done', resolved_at = CURRENT_TIMESTAMP, resolved_by = ? WHERE id = ?",
          [userId, dsbItem.id]
        );
      }
    }

    res.json({ success: true, message: 'Einstellungen gespeichert' });
  } catch (error) {
    console.error('Settings update error:', error);
    res.status(500).json({ success: false, message: 'Fehler beim Speichern' });
  }
};

/**
 * GET /api/settings/compliance - Compliance Checkliste laden
 */
exports.getCompliance = async (req, res) => {
  try {
    await init();
    const items = await dbAll('SELECT * FROM compliance_checklist ORDER BY created_at');
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Fehler' });
  }
};

/**
 * PUT /api/settings/compliance/:id - Compliance Item Status ändern
 */
exports.updateCompliance = async (req, res) => {
  try {
    await init();
    const { id } = req.params;
    const { status, detail } = req.body;
    const userId = req.user.id;

    const item = await dbGet('SELECT * FROM compliance_checklist WHERE id = ?', [id]);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Eintrag nicht gefunden' });
    }

    await dbRun(
      `UPDATE compliance_checklist SET status = ?, detail = COALESCE(?, detail), 
       resolved_at = CASE WHEN ? = 'done' THEN CURRENT_TIMESTAMP ELSE NULL END,
       resolved_by = CASE WHEN ? = 'done' THEN ? ELSE NULL END
       WHERE id = ?`,
      [status, detail || null, status, status, userId, id]
    );

    const updated = await dbGet('SELECT * FROM compliance_checklist WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Fehler' });
  }
};
