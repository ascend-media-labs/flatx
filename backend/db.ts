import crypto from 'node:crypto';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import { DEMO_LISTINGS } from '../frontend/src/data/listings';
import { FAQ_ITEMS, PRICING_PLANS, TESTIMONIALS } from '../frontend/src/data/content';

export const DB_CONFIG = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD ?? '',
  database: process.env.MYSQL_DATABASE || 'flatx_db',
};

const SAFE_IDENT_RE = /^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/;

export function assertValidIdentifier(name: string, kind = 'identifier'): string {
  if (!SAFE_IDENT_RE.test(name)) {
    throw new Error(
      `Invalid ${kind} "${name}". Use letters, numbers, and underscores only (starting with a letter or _).`
    );
  }
  return name;
}

const ALLOWED_COLUMN_TYPES: Record<string, string> = {
  VARCHAR: 'VARCHAR(255)',
  TEXT: 'TEXT',
  INT: 'INT',
  BIGINT: 'BIGINT',
  DECIMAL: 'DECIMAL(12,2)',
  BOOLEAN: 'TINYINT(1)',
  DATE: 'DATE',
  DATETIME: 'DATETIME',
  JSON: 'JSON',
};

export function resolveSqlType(inputType: string): string {
  const upper = (inputType || 'VARCHAR').trim().toUpperCase();
  if (ALLOWED_COLUMN_TYPES[upper]) return ALLOWED_COLUMN_TYPES[upper];
  if (/^VARCHAR\(\d{1,4}\)$/.test(upper)) return upper;
  if (/^DECIMAL\(\d{1,2},\d{1,2}\)$/.test(upper)) return upper;
  return 'VARCHAR(255)';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password,
      database: DB_CONFIG.database,
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: false,
    });
  }
  return pool;
}

interface ColumnSpec {
  name: string;
  definition: string;
}

