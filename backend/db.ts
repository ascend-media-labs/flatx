import crypto from 'node:crypto';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import { DEMO_LISTINGS } from '../frontend/src/data/listings';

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

  // Step 4: Seed demo listings into MySQL if listings table is empty
  const [countRows] = await db.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM `listings`'
  );
  if (Number(countRows[0]?.cnt || 0) === 0) {
    for (const item of DEMO_LISTINGS) {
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
