import { getSeedGames } from '../data/seedGames';
import type { AgeGroup, Game, GameLevel, GameStep, OrderRecord, PublicUser, SkillKey, UserRole } from '../types';
import { STORE_WHATSAPP_NUMBER } from '../types';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface SessionData {
  userId: string;
  role: UserRole;
}

const KEYS = {
  GAMES: 'feltgames_games_v2',
  USERS: 'feltgames_users_v2',
  SESSION: 'feltgames_session_v2',
  ORDERS: 'feltgames_orders_v2',
} as const;

const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_AGE_GROUPS: AgeGroup[] = ['children', 'teens', 'youth', 'adults'];
const VALID_LEVELS: GameLevel[] = ['beginner', 'intermediate', 'advanced'];
const VALID_SKILLS: SkillKey[] = [
  'fine_motor',
  'focus',
  'creativity',
  'patience',
  'problem_solving',
];

const memoryStorage: Record<string, string> = {};

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStorage[key] ?? null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStorage[key] = value;
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    delete memoryStorage[key];
  }
}

async function hashSecret(secret: string, salt: string): Promise<string> {
  const input = `${salt}:${secret}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return `${salt}:${hex}`;
  }
  // Fallback deterministic digest if subtle crypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${salt}:${(hash >>> 0).toString(16)}`;
}

async function verifySecret(secret: string, stored: string): Promise<boolean> {
  const idx = stored.indexOf(':');
  if (idx === -1) return false;
  const salt = stored.slice(0, idx);
  const expected = await hashSecret(secret, salt);
  return expected === stored;
}

function makeId(prefix: string): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    phone: u.phone,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  };
}

function loadGames(): Game[] {
  const raw = readStorage(KEYS.GAMES);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Game[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // fall through to seed
    }
  }
  const seeded = getSeedGames();
  writeStorage(KEYS.GAMES, JSON.stringify(seeded));
  return seeded;
}

function saveGames(games: Game[]): void {
  writeStorage(KEYS.GAMES, JSON.stringify(games));
}

async function loadUsers(): Promise<StoredUser[]> {
  const raw = readStorage(KEYS.USERS);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StoredUser[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // fall through to seed
    }
  }

  const nowIso = new Date().toISOString();
  const demoCustomer: StoredUser = {
    id: 'user-demo-sara',
    name: 'سارة أحمد',
    phone: '01012345678',
    email: 'sara@example.com',
    role: 'customer',
    createdAt: nowIso,
    passwordHash: await hashSecret('Customer123!', 'sara-salt'),
  };
  const demoAdmin: StoredUser = {
    id: 'user-demo-marwa',
    name: 'مروة',
    phone: '01154540005',
    email: 'marwa@feltgames.eg',
    role: 'admin',
    createdAt: nowIso,
    passwordHash: await hashSecret('Admin123!', 'marwa-salt'),
  };

  const initial = [demoCustomer, demoAdmin];
  writeStorage(KEYS.USERS, JSON.stringify(initial));
  return initial;
}

function saveUsers(users: StoredUser[]): void {
  writeStorage(KEYS.USERS, JSON.stringify(users));
}

