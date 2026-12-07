import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Game, OrderRecord, PublicUser, UserRole } from '../src/types.ts';
import { createSeedGames } from './seed.ts';

export interface StoredUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface DatabaseState {
  users: StoredUser[];
  games: Game[];
  orders: OrderRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function createInitialDb(): DatabaseState {
  const nowIso = new Date().toISOString();
  const demoCustomer: StoredUser = {
    id: 'user-demo-sara',
    name: 'سارة أحمد',
    phone: '01012345678',
    email: 'sara@example.com',
    passwordHash: hashPassword('Customer123!'),
    role: 'customer',
    createdAt: nowIso,
  };
  const demoAdmin: StoredUser = {
    id: 'user-demo-marwa',
    name: 'مروة',
    phone: '01154540005',
    email: 'marwa@feltgames.eg',
    passwordHash: hashPassword('Admin123!'),
    role: 'admin',
    createdAt: nowIso,
  };
  return {
    users: [demoCustomer, demoAdmin],
    games: createSeedGames(nowIso),
    orders: [],
  };
}

let cachedDb: DatabaseState | null = null;

function ensureLoaded(): DatabaseState {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    writeAtomic(initial);
    cachedDb = initial;
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    const db: DatabaseState = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      games: Array.isArray(parsed.games) ? parsed.games : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    };
    if (db.users.length === 0) {
      const initial = createInitialDb();
      db.users = initial.users;
      if (db.games.length === 0) db.games = initial.games;
      writeAtomic(db);
    }
    cachedDb = db;
    return cachedDb;
  } catch {
    const initial = createInitialDb();
    writeAtomic(initial);
    cachedDb = initial;
    return cachedDb;
  }
}

function writeAtomic(db: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function getDb(): DatabaseState {
  return ensureLoaded();
}

export function saveDb(db: DatabaseState): void {
  cachedDb = db;
  writeAtomic(db);
}
