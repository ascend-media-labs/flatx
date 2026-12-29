import 'dotenv/config';
import crypto from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { DEMO_LISTINGS } from '../frontend/src/data/listings';
import {
  addColumnToTable,
  assertValidIdentifier,
  bootstrapDatabase,
  createDynamicTable,
  DB_CONFIG,
  getLiveTablesSchema,
  getPool,
  NewColumnInput,
  verifyPassword,
} from './db';

const app = express();
app.use(express.json({ limit: '2mb' }));

const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || 'flatx-local-admin-secret-2026';
const API_PORT = Number(process.env.API_PORT || 4000);

interface AdminTokenPayload {
  id: number;
  email: string;
  name: string;
  role: string;
  exp: number;
}

function signAdminToken(payload: AdminTokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as AdminTokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  admin?: AdminTokenPayload;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const admin = verifyAdminToken(token);
  if (!admin) {
    res.status(401).json({ error: 'Unauthorized. Please log in to Admin Dashboard.' });
    return;
  }
  req.admin = admin;
  next();
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const db = getPool();
    await db.query('SELECT 1');
    res.json({ ok: true, database: DB_CONFIG.database, host: DB_CONFIG.host });
  } catch (err) {
    res.status(500).json({ ok: false, error: (err as Error).message });
  }
});

