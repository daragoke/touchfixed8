const Database = require("better-sqlite3");
const path = require("path");
const db = new Database(path.join(__dirname, "touchd.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, role TEXT NOT NULL, pin_hash TEXT NOT NULL,
    start_date TEXT, created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS monthly_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    month TEXT NOT NULL, scores_json TEXT NOT NULL DEFAULT '{}',
    disqualified INTEGER NOT NULL DEFAULT 0, note TEXT DEFAULT '',
    bonus_override INTEGER, updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(staff_id, month)
  );
  CREATE TABLE IF NOT EXISTS daily_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    date TEXT NOT NULL, score REAL NOT NULL DEFAULT 0,
    overtime_minutes INTEGER NOT NULL DEFAULT 0,
    revenue INTEGER NOT NULL DEFAULT 0, clients_served INTEGER NOT NULL DEFAULT 0,
    new_clients INTEGER NOT NULL DEFAULT 0, returning_clients INTEGER NOT NULL DEFAULT 0,
    clients_rebooked INTEGER NOT NULL DEFAULT 0, no_shows INTEGER NOT NULL DEFAULT 0,
    retail_sales INTEGER NOT NULL DEFAULT 0, redos INTEGER NOT NULL DEFAULT 0,
    photos_taken INTEGER NOT NULL DEFAULT 0, wigs_added INTEGER NOT NULL DEFAULT 0,
    inquiries INTEGER NOT NULL DEFAULT 0, inquiries_converted INTEGER NOT NULL DEFAULT 0,
    reviews_received INTEGER NOT NULL DEFAULT 0, review_score_avg REAL NOT NULL DEFAULT 0,
    complaints INTEGER NOT NULL DEFAULT 0, scores_json TEXT NOT NULL DEFAULT '{}',
    note TEXT DEFAULT '', created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(staff_id, date)
  );
  CREATE TABLE IF NOT EXISTS staff_targets (
    staff_id INTEGER PRIMARY KEY REFERENCES staff(id) ON DELETE CASCADE,
    monthly_revenue_target INTEGER NOT NULL DEFAULT 0,
    daily_capacity INTEGER NOT NULL DEFAULT 8,
    rebooking_target REAL NOT NULL DEFAULT 70,
    monthly_salary INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL,
    admin_role TEXT NOT NULL DEFAULT 'ops_manager',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS pips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    start_date TEXT NOT NULL, reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active', end_date TEXT,
    outcome_note TEXT DEFAULT '', created_by TEXT DEFAULT 'admin',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS pip_checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pip_id INTEGER NOT NULL REFERENCES pips(id) ON DELETE CASCADE,
    date TEXT NOT NULL, score REAL, note TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL, client_name TEXT DEFAULT 'Anonymous',
    staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    description TEXT NOT NULL, severity TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'open', resolution TEXT DEFAULT '',
    resolved_at TEXT, created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS coaching_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    date TEXT NOT NULL, note TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'general', created_by TEXT DEFAULT 'admin',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS attendance_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    date TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'present',
    minutes_late INTEGER DEFAULT 0, note TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(staff_id, date)
  );
  CREATE TABLE IF NOT EXISTS career_path_levels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track TEXT NOT NULL, level_order INTEGER NOT NULL,
    level_id TEXT NOT NULL, title TEXT NOT NULL,
    min_salary INTEGER NOT NULL DEFAULT 0, max_salary INTEGER,
    benefits TEXT NOT NULL DEFAULT '', badge TEXT DEFAULT '',
    updated_at TEXT DEFAULT (datetime('now')),
    UNIQUE(track, level_order)
  );
  CREATE TABLE IF NOT EXISTS salary_deductions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    month TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0,
    reason TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS promotions_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    from_role TEXT NOT NULL, to_role TEXT NOT NULL,
    from_label TEXT DEFAULT '', to_label TEXT DEFAULT '',
    approved_by TEXT DEFAULT 'admin', notes TEXT DEFAULT '',
    promoted_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS staff_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    subject TEXT NOT NULL, body TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'message', status TEXT NOT NULL DEFAULT 'unread',
    admin_reply TEXT DEFAULT '', replied_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER REFERENCES staff(id) ON DELETE CASCADE,
    admin_only INTEGER NOT NULL DEFAULT 0,
    type TEXT NOT NULL DEFAULT 'info',
    title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '',
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS inventory_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'General',
    unit TEXT NOT NULL DEFAULT 'units',
    current_stock REAL NOT NULL DEFAULT 0,
    min_stock REAL NOT NULL DEFAULT 5,
    cost_per_unit REAL NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS inventory_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
    date TEXT NOT NULL, quantity REAL NOT NULL DEFAULT 0,
    staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    service_type TEXT DEFAULT '', note TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS inventory_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
    quantity_ordered REAL NOT NULL DEFAULT 0,
    quantity_received REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    ordered_at TEXT DEFAULT (datetime('now')),
    received_at TEXT, note TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS inventory_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    item_id INTEGER REFERENCES inventory_items(id) ON DELETE SET NULL,
    name TEXT, category TEXT, unit TEXT,
    current_stock REAL, min_stock REAL, cost_per_unit REAL,
    status TEXT NOT NULL DEFAULT 'pending',
    reason TEXT DEFAULT '',
    reviewed_by TEXT, reviewed_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS client_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    date TEXT NOT NULL, client_name TEXT DEFAULT 'Anonymous',
    rating INTEGER NOT NULL DEFAULT 5, comment TEXT DEFAULT '',
    source TEXT NOT NULL DEFAULT 'form',
    created_at TEXT DEFAULT (datetime('now'))
  );
`;
db.exec(SCHEMA);

// Safe migrations for existing databases
[
  "ALTER TABLE staff ADD COLUMN start_date TEXT",
  "ALTER TABLE daily_entries ADD COLUMN scores_json TEXT NOT NULL DEFAULT '{}'",
  "ALTER TABLE monthly_scores ADD COLUMN bonus_override INTEGER",
  "ALTER TABLE staff_targets ADD COLUMN monthly_salary INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE staff_messages ADD COLUMN sender TEXT NOT NULL DEFAULT 'staff'",
].forEach(sql => { try { db.exec(sql); } catch(e) {} });

try { db.exec("DROP TABLE IF EXISTS career_paths"); } catch(e) {}

module.exports = db;
