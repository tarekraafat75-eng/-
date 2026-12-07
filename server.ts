import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { AgeGroup, Game, GameLevel, GameStep, OrderRecord, SkillKey } from './src/types.ts';
import { STORE_WHATSAPP_NUMBER } from './src/types.ts';
import { getDb, hashPassword, saveDb, toPublicUser, verifyPassword } from './server/store.ts';
import type { StoredUser } from './server/store.ts';

dotenv.config();

const PORT = 3000;
const SESSION_COOKIE_NAME = 'fg_session';
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const VALID_AGE_GROUPS: AgeGroup[] = ['children', 'teens', 'youth', 'adults'];
const VALID_LEVELS: GameLevel[] = ['beginner', 'intermediate', 'advanced'];
const VALID_SKILLS: SkillKey[] = [
  'fine_motor',
  'focus',
  'creativity',
  'patience',
  'problem_solving',
];

const EGYPT_PHONE_REGEX = /^01[0125][0-9]{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SessionPayload {
  userId: string;
  role: 'customer' | 'admin';
  exp: number;
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function signSession(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySession(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed.userId !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(headerValue: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!headerValue) return cookies;
  const pairs = headerValue.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function isRequestHttps(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0]?.trim() === 'https') {
    return true;
  }
  return false;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const https = isRequestHttps(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (https) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const https = isRequestHttps(req);
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (https) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function attachUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (token) {
    const payload = verifySession(token);
    if (payload) {
      const db = getDb();
      const user = db.users.find((u) => u.id === payload.userId && u.role === payload.role);
      if (user) {
        req.authUser = user;
      }
    }
  }
  next();
}

function requireCsrfHeader(req: Request, res: Response, next: NextFunction): void {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const xrw = req.headers['x-requested-with'];
    if (xrw !== 'XMLHttpRequest') {
      res.status(403).json({ error: 'طلب غير مصرح به' });
      return;
    }
  }
  next();
}

function requireCustomer(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول للمتابعة' });
    return;
  }
  if (req.authUser.role !== 'customer') {
    res.status(403).json({ error: 'هذا الإجراء متاح للعملاء فقط' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول كمدير للمتابعة' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'ليس لديك صلاحية للوصول إلى هذه الصفحة' });
    return;
  }
  next();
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

interface GameValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  data?: {
    name: string;
    imageUrl: string;
    ageGroup: AgeGroup;
    level: GameLevel;
    skills: SkillKey[];
    summary: string;
    steps: GameStep[];
    price: number;
  };
}

function validateGamePayload(body: unknown): GameValidationResult {
  const errors: Record<string, string> = {};
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: { form: 'بيانات غير صالحة' } };
  }
  const input = body as Record<string, unknown>;

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (name.length < 2) {
    errors.name = 'اسم اللعبة مطلوب (حرفان على الأقل)';
  }

  const imageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : '';
  if (!isSafeImageUrl(imageUrl)) {
    errors.imageUrl = 'يرجى اختيار صورة صالحة أو إدخال رابط صورة صحيح';
  }

  const ageGroup = typeof input.ageGroup === 'string' ? input.ageGroup : '';
  if (!VALID_AGE_GROUPS.includes(ageGroup as AgeGroup)) {
    errors.ageGroup = 'يرجى اختيار الفئة العمرية';
  }

  const level = typeof input.level === 'string' ? input.level : '';
  if (!VALID_LEVELS.includes(level as GameLevel)) {
    errors.level = 'يرجى اختيار مستوى الصعوبة';
  }

  const rawSkills = Array.isArray(input.skills) ? input.skills : [];
  const skills = Array.from(
    new Set(
      rawSkills.filter(
        (s): s is SkillKey => typeof s === 'string' && VALID_SKILLS.includes(s as SkillKey)
      )
    )
  );
  if (skills.length === 0) {
    errors.skills = 'يرجى اختيار مهارة واحدة على الأقل';
  }

  const summary = typeof input.summary === 'string' ? input.summary.trim() : '';
  if (summary.length < 10) {
    errors.summary = 'يرجى كتابة وصف مختصر للعبة (10 أحرف على الأقل)';
  }

  const rawPrice =
    typeof input.price === 'number'
      ? input.price
      : typeof input.price === 'string'
        ? Number(input.price)
        : NaN;
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
    errors.price = 'يجب أن يكون السعر رقماً موجباً أكبر من صفر';
  }

  const rawSteps = Array.isArray(input.steps) ? input.steps : [];
  const steps: GameStep[] = [];
  for (let i = 0; i < rawSteps.length; i++) {
    const item = rawSteps[i];
    if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      const title = typeof rec.title === 'string' ? rec.title.trim() : '';
      const description = typeof rec.description === 'string' ? rec.description.trim() : '';
      if (title.length > 0 && description.length > 0) {
        steps.push({
          stepNumber: steps.length + 1,
          title,
          description,
        });
      }
    }
  }
  if (steps.length === 0) {
    errors.steps = 'يرجى إضافة خطوة واحدة على الأقل بعنوان ووصف واضح';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      name,
      imageUrl,
      ageGroup: ageGroup as AgeGroup,
      level: level as GameLevel,
      skills,
      summary,
      steps,
      price: Math.round(rawPrice * 100) / 100,
    },
  };
}