// Public live listings endpoint (reads directly from Laragon MySQL so Admin CRUD reflects immediately)
app.get('/api/listings', async (_req, res) => {
  try {
    const db = getPool();
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT * FROM `listings` WHERE is_active = 1 ORDER BY id DESC'
    );

    const demoBySlug = new Map(DEMO_LISTINGS.map((d) => [d.id, d]));

    const listings = rows.map((r) => {
      const slugId = r.slug_id ? String(r.slug_id) : `fx-db-${r.id}`;
      const fallback = demoBySlug.get(slugId);
      const imageUrl = r.image_url
        ? String(r.image_url)
        : fallback?.image || '/src/assets/images/listing_indiranagar_2bhk_1798266294624.jpg';

      return {
        id: slugId,
        dbId: Number(r.id),
        title: String(r.title || ''),
        locality: String(r.locality || ''),
        city: String(r.city || 'Bengaluru'),
        address: String(r.address || ''),
        rent: Number(r.rent || 0),
        deposit: Number(r.deposit || 0),
        photosCount: imageUrl.includes('no-photos-placeholder') ? 0 : (fallback?.photosCount ?? 6),
        image: imageUrl,
        gallery: fallback?.gallery ?? [imageUrl],
        roomInfo: fallback?.roomInfo ?? `${String(r.bhk || '2 BHK')} · ${String(r.furnishing || 'Fully Furnished')}`,
        bhk: (r.bhk || '2 BHK') as (typeof DEMO_LISTINGS)[number]['bhk'],
        furnishing: (r.furnishing || 'Fully Furnished') as (typeof DEMO_LISTINGS)[number]['furnishing'],
        propertyType: (r.property_type || 'Room for Rent') as (typeof DEMO_LISTINGS)[number]['propertyType'],
        postedBy: (r.posted_by || 'Property Owner') as (typeof DEMO_LISTINGS)[number]['postedBy'],
        postedAgo: fallback?.postedAgo ?? 'Just updated',
        availabilityNote: String(r.availability_note || 'Available now'),
        flatmatePreference: (r.flatmate_preference || 'Any') as (typeof DEMO_LISTINGS)[number]['flatmatePreference'],
        lifestyleTags: fallback?.lifestyleTags ?? ['Verified', 'Zero Brokerage'],
        commuteHubs: fallback?.commuteHubs ?? [{ name: 'City Center', distanceKm: 4.5, mins: 15 }],
        description: String(r.description || ''),
        amenities: fallback?.amenities ?? ['Wi-Fi', 'Power Backup', 'Security'],
        isBrokerListing: fallback?.isBrokerListing ?? false,
      };
    });

    res.json({ listings });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Public endpoint to publish a new property from /post-property directly into Laragon MySQL
app.post('/api/listings', async (req, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || '').trim();
    const locality = String(body.locality || '').trim();
    const city = String(body.city || 'Bengaluru').trim();
    const address = String(body.address || locality).trim();
    const rent = Number(body.rent || 0);
    const deposit = Number(body.deposit || 0);
    const bhk = String(body.bhk || '2 BHK').trim();
    const furnishing = String(body.furnishing || 'Fully Furnished').trim();
    const propertyType = String(body.propertyType || 'Entire Flat').trim();
    const postedBy = String(body.postedBy || 'Property Owner').trim();
    const flatmatePreference = String(body.flatmatePreference || 'Any').trim();
    const availabilityNote = String(body.availabilityNote || 'Available now').trim();
    const description = String(body.description || '').trim();
    const imageUrl = String(
      body.imageUrl || '/src/assets/images/listing_indiranagar_2bhk_1798266294624.jpg'
    ).trim();

    if (!title || !locality || !rent) {
      res.status(400).json({ error: 'Title, area/locality, and monthly rent are required.' });
      return;
    }

    const slugId = `fx-post-${Date.now()}`;
    const db = getPool();
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO \`listings\`
       (slug_id, title, locality, city, address, rent, deposit, bhk, furnishing, property_type, posted_by, flatmate_preference, availability_note, description, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        slugId,
        title,
        locality,
        city,
        address,
        rent,
        deposit,
        bhk,
        furnishing,
        propertyType,
        postedBy,
        flatmatePreference,
        availabilityNote,
        description,
        imageUrl,
      ]
    );

    res.status(201).json({ id: result.insertId, slugId, published: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// In-memory OTP store for local phone authentication (5-minute TTL)
const otpStore = new Map<string, { code: string; expiresAt: number; name: string }>();

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && (digits.startsWith('91') || digits.startsWith('0'))) {
    return digits.slice(-10);
  }
  return digits;
}

app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const rawPhone = String(req.body?.phone || '');
    const phone = normalizeIndianPhone(rawPhone);
    const fullName = String(req.body?.fullName || '').trim() || 'FlatX Member';
    const mode = String(req.body?.mode || 'login').trim();
    const referralCode = String(req.body?.referralCode || '').trim();

    if (phone.length !== 10) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    const code = String(Math.floor(1000 + Math.random() * 9000));
    otpStore.set(phone, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
      name: fullName,
    });

    console.log(`[FlatX OTP] Generated OTP ${code} for +91-${phone} (${mode})`);

    let smsDelivered = false;
    const fast2SmsKey = process.env.FAST2SMS_API_KEY?.trim();
    const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const twilioFrom = process.env.TWILIO_PHONE_NUMBER?.trim();

    if (fast2SmsKey) {
      const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: fast2SmsKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: code,
          numbers: phone,
        }),
      });
      if (!smsRes.ok) {
        throw new Error('Failed to send SMS via Fast2SMS.');
      }
      smsDelivered = true;
    } else if (twilioSid && twilioToken && twilioFrom) {
      const form = new URLSearchParams({
        To: `+91${phone}`,
        From: twilioFrom,
        Body: `Your FlatX verification OTP is ${code}. Valid for 5 minutes.`,
      });
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const smsRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        }
      );
      if (!smsRes.ok) {
        throw new Error('Failed to send SMS via Twilio.');
      }
      smsDelivered = true;
    }

    try {
      const db = getPool();
      const [existing] = await db.query<RowDataPacket[]>(
        'SELECT id FROM `users_leads` WHERE phone LIKE ? LIMIT 1',
        [`%${phone}`]
      );
      if (existing.length === 0) {
        await db.query(
          'INSERT INTO `users_leads` (full_name, phone, auth_mode, referral_code, status) VALUES (?, ?, ?, ?, ?)',
          [fullName, `+91-${phone}`, mode, referralCode || null, 'otp_sent']
        );
      }
    } catch {
      // Non-fatal if DB insert fails
    }

    res.json({
      sent: true,
      smsDelivered,
      phone,
      ...(smsDelivered ? {} : { otp: code }),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const phone = normalizeIndianPhone(String(req.body?.phone || ''));
    const code = String(req.body?.otp || '').replace(/\D/g, '');

    if (phone.length !== 10 || code.length < 4) {
      res.status(400).json({ error: 'Valid phone number and 4-digit OTP are required.' });
      return;
    }

    const entry = otpStore.get(phone);
    if (!entry) {
      res.status(400).json({ error: 'No active OTP for this number. Please click Send OTP.' });
      return;
    }
    if (Date.now() > entry.expiresAt) {
      otpStore.delete(phone);
      res.status(400).json({ error: 'OTP expired. Please request a new OTP.' });
      return;
    }

    if (entry.code !== code) {
      res.status(401).json({ error: 'Invalid OTP. Please enter the exact OTP sent to your number.' });
      return;
    }

    const verifiedName = entry?.name || String(req.body?.fullName || '').trim() || 'FlatX Member';
    otpStore.delete(phone);

    try {
      const db = getPool();
      await db.query('UPDATE `users_leads` SET status = ? WHERE phone LIKE ?', [
        'verified',
        `%${phone}`,
      ]);
    } catch {
      // Non-fatal
    }

    res.json({ verified: true, user: { name: verifiedName, phone } });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Admin Login (Email + Password)
app.post('/api/admin/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = getPool();
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT id, email, password_hash, name, role FROM `admin_users` WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0 || !verifyPassword(password, String(rows[0].password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = rows[0];
    const payload: AdminTokenPayload = {
      id: Number(user.id),
      email: String(user.email),
      name: String(user.name),
      role: String(user.role),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    };

    res.json({
      token: signAdminToken(payload),
      admin: {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.get('/api/admin/me', requireAdmin, (req: AuthedRequest, res) => {
  res.json({ admin: req.admin });
});

// List all live tables & columns from Laragon MySQL
app.get('/api/admin/tables', requireAdmin, async (_req, res) => {
  try {
    const tables = await getLiveTablesSchema();
    res.json({ database: DB_CONFIG.database, tables });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Live A-to-Z analytics & aggregations from Laragon MySQL
app.get('/api/admin/analytics', requireAdmin, async (_req, res) => {
  try {
    const db = getPool();
    const safeCount = async (sql: string): Promise<number> => {
      try {
        const [rows] = await db.query<RowDataPacket[]>(sql);
        return Number(rows[0]?.val || 0);
      } catch {
        return 0;
      }
    };

    const [listingAggRows] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_cnt,
              ROUND(AVG(rent)) AS avg_rent,
              MIN(rent) AS min_rent,
              MAX(rent) AS max_rent
       FROM listings`
    );
    const lAgg = listingAggRows[0] || {};

    const [cityRows] = await db.query<RowDataPacket[]>(
      `SELECT city AS name, COUNT(*) AS count, ROUND(AVG(rent)) AS avgRent
       FROM listings
       GROUP BY city
       ORDER BY count DESC, avgRent DESC`
    );

    const [typeRows] = await db.query<RowDataPacket[]>(
      `SELECT property_type AS name, COUNT(*) AS count
       FROM listings
       GROUP BY property_type
       ORDER BY count DESC`
    );

    const [furnishingRows] = await db.query<RowDataPacket[]>(
      `SELECT furnishing AS name, COUNT(*) AS count
       FROM listings
       GROUP BY furnishing
       ORDER BY count DESC`
    );

    const [bucketRows] = await db.query<RowDataPacket[]>(
      `SELECT
         SUM(CASE WHEN rent < 20000 THEN 1 ELSE 0 END) AS b1,
         SUM(CASE WHEN rent >= 20000 AND rent < 30000 THEN 1 ELSE 0 END) AS b2,
         SUM(CASE WHEN rent >= 30000 AND rent < 40000 THEN 1 ELSE 0 END) AS b3,
         SUM(CASE WHEN rent >= 40000 THEN 1 ELSE 0 END) AS b4
       FROM listings`
    );
    const b = bucketRows[0] || {};

    const summary = {
      totalListings: Number(lAgg.total || 0),
      activeListings: Number(lAgg.active_cnt || 0),
      avgRent: Number(lAgg.avg_rent || 0),
      minRent: Number(lAgg.min_rent || 0),
      maxRent: Number(lAgg.max_rent || 0),
      totalUsersLeads: await safeCount('SELECT COUNT(*) AS val FROM users_leads'),
      totalProfiles: await safeCount('SELECT COUNT(*) AS val FROM user_profiles'),
      verifiedProfiles: await safeCount(
        "SELECT COUNT(*) AS val FROM user_profiles WHERE LOWER(verification_status) = 'verified'"
      ),
      totalSaved: await safeCount('SELECT COUNT(*) AS val FROM saved_listings'),
      totalSubscriptions: await safeCount('SELECT COUNT(*) AS val FROM pro_subscriptions'),
      totalRevenueInr: await safeCount('SELECT COALESCE(SUM(amount_inr), 0) AS val FROM pro_subscriptions'),
      totalMessages: await safeCount('SELECT COUNT(*) AS val FROM messages'),
      unreadMessages: await safeCount('SELECT COUNT(*) AS val FROM messages WHERE is_read = 0'),
      totalReferrals: await safeCount('SELECT COUNT(*) AS val FROM referrals'),
      referralRewardsInr: await safeCount('SELECT COALESCE(SUM(reward_inr), 0) AS val FROM referrals'),
      openReports: await safeCount("SELECT COUNT(*) AS val FROM listing_reports WHERE LOWER(status) = 'open'"),
      totalReviews: await safeCount('SELECT COUNT(*) AS val FROM reviews'),
      totalFaqs: await safeCount('SELECT COUNT(*) AS val FROM faqs'),
    };

    res.json({
      summary,
      byCity: cityRows.map((r) => ({
        name: String(r.name),
        count: Number(r.count || 0),
        avgRent: Number(r.avgRent || 0),
      })),
      byPropertyType: typeRows.map((r) => ({
        name: String(r.name),
        count: Number(r.count || 0),
      })),
      byFurnishing: furnishingRows.map((r) => ({
        name: String(r.name),
        count: Number(r.count || 0),
      })),
      rentBuckets: [
        { label: '< ₹20k', count: Number(b.b1 || 0) },
        { label: '₹20k–30k', count: Number(b.b2 || 0) },
        { label: '₹30k–40k', count: Number(b.b3 || 0) },
        { label: '₹40k+', count: Number(b.b4 || 0) },
      ],
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Auto-create a brand-new MySQL table with any columns
app.post('/api/admin/tables', requireAdmin, async (req, res) => {
  try {
    const tableName = String(req.body?.tableName || '').trim();
    const columns = (req.body?.columns || []) as NewColumnInput[];

    if (!tableName) {
      res.status(400).json({ error: 'Table name is required.' });
      return;
    }

    await createDynamicTable(tableName, columns);
    const tables = await getLiveTablesSchema();
    res.status(201).json({
      message: `Table "${tableName}" created in MySQL database "${DB_CONFIG.database}".`,
      tables,
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// Auto-add or update a column on any MySQL table
app.post('/api/admin/tables/:table/columns', requireAdmin, async (req, res) => {
  try {
    const tableName = assertValidIdentifier(req.params.table, 'table');
    const col: NewColumnInput = {
      name: String(req.body?.name || '').trim(),
      type: String(req.body?.type || 'VARCHAR'),
      nullable: req.body?.nullable !== false,
      defaultValue: req.body?.defaultValue,
    };

    if (!col.name) {
      res.status(400).json({ error: 'Column name is required.' });
      return;
    }

    await addColumnToTable(tableName, col);
    const tables = await getLiveTablesSchema();
    res.status(201).json({
      message: `Column "${col.name}" added/updated on table "${tableName}".`,
      tables,
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// GET / Filter records directly from MySQL
app.get('/api/admin/records/:table', requireAdmin, async (req, res) => {
  try {
    const table = assertValidIdentifier(req.params.table, 'table');
    const tables = await getLiveTablesSchema();
    const tableInfo = tables.find((t) => t.name === table);

    if (!tableInfo) {
      res.status(404).json({ error: `Table "${table}" not found.` });
      return;
    }

    const colNames = tableInfo.columns.map((c) => c.name);
    const search = String(req.query.search || '').trim();
    const filterCol = String(req.query.filterCol || '').trim();
    const filterVal = String(req.query.filterVal || '').trim();
    const sortByReq = String(req.query.sortBy || 'id').trim();
    const sortDir = String(req.query.sortDir || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
    const offset = (page - 1) * limit;

    const whereParts: string[] = [];
    const params: (string | number)[] = [];

    if (search) {
      const searchableCols = colNames.filter((c) => c !== 'password_hash');
      if (searchableCols.length > 0) {
        const likes = searchableCols.map((c) => `CAST(\`${c}\` AS CHAR) LIKE ?`).join(' OR ');
        whereParts.push(`(${likes})`);
        for (let i = 0; i < searchableCols.length; i++) {
          params.push(`%${search}%`);
        }
      }
    }

    if (filterCol && filterVal && colNames.includes(filterCol)) {
      whereParts.push(`CAST(\`${filterCol}\` AS CHAR) LIKE ?`);
      params.push(`%${filterVal}%`);
    }

    const whereSql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : '';
    const sortCol = colNames.includes(sortByReq) ? sortByReq : colNames[0] || 'id';
    const selectCols = colNames
      .filter((c) => c !== 'password_hash')
      .map((c) => `\`${c}\``)
      .join(', ');

    const db = getPool();
    const [countRows] = await db.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM \`${table}\` ${whereSql}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT ${selectCols} FROM \`${table}\` ${whereSql} ORDER BY \`${sortCol}\` ${sortDir} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      table,
      columns: tableInfo.columns.filter((c) => c.name !== 'password_hash'),
      rows,
      total,
      page,
      limit,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// CREATE record in MySQL (supports auto-creating unknown columns if autoCreateColumns=true)
app.post('/api/admin/records/:table', requireAdmin, async (req, res) => {
  try {
    const table = assertValidIdentifier(req.params.table, 'table');
    const data = (req.body?.data || req.body || {}) as Record<string, unknown>;
    const autoCreateColumns = Boolean(req.body?.autoCreateColumns);

    let tables = await getLiveTablesSchema();
    let tableInfo = tables.find((t) => t.name === table);
    if (!tableInfo) {
      res.status(404).json({ error: `Table "${table}" not found.` });
      return;
    }

    let validCols = new Set(tableInfo.columns.map((c) => c.name));

    if (autoCreateColumns) {
      for (const [key, val] of Object.entries(data)) {
        if (!validCols.has(key) && key !== 'autoCreateColumns') {
          const inferredType = typeof val === 'number' ? 'INT' : 'VARCHAR';
          await addColumnToTable(table, { name: key, type: inferredType, nullable: true });
        }
      }
      tables = await getLiveTablesSchema();
      tableInfo = tables.find((t) => t.name === table)!;
      validCols = new Set(tableInfo.columns.map((c) => c.name));
    }

    const insertCols: string[] = [];
    const insertVals: unknown[] = [];

    for (const [key, val] of Object.entries(data)) {
      if (
        validCols.has(key) &&
        key !== 'id' &&
        key !== 'created_at' &&
        key !== 'updated_at' &&
        key !== 'password_hash'
      ) {
        insertCols.push(`\`${key}\``);
        insertVals.push(val === '' ? null : val);
      }
    }

    if (insertCols.length === 0) {
      res.status(400).json({ error: 'No valid columns provided to insert.' });
      return;
    }

    const placeholders = insertCols.map(() => '?').join(', ');
    const db = getPool();
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO \`${table}\` (${insertCols.join(', ')}) VALUES (${placeholders})`,
      insertVals
    );

    const [created] = await db.query<RowDataPacket[]>(
      `SELECT * FROM \`${table}\` WHERE id = ? LIMIT 1`,
      [result.insertId]
    );

    res.status(201).json({ record: created[0] || { id: result.insertId } });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// UPDATE record in MySQL
app.put('/api/admin/records/:table/:id', requireAdmin, async (req, res) => {
  try {
    const table = assertValidIdentifier(req.params.table, 'table');
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid record ID.' });
      return;
    }

    const data = (req.body?.data || req.body || {}) as Record<string, unknown>;
    const tables = await getLiveTablesSchema();
    const tableInfo = tables.find((t) => t.name === table);
    if (!tableInfo) {
      res.status(404).json({ error: `Table "${table}" not found.` });
      return;
    }

    const validCols = new Set(tableInfo.columns.map((c) => c.name));
    const sets: string[] = [];
    const vals: unknown[] = [];

    for (const [key, val] of Object.entries(data)) {
      if (
        validCols.has(key) &&
        key !== 'id' &&
        key !== 'created_at' &&
        key !== 'updated_at' &&
        key !== 'password_hash'
      ) {
        sets.push(`\`${key}\` = ?`);
        vals.push(val === '' ? null : val);
      }
    }

    if (sets.length === 0) {
      res.status(400).json({ error: 'No valid fields provided to update.' });
      return;
    }

    const db = getPool();
    await db.query(`UPDATE \`${table}\` SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
    const [updated] = await db.query<RowDataPacket[]>(
      `SELECT * FROM \`${table}\` WHERE id = ? LIMIT 1`,
      [id]
    );

    res.json({ record: updated[0] || { id } });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

// DELETE record from MySQL
app.delete('/api/admin/records/:table/:id', requireAdmin, async (req, res) => {
  try {
    const table = assertValidIdentifier(req.params.table, 'table');
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid record ID.' });
      return;
    }

    const db = getPool();
    await db.query(`DELETE FROM \`${table}\` WHERE id = ?`, [id]);
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

bootstrapDatabase()
  .then(() => {
    app.listen(API_PORT, '127.0.0.1', () => {
      console.log(
        `[FlatX MySQL Admin API] Running on http://127.0.0.1:${API_PORT} (DB: ${DB_CONFIG.database})`
      );
    });
  })
  .catch((err) => {
    console.error('[FlatX MySQL Admin API] Failed to bootstrap database:', err);
    process.exit(1);
  });