const CORE_SCHEMA: Record<string, ColumnSpec[]> = {
  admin_users: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'email', definition: 'VARCHAR(190) NOT NULL UNIQUE' },
    { name: 'password_hash', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'name', definition: "VARCHAR(120) NOT NULL DEFAULT 'FlatX Admin'" },
    { name: 'role', definition: "VARCHAR(50) NOT NULL DEFAULT 'superadmin'" },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  listings: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'slug_id', definition: 'VARCHAR(64) NULL' },
    { name: 'title', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'locality', definition: 'VARCHAR(120) NOT NULL' },
    { name: 'city', definition: "VARCHAR(100) NOT NULL DEFAULT 'Bengaluru'" },
    { name: 'address', definition: 'VARCHAR(255) NULL' },
    { name: 'rent', definition: 'INT NOT NULL DEFAULT 0' },
    { name: 'deposit', definition: 'INT NOT NULL DEFAULT 0' },
    { name: 'bhk', definition: "VARCHAR(32) NOT NULL DEFAULT '2 BHK'" },
    { name: 'furnishing', definition: "VARCHAR(64) NOT NULL DEFAULT 'Fully Furnished'" },
    { name: 'property_type', definition: "VARCHAR(64) NOT NULL DEFAULT 'Room for Rent'" },
    { name: 'posted_by', definition: "VARCHAR(64) NOT NULL DEFAULT 'Property Owner'" },
    { name: 'flatmate_preference', definition: "VARCHAR(64) NOT NULL DEFAULT 'Any'" },
    { name: 'availability_note', definition: "VARCHAR(120) NOT NULL DEFAULT 'Available now'" },
    { name: 'description', definition: 'TEXT NULL' },
    { name: 'image_url', definition: 'VARCHAR(500) NULL' },
    { name: 'is_active', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  users_leads: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'full_name', definition: 'VARCHAR(160) NULL' },
    { name: 'phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'email', definition: 'VARCHAR(190) NULL' },
    { name: 'auth_mode', definition: "VARCHAR(32) NOT NULL DEFAULT 'signup'" },
    { name: 'referral_code', definition: 'VARCHAR(64) NULL' },
    { name: 'status', definition: "VARCHAR(40) NOT NULL DEFAULT 'new'" },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  user_profiles: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'full_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'email', definition: 'VARCHAR(190) NULL' },
    { name: 'city', definition: "VARCHAR(100) NOT NULL DEFAULT 'Bengaluru'" },
    { name: 'occupation', definition: 'VARCHAR(120) NULL' },
    { name: 'gender', definition: "VARCHAR(32) NOT NULL DEFAULT 'Any'" },
    { name: 'furnished', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'attached_washroom', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'smoker', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'has_pets', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'lifestyle_tags', definition: 'VARCHAR(255) NULL' },
    { name: 'document_type', definition: 'VARCHAR(80) NULL' },
    { name: 'verification_status', definition: "VARCHAR(40) NOT NULL DEFAULT 'Not Verified'" },
    { name: 'profile_completion', definition: 'INT NOT NULL DEFAULT 29' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  saved_listings: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'user_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'user_phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'listing_slug_id', definition: 'VARCHAR(64) NOT NULL' },
    { name: 'listing_title', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'locality', definition: 'VARCHAR(120) NOT NULL' },
    { name: 'city', definition: 'VARCHAR(100) NOT NULL' },
    { name: 'rent', definition: 'INT NOT NULL DEFAULT 0' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  pro_plans: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'slug_id', definition: 'VARCHAR(64) NOT NULL' },
    { name: 'name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'subtitle', definition: 'VARCHAR(255) NULL' },
    { name: 'price_inr', definition: 'INT NOT NULL DEFAULT 0' },
    { name: 'period_label', definition: 'VARCHAR(100) NOT NULL' },
    { name: 'is_highlighted', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'features_summary', definition: 'TEXT NULL' },
    { name: 'is_active', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  pro_subscriptions: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'user_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'user_phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'email', definition: 'VARCHAR(190) NULL' },
    { name: 'plan_name', definition: 'VARCHAR(120) NOT NULL' },
    { name: 'amount_inr', definition: 'INT NOT NULL DEFAULT 0' },
    { name: 'coupon_code', definition: 'VARCHAR(64) NULL' },
    { name: 'payment_status', definition: "VARCHAR(40) NOT NULL DEFAULT 'active'" },
    { name: 'expires_at', definition: 'DATE NULL' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  messages: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'sender_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'receiver_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'listing_title', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'message_text', definition: 'TEXT NOT NULL' },
    { name: 'status', definition: "VARCHAR(40) NOT NULL DEFAULT 'delivered'" },
    { name: 'is_read', definition: 'TINYINT(1) NOT NULL DEFAULT 0' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  referrals: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'referrer_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'referrer_phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'referral_code', definition: 'VARCHAR(64) NOT NULL' },
    { name: 'referred_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'referred_phone', definition: 'VARCHAR(24) NOT NULL' },
    { name: 'reward_inr', definition: 'INT NOT NULL DEFAULT 500' },
    { name: 'status', definition: "VARCHAR(40) NOT NULL DEFAULT 'pending'" },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  listing_reports: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'listing_slug_id', definition: 'VARCHAR(64) NOT NULL' },
    { name: 'listing_title', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'reason', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'details', definition: 'TEXT NULL' },
    { name: 'reporter_name', definition: "VARCHAR(160) NOT NULL DEFAULT 'Guest User'" },
    { name: 'status', definition: "VARCHAR(40) NOT NULL DEFAULT 'open'" },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  reviews: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'slug_id', definition: 'VARCHAR(64) NOT NULL' },
    { name: 'title', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'reviewer_name', definition: 'VARCHAR(160) NOT NULL' },
    { name: 'role', definition: 'VARCHAR(120) NOT NULL' },
    { name: 'location', definition: 'VARCHAR(120) NOT NULL' },
    { name: 'quote', definition: 'TEXT NOT NULL' },
    { name: 'outcome', definition: 'VARCHAR(160) NULL' },
    { name: 'avatar_url', definition: 'VARCHAR(500) NULL' },
    { name: 'is_featured', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
  faqs: [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
    { name: 'category', definition: 'VARCHAR(100) NOT NULL' },
    { name: 'question', definition: 'VARCHAR(255) NOT NULL' },
    { name: 'answer', definition: 'TEXT NOT NULL' },
    { name: 'display_order', definition: 'INT NOT NULL DEFAULT 1' },
    { name: 'is_active', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    },
  ],
};

async function ensureTableAndColumns(
  db: Pool,
  tableName: string,
  columns: ColumnSpec[]
): Promise<void> {
  const safeTable = assertValidIdentifier(tableName, 'table');
  const createBody = columns.map((c) => `\`${c.name}\` ${c.definition}`).join(', ');
  await db.query(
    `CREATE TABLE IF NOT EXISTS \`${safeTable}\` (${createBody}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  // Auto-add any missing columns when schema evolves
  const [existingRows] = await db.query<RowDataPacket[]>(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
    [DB_CONFIG.database, safeTable]
  );
  const existing = new Set(existingRows.map((r) => String(r.COLUMN_NAME).toLowerCase()));

  for (const col of columns) {
    if (!existing.has(col.name.toLowerCase()) && !col.definition.includes('PRIMARY KEY')) {
      await db.query(
        `ALTER TABLE \`${safeTable}\` ADD COLUMN \`${col.name}\` ${col.definition}`
      );
    }
  }
}