async function startServer(): Promise<void> {
  // Initialize DB & seed demo accounts/games on boot
  getDb();

  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));
  app.use(attachUser);

  // Auth routes
  app.get('/api/auth/me', (req: AuthedRequest, res: Response) => {
    res.json({ user: req.authUser ? toPublicUser(req.authUser) : null });
  });

  app.post('/api/auth/register', requireCsrfHeader, (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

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
      res.status(400).json({ error: 'يرجى مراجعة البيانات المدخلة', fieldErrors });
      return;
    }

    const db = getDb();
    const duplicate = db.users.find(
      (u) => u.email.toLowerCase() === email || u.phone === phone
    );
    if (duplicate) {
      res.status(409).json({
        error: 'هذا البريد الإلكتروني أو رقم الهاتف مسجل بالفعل',
      });
      return;
    }

    const newUser: StoredUser = {
      id: `user-${crypto.randomUUID()}`,
      name,
      phone,
      email,
      passwordHash: hashPassword(password),
      role: 'customer',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    const token = signSession({
      userId: newUser.id,
      role: 'customer',
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    setSessionCookie(req, res, token);

    res.status(201).json({ user: toPublicUser(newUser) });
  });

  app.post('/api/auth/login', requireCsrfHeader, (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' });
      return;
    }

    const db = getDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email && u.role === 'customer'
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
      return;
    }

    const token = signSession({
      userId: user.id,
      role: 'customer',
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    setSessionCookie(req, res, token);

    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/admin/login', requireCsrfHeader, (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' });
      return;
    }

    const db = getDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email && u.role === 'admin'
    );
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'بيانات دخول الإدارة غير صحيحة' });
      return;
    }

    const token = signSession({
      userId: user.id,
      role: 'admin',
      exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    setSessionCookie(req, res, token);

    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/logout', requireCsrfHeader, (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Public games catalog
  app.get('/api/games', (req: Request, res: Response) => {
    const db = getDb();
    const ageGroup = typeof req.query.age_group === 'string' ? req.query.age_group : '';
    const skill = typeof req.query.skill === 'string' ? req.query.skill : '';
    const level = typeof req.query.level === 'string' ? req.query.level : '';

    let games = db.games.filter((g) => g.isActive);
    if (ageGroup && VALID_AGE_GROUPS.includes(ageGroup as AgeGroup)) {
      games = games.filter((g) => g.ageGroup === ageGroup);
    }
    if (level && VALID_LEVELS.includes(level as GameLevel)) {
      games = games.filter((g) => g.level === level);
    }
    if (skill && VALID_SKILLS.includes(skill as SkillKey)) {
      games = games.filter((g) => g.skills.includes(skill as SkillKey));
    }

    res.json({ games });
  });

  app.get('/api/games/:id', (req: Request, res: Response) => {
    const db = getDb();
    const game = db.games.find((g) => g.id === req.params.id && g.isActive);
    if (!game) {
      res.status(404).json({ error: 'هذه اللعبة لم تعد متوفرة' });
      return;
    }
    res.json({ game });
  });

  // Customer order creation (P0-F005)
  app.post('/api/orders', requireCsrfHeader, requireCustomer, (req: AuthedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const gameId = typeof body.gameId === 'string' ? body.gameId.trim() : '';
    if (!gameId) {
      res.status(400).json({ error: 'يرجى تحديد اللعبة المطلوبة' });
      return;
    }

    const db = getDb();
    const game = db.games.find((g) => g.id === gameId && g.isActive);
    if (!game) {
      res.status(404).json({ error: 'هذه اللعبة لم تعد متوفرة' });
      return;
    }

    const customer = req.authUser!;
    const order: OrderRecord = {
      id: `ord-${crypto.randomUUID()}`,
      userId: customer.id,
      userName: customer.name,
      userPhone: customer.phone,
      gameId: game.id,
      gameName: game.name,
      priceAtOrder: game.price,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(order);
    saveDb(db);

    const message = [
      `مرحباً ألعاب جوخ، أرغب في طلب اللعبة التالية:`,
      `• اللعبة: ${game.name}`,
      `• السعر: ${game.price} ج.م`,
      `• اسم العميل: ${customer.name}`,
      `• رقم الهاتف: ${customer.phone}`,
    ].join('\n');

    const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    res.status(201).json({ order, whatsappUrl });
  });

  // Admin games CRUD (P0-F006)
  app.get('/api/admin/games', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = getDb();
    const games = db.games.filter((g) => g.isActive);
    res.json({ games });
  });

  app.post('/api/admin/games', requireCsrfHeader, requireAdmin, (req: Request, res: Response) => {
    const validation = validateGamePayload(req.body);
    if (!validation.valid || !validation.data) {
      res.status(400).json({
        error: 'يرجى مراجعة حقول اللعبة قبل الحفظ',
        fieldErrors: validation.errors,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const newGame: Game = {
      id: `game-${crypto.randomUUID()}`,
      ...validation.data,
      isActive: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const db = getDb();
    db.games.unshift(newGame);
    saveDb(db);

    res.status(201).json({ game: newGame });
  });

  app.put('/api/admin/games/:id', requireCsrfHeader, requireAdmin, (req: Request, res: Response) => {
    const validation = validateGamePayload(req.body);
    if (!validation.valid || !validation.data) {
      res.status(400).json({
        error: 'يرجى مراجعة حقول اللعبة قبل الحفظ',
        fieldErrors: validation.errors,
      });
      return;
    }

    const db = getDb();
    const idx = db.games.findIndex((g) => g.id === req.params.id && g.isActive);
    if (idx === -1) {
      res.status(404).json({ error: 'اللعبة غير موجودة' });
      return;
    }

    const updated: Game = {
      ...db.games[idx],
      ...validation.data,
      updatedAt: new Date().toISOString(),
    };
    db.games[idx] = updated;
    saveDb(db);

    res.json({ game: updated });
  });

  app.delete('/api/admin/games/:id', requireCsrfHeader, requireAdmin, (req: Request, res: Response) => {
    const db = getDb();
    const idx = db.games.findIndex((g) => g.id === req.params.id && g.isActive);
    if (idx === -1) {
      res.status(404).json({ error: 'اللعبة غير موجودة' });
      return;
    }

    db.games.splice(idx, 1);
    saveDb(db);
    res.json({ ok: true });
  });

  // Fallback 404 for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'المسار غير موجود' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(templatePath, 'utf8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Felt Games server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