function loadOrders(): OrderRecord[] {
  const raw = readStorage(KEYS.ORDERS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(orders: OrderRecord[]): void {
  writeStorage(KEYS.ORDERS, JSON.stringify(orders));
}

function loadSession(): SessionData | null {
  const raw = readStorage(KEYS.SESSION);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionData;
    if (parsed && typeof parsed.userId === 'string' && (parsed.role === 'customer' || parsed.role === 'admin')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveSession(session: SessionData): void {
  writeStorage(KEYS.SESSION, JSON.stringify(session));
}

function isSafeImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateGameInput(payload: Omit<Game, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>) {
  const fieldErrors: Record<string, string> = {};
  const name = (payload.name || '').trim();
  if (name.length < 2) {
    fieldErrors.name = 'اسم اللعبة مطلوب (حرفان على الأقل)';
  }
  const imageUrl = (payload.imageUrl || '').trim();
  if (!isSafeImageUrl(imageUrl)) {
    fieldErrors.imageUrl = 'يرجى اختيار صورة صالحة أو إدخال رابط صورة صحيح';
  }
  if (!VALID_AGE_GROUPS.includes(payload.ageGroup)) {
    fieldErrors.ageGroup = 'يرجى اختيار الفئة العمرية';
  }
  if (!VALID_LEVELS.includes(payload.level)) {
    fieldErrors.level = 'يرجى اختيار مستوى الصعوبة';
  }
  const skills = Array.from(
    new Set((payload.skills || []).filter((s): s is SkillKey => VALID_SKILLS.includes(s)))
  );
  if (skills.length === 0) {
    fieldErrors.skills = 'يرجى اختيار مهارة واحدة على الأقل';
  }
  const summary = (payload.summary || '').trim();
  if (summary.length < 10) {
    fieldErrors.summary = 'يرجى كتابة وصف مختصر للعبة (10 أحرف على الأقل)';
  }
  const price = Number(payload.price);
  if (!Number.isFinite(price) || price <= 0) {
    fieldErrors.price = 'يجب أن يكون السعر رقماً موجباً أكبر من صفر';
  }
  const steps: GameStep[] = [];
  for (const s of payload.steps || []) {
    const title = (s.title || '').trim();
    const description = (s.description || '').trim();
    if (title && description) {
      steps.push({
        stepNumber: steps.length + 1,
        title,
        description,
      });
    }
  }
  if (steps.length === 0) {
    fieldErrors.steps = 'يرجى إضافة خطوة واحدة على الأقل بعنوان ووصف واضح';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError(400, 'يرجى مراجعة حقول اللعبة قبل الحفظ', fieldErrors);
  }

  return {
    name,
    imageUrl,
    ageGroup: payload.ageGroup,
    level: payload.level,
    skills,
    summary,
    price: Math.round(price * 100) / 100,
    steps,
  };
}

async function getCurrentUser(): Promise<StoredUser | null> {
  const session = loadSession();
  if (!session) return null;
  const users = await loadUsers();
  return users.find((u) => u.id === session.userId && u.role === session.role) ?? null;
}

export const api = {
  getMe: async (): Promise<{ user: PublicUser | null }> => {
    const user = await getCurrentUser();
    return { user: user ? toPublicUser(user) : null };
  },

  register: async (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<{ user: PublicUser }> => {
    const name = payload.name.trim();
    const phone = payload.phone.trim();
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    const fieldErrors: Record<string, string> = {};
    if (name.length < 2) {
      fieldErrors.name = 'يجب أن يتكون الاسم من حرفين على الأقل';
    }
    if (!EGYPT_PHONE_REGEX.test(phone)) {
      fieldErrors.phone = 'يرجى إدخال رقم هاتف مصري صحيح (11 رقماً يبدأ بـ 01)';
    }
    if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email = 'يرجى إدخال بريد إلكتروني صحيح';
    }
    if (password.length < 8) {
      fieldErrors.password = 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل';
    }

    if (Object.keys(fieldErrors).length > 0) {
      throw new ApiError(400, 'يرجى مراجعة البيانات المدخلة', fieldErrors);
    }

    const users = await loadUsers();
    const duplicate = users.find(
      (u) => u.email.toLowerCase() === email || u.phone === phone
    );
    if (duplicate) {
      throw new ApiError(409, 'هذا البريد الإلكتروني أو رقم الهاتف مسجل بالفعل');
    }

    const salt = makeId('salt');
    const newUser: StoredUser = {
      id: makeId('user'),
      name,
      phone,
      email,
      role: 'customer',
      createdAt: new Date().toISOString(),
      passwordHash: await hashSecret(password, salt),
    };

    users.push(newUser);
    saveUsers(users);
    saveSession({ userId: newUser.id, role: 'customer' });

    return { user: toPublicUser(newUser) };
  },

  loginCustomer: async (payload: {
    email: string;
    password: string;
  }): Promise<{ user: PublicUser }> => {
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    if (!email || !password) {
      throw new ApiError(400, 'البريد الإلكتروني وكلمة المرور مطلوبان');
    }

    const users = await loadUsers();
    const user = users.find((u) => u.email.toLowerCase() === email && u.role === 'customer');
    if (!user || !(await verifySecret(password, user.passwordHash))) {
      throw new ApiError(401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }

    saveSession({ userId: user.id, role: 'customer' });
    return { user: toPublicUser(user) };
  },

  loginAdmin: async (payload: {
    email: string;
    password: string;
  }): Promise<{ user: PublicUser }> => {
    const email = payload.email.trim().toLowerCase();
    const password = payload.password;

    if (!email || !password) {
      throw new ApiError(400, 'البريد الإلكتروني وكلمة المرور مطلوبان');
    }

    const users = await loadUsers();
    const user = users.find((u) => u.email.toLowerCase() === email && u.role === 'admin');
    if (!user || !(await verifySecret(password, user.passwordHash))) {
      throw new ApiError(401, 'بيانات دخول الإدارة غير صحيحة');
    }

    saveSession({ userId: user.id, role: 'admin' });
    return { user: toPublicUser(user) };
  },

  logout: async (): Promise<{ ok: boolean }> => {
    removeStorage(KEYS.SESSION);
    return { ok: true };
  },

  getGames: async (): Promise<{ games: Game[] }> => {
    const games = loadGames().filter((g) => g.isActive);
    return { games };
  },

  getGameById: async (id: string): Promise<{ game: Game }> => {
    const game = loadGames().find((g) => g.id === id && g.isActive);
    if (!game) {
      throw new ApiError(404, 'هذه اللعبة لم تعد متوفرة');
    }
    return { game };
  },

  createOrder: async (
    gameId: string
  ): Promise<{ order: OrderRecord; whatsappUrl: string }> => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new ApiError(401, 'يرجى تسجيل الدخول للمتابعة');
    }
    if (currentUser.role !== 'customer') {
      throw new ApiError(403, 'هذا الإجراء متاح للعملاء فقط');
    }

    const game = loadGames().find((g) => g.id === gameId && g.isActive);
    if (!game) {
      throw new ApiError(404, 'هذه اللعبة لم تعد متوفرة');
    }

    const order: OrderRecord = {
      id: makeId('ord'),
      userId: currentUser.id,
      userName: currentUser.name,
      userPhone: currentUser.phone,
      gameId: game.id,
      gameName: game.name,
      priceAtOrder: game.price,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const orders = loadOrders();
    orders.unshift(order);
    saveOrders(orders);

    const message = [
      'مرحباً ألعاب جوخ، أرغب في طلب اللعبة التالية:',
      `• اللعبة: ${game.name}`,
      `• السعر: ${game.price} ج.م`,
      `• اسم العميل: ${currentUser.name}`,
      `• رقم الهاتف: ${currentUser.phone}`,
    ].join('\n');

    const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    return { order, whatsappUrl };
  },

  adminGetGames: async (): Promise<{ games: Game[] }> => {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      throw new ApiError(401, 'يرجى تسجيل الدخول كمدير للمتابعة');
    }
    if (currentUser.role !== 'admin') {
      throw new ApiError(403, 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
    }
    return { games: loadGames().filter((g) => g.isActive) };
  },

  adminCreateGame: async (
    payload: Omit<Game, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>
  ): Promise<{ game: Game }> => {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new ApiError(403, 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
    }

    const clean = validateGameInput(payload);
    const nowIso = new Date().toISOString();
    const newGame: Game = {
      id: makeId('game'),
      ...clean,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const games = loadGames();
    games.unshift(newGame);
    saveGames(games);
    return { game: newGame };
  },

  adminUpdateGame: async (
    id: string,
    payload: Omit<Game, 'id' | 'isActive' | 'createdAt' | 'updatedAt'>
  ): Promise<{ game: Game }> => {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new ApiError(403, 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
    }

    const clean = validateGameInput(payload);
    const games = loadGames();
    const idx = games.findIndex((g) => g.id === id && g.isActive);
    if (idx === -1) {
      throw new ApiError(404, 'اللعبة غير موجودة');
    }

    const updated: Game = {
      ...games[idx]!,
      ...clean,
      updatedAt: new Date().toISOString(),
    };
    games[idx] = updated;
    saveGames(games);
    return { game: updated };
  },

  adminDeleteGame: async (id: string): Promise<{ ok: boolean }> => {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new ApiError(403, 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
    }

    const games = loadGames();
    const idx = games.findIndex((g) => g.id === id && g.isActive);
    if (idx === -1) {
      throw new ApiError(404, 'اللعبة غير موجودة');
    }

    games.splice(idx, 1);
    saveGames(games);
    return { ok: true };
  },
};