export async function bootstrapDatabase(): Promise<void> {
  // Step 1: Create database if not exists (Laragon MySQL)
  const rootConn = await mysql.createConnection({
    host: DB_CONFIG.host,
    port: DB_CONFIG.port,
    user: DB_CONFIG.user,
    password: DB_CONFIG.password,
  });
  try {
    const dbName = assertValidIdentifier(DB_CONFIG.database, 'database');
    await rootConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await rootConn.end();
  }

  // Step 2: Ensure all core tables & columns exist
  const db = getPool();
  for (const [tableName, cols] of Object.entries(CORE_SCHEMA)) {
    await ensureTableAndColumns(db, tableName, cols);
  }

  // Step 3: Seed default Admin users (admin@flatx.com + admin@flatx.co) if not present
  const primaryEmail = (process.env.ADMIN_EMAIL || 'admin@flatx.com').trim().toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'FlatX@2026';
  const adminEmails = Array.from(new Set([primaryEmail, 'admin@flatx.com', 'admin@flatx.co']));

  for (const adminEmail of adminEmails) {
    const [existingAdmins] = await db.query<RowDataPacket[]>(
      'SELECT id FROM `admin_users` WHERE email = ? LIMIT 1',
      [adminEmail]
    );
    if (existingAdmins.length === 0) {
      await db.query(
        'INSERT INTO `admin_users` (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
        [adminEmail, hashPassword(adminPass), 'FlatX Admin', 'superadmin']
      );
    }
  }

  // Step 4: Ensure all demo listings (including no-photo & broker samples) exist in MySQL
  for (const item of DEMO_LISTINGS) {
    const [existingSlug] = await db.query<RowDataPacket[]>(
      'SELECT id FROM `listings` WHERE slug_id = ? LIMIT 1',
      [item.id]
    );
    if (existingSlug.length === 0) {
      await db.query(
        `INSERT INTO \`listings\`
         (slug_id, title, locality, city, address, rent, deposit, bhk, furnishing, property_type, posted_by, flatmate_preference, availability_note, description, image_url, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          item.id,
          item.title,
          item.locality,
          item.city,
          item.address,
          item.rent,
          item.deposit,
          item.bhk,
          item.furnishing,
          item.propertyType,
          item.postedBy,
          item.flatmatePreference,
          item.availabilityNote,
          item.description,
          item.image,
        ]
      );
    }
  }

  // Step 5: Seed A-to-Z website tables when empty
  const seedIfEmpty = async (tableName: string, runSeed: () => Promise<void>) => {
    const [rows] = await db.query<RowDataPacket[]>(`SELECT COUNT(*) AS cnt FROM \`${tableName}\``);
    if (Number(rows[0]?.cnt || 0) === 0) {
      await runSeed();
    }
  };

  await seedIfEmpty('users_leads', async () => {
    const leads = [
      ['Tarun Behara', '+91-8328112244', 'tarun@flatx.co', 'signup', 'FLATX-TARUN', 'verified'],
      ['Anumita Ramesh', '+91-9845012345', 'anumita@gmail.com', 'login', '', 'active'],
      ['Paras Mahajan', '+91-9900112233', 'paras@techcorp.in', 'signup', 'FLATX-PARAS', 'verified'],
    ];
    for (const row of leads) {
      await db.query(
        'INSERT INTO `users_leads` (full_name, phone, email, auth_mode, referral_code, status) VALUES (?, ?, ?, ?, ?, ?)',
        row
      );
    }
  });

  await seedIfEmpty('user_profiles', async () => {
    const profiles = [
      ['Tarun Behara', '+91-8328112244', 'tarun@flatx.co', 'Bengaluru', 'Software Engineer', 'Male', 1, 1, 0, 0, 'veg only, work from home, fitness enthusiast', 'Aadhaar Card', 'Verified', 92],
      ['Anumita Ramesh', '+91-9845012345', 'anumita@gmail.com', 'Bengaluru', 'Product Designer', 'Female', 1, 1, 0, 1, 'music lover, quiet person', 'Passport', 'Verified', 85],
      ['FlatX Member', '+91-8328000044', 'member@flatx.co', 'Hyderabad', 'Analyst', 'Any', 1, 0, 0, 0, 'studious, no smoking', '', 'Not Verified', 29],
    ];
    for (const row of profiles) {
      await db.query(
        'INSERT INTO `user_profiles` (full_name, phone, email, city, occupation, gender, furnished, attached_washroom, smoker, has_pets, lifestyle_tags, document_type, verification_status, profile_completion) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        row
      );
    }
  });

  await seedIfEmpty('saved_listings', async () => {
    const first = DEMO_LISTINGS[0];
    const second = DEMO_LISTINGS[1];
    if (first && second) {
      await db.query(
        'INSERT INTO `saved_listings` (user_name, user_phone, listing_slug_id, listing_title, locality, city, rent) VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)',
        [
          'Tarun Behara', '+91-8328112244', first.id, first.title, first.locality, first.city, first.rent,
          'Anumita Ramesh', '+91-9845012345', second.id, second.title, second.locality, second.city, second.rent,
        ]
      );
    }
  });

  await seedIfEmpty('pro_plans', async () => {
    for (const plan of PRICING_PLANS) {
      const numericPrice = Number(plan.priceLabel.replace(/[^\d]/g, '')) || 0;
      await db.query(
        'INSERT INTO `pro_plans` (slug_id, name, subtitle, price_inr, period_label, is_highlighted, features_summary, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        [
          plan.id,
          plan.name,
          plan.subtitle,
          numericPrice,
          plan.periodLabel,
          plan.highlight ? 1 : 0,
          plan.features.join(' | '),
        ]
      );
    }
  });

  await seedIfEmpty('pro_subscriptions', async () => {
    await db.query(
      'INSERT INTO `pro_subscriptions` (user_name, user_phone, email, plan_name, amount_inr, coupon_code, payment_status, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        'Tarun Behara', '+91-8328112244', 'tarun@flatx.co', 'FlatX Full Access (Pro)', 1199, 'FLATX20', 'active', '2027-01-28',
        'Paras Mahajan', '+91-9900112233', 'paras@techcorp.in', 'FlatX Full Access (Pro)', 1499, '', 'active', '2027-01-25',
      ]
    );
  });

  await seedIfEmpty('messages', async () => {
    await db.query(
      'INSERT INTO `messages` (sender_name, receiver_name, listing_title, message_text, status, is_read) VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)',
      [
        'Tarun Behara', 'Paras Mahajan', 'Sunlit Master Room in 2BHK near 100 Feet Road', 'Hi! Is the private room available for immediate move-in this weekend?', 'delivered', 1,
        'Anumita Ramesh', 'Property Owner', 'Corner 2BHK Apartment in Gated Society', 'Hello, would like to schedule a visit tomorrow at 5 PM.', 'delivered', 0,
      ]
    );
  });

  await seedIfEmpty('referrals', async () => {
    await db.query(
      'INSERT INTO `referrals` (referrer_name, referrer_phone, referral_code, referred_name, referred_phone, reward_inr, status) VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)',
      [
        'Tarun Behara', '+91-8328112244', 'FLATX-TARUN', 'Rohan Verma', '+91-9811223344', 500, 'credited',
        'Anumita Ramesh', '+91-9845012345', 'FLATX-ANU', 'Sneha Kulkarni', '+91-9740011223', 500, 'pending',
      ]
    );
  });

  await seedIfEmpty('listing_reports', async () => {
    await db.query(
      'INSERT INTO `listing_reports` (listing_slug_id, listing_title, reason, details, reporter_name, status) VALUES (?, ?, ?, ?, ?, ?)',
      [
        'fx-blr-03',
        'Corner 2BHK Apartment in Gated Society',
        'Incorrect rent or deposit',
        'Posted deposit differs from owner message.',
        'Tarun Behara',
        'open',
      ]
    );
  });

  await seedIfEmpty('reviews', async () => {
    for (const r of TESTIMONIALS) {
      await db.query(
        'INSERT INTO `reviews` (slug_id, title, reviewer_name, role, location, quote, outcome, avatar_url, is_featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
        [r.id, r.title, r.name, r.role, r.location, r.quote, r.outcome, r.avatar || '']
      );
    }
  });

  await seedIfEmpty('faqs', async () => {
    for (let i = 0; i < FAQ_ITEMS.length; i++) {
      const f = FAQ_ITEMS[i];
      await db.query(
        'INSERT INTO `faqs` (category, question, answer, display_order, is_active) VALUES (?, ?, ?, ?, 1)',
        [f.category, f.question, f.answer, i + 1]
      );
    }
  });
}

export interface LiveColumnInfo {
  name: string;
  dataType: string;
  columnType: string;
  nullable: boolean;
  isPrimary: boolean;
  isAutoIncrement: boolean;
  defaultValue: string | null;
}

export interface LiveTableInfo {
  name: string;
  rowCount: number;
  columns: LiveColumnInfo[];
}

export async function getLiveTablesSchema(): Promise<LiveTableInfo[]> {
  const db = getPool();
  const [tableRows] = await db.query<RowDataPacket[]>(
    `SELECT TABLE_NAME, TABLE_ROWS
     FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
     ORDER BY TABLE_NAME ASC`,
    [DB_CONFIG.database]
  );

  const [colRows] = await db.query<RowDataPacket[]>(
    `SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, EXTRA, COLUMN_DEFAULT
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ?
     ORDER BY TABLE_NAME ASC, ORDINAL_POSITION ASC`,
    [DB_CONFIG.database]
  );

  const colsByTable = new Map<string, LiveColumnInfo[]>();
  for (const row of colRows) {
    const tName = String(row.TABLE_NAME);
    const list = colsByTable.get(tName) || [];
    list.push({
      name: String(row.COLUMN_NAME),
      dataType: String(row.DATA_TYPE),
      columnType: String(row.COLUMN_TYPE),
      nullable: String(row.IS_NULLABLE) === 'YES',
      isPrimary: String(row.COLUMN_KEY) === 'PRI',
      isAutoIncrement: String(row.EXTRA).includes('auto_increment'),
      defaultValue: row.COLUMN_DEFAULT !== null ? String(row.COLUMN_DEFAULT) : null,
    });
    colsByTable.set(tName, list);
  }

  return tableRows.map((t) => {
    const name = String(t.TABLE_NAME);
    return {
      name,
      rowCount: Number(t.TABLE_ROWS || 0),
      columns: colsByTable.get(name) || [],
    };
  });
}

export interface NewColumnInput {
  name: string;
  type: string;
  nullable?: boolean;
  defaultValue?: string;
}

export async function createDynamicTable(
  tableName: string,
  columns: NewColumnInput[]
): Promise<void> {
  const safeTable = assertValidIdentifier(tableName, 'table');
  const db = getPool();

  const colSpecs: ColumnSpec[] = [
    { name: 'id', definition: 'INT AUTO_INCREMENT PRIMARY KEY' },
  ];

  for (const col of columns) {
    const colName = assertValidIdentifier(col.name, 'column');
    if (colName === 'id' || colName === 'created_at' || colName === 'updated_at') continue;
    const sqlType = resolveSqlType(col.type);
    const nullSql = col.nullable === false ? 'NOT NULL' : 'NULL';
    let defaultSql = '';
    if (col.defaultValue !== undefined && col.defaultValue !== '') {
      const escaped = String(col.defaultValue).replace(/'/g, "''");
      defaultSql = ` DEFAULT '${escaped}'`;
    }
    colSpecs.push({ name: colName, definition: `${sqlType} ${nullSql}${defaultSql}` });
  }

  colSpecs.push(
    { name: 'created_at', definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP' },
    {
      name: 'updated_at',
      definition: 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
    }
  );

  await ensureTableAndColumns(db, safeTable, colSpecs);
}

export async function addColumnToTable(
  tableName: string,
  col: NewColumnInput
): Promise<void> {
  const safeTable = assertValidIdentifier(tableName, 'table');
  const safeCol = assertValidIdentifier(col.name, 'column');
  const sqlType = resolveSqlType(col.type);
  const nullSql = col.nullable === false ? 'NOT NULL' : 'NULL';
  let defaultSql = '';
  if (col.defaultValue !== undefined && col.defaultValue !== '') {
    const escaped = String(col.defaultValue).replace(/'/g, "''");
    defaultSql = ` DEFAULT '${escaped}'`;
  } else if (col.nullable === false) {
    defaultSql = ` DEFAULT ''`;
  }

  const db = getPool();
  const [existing] = await db.query<RowDataPacket[]>(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [DB_CONFIG.database, safeTable, safeCol]
  );

  if (existing.length > 0) {
    await db.query(
      `ALTER TABLE \`${safeTable}\` MODIFY COLUMN \`${safeCol}\` ${sqlType} ${nullSql}${defaultSql}`
    );
  } else {
    await db.query(
      `ALTER TABLE \`${safeTable}\` ADD COLUMN \`${safeCol}\` ${sqlType} ${nullSql}${defaultSql}`
    );
  }
}
