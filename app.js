import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const IS_VERCEL = Boolean(process.env.VERCEL);

const BUNDLED_DATA_DIR = path.resolve(__dirname, 'data');
const DATA_DIR = IS_VERCEL ? path.join(os.tmpdir(), 'blockchainupn-data') : BUNDLED_DATA_DIR;
const EVENTS_FILE = path.resolve(DATA_DIR, 'events.json');
const ROUTINES_FILE = path.resolve(DATA_DIR, 'routines.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');
const UPLOADS_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'blockchainupn-uploads')
  : path.resolve(__dirname, 'public', 'uploads');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const DEFAULT_EVENTS = [
  {
    id: 'tangem-wallet-2026-11-23',
    date: '2026-11-23',
    dateLabel: '23 November 2026',
    category: 'Event Workshop',
    location: 'UPN "Veteran" Jawa Timur',
    title: 'Workshop BlockchainUPN x Tangem Wallet',
    description:
      'Sesi workshop bersama Tangem membahas keamanan aset digital, konsep self-custody, manajemen private key, serta praktik langsung penggunaan hardware wallet bersama mahasiswa.',
    images: [
      '/assets/tangem-workshop-1.webp',
      '/assets/tangem-workshop-2.webp',
    ],
    createdAt: '2026-11-23T09:00:00.000Z',
  },
];

const DEFAULT_ROUTINES = [
  {
    id: 'routine-learn',
    label: 'Program Rutin',
    subtitle: '01 · Kurikulum',
    title: 'Learn',
    description:
      'Pelajari dasar blockchain, kriptografi, smart contract, Solidity, Rust, dan dApps melalui sesi belajar yang terarah.',
    image: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=600&q=80&fm=webp',
    alt: 'Sesi Belajar',
  },
  {
    id: 'routine-build',
    label: 'Program Rutin',
    subtitle: '02 · Praktik',
    title: 'Build',
    description:
      'Ubah ide menjadi proyek Web3 nyata dengan bimbingan tentang pengembangan, keamanan, optimasi gas, dan deployment.',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80&fm=webp',
    alt: 'Membangun Proyek',
  },
  {
    id: 'routine-share',
    label: 'Program Rutin',
    subtitle: '03 · Diskusi',
    title: 'Share',
    description:
      'Bagikan riset, temuan, dan ide Web3 melalui forum diskusi serta sesi presentasi komunitas.',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80&fm=webp',
    alt: 'Berbagi Wawasan',
  },
  {
    id: 'routine-collab',
    label: 'Program Rutin',
    subtitle: '04 · Kolaborasi',
    title: 'Collab',
    description:
      'Bangun koneksi dengan developer, designer, dan kontributor lain untuk mengerjakan proyek serta hackathon bersama.',
    image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=600&q=80&fm=webp',
    alt: 'Kolaborasi',
  },
];

function loadBundledJson(filename, fallback) {
  try {
    const filePath = path.resolve(BUNDLED_DATA_DIR, filename);
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Abaikan dan gunakan default bawaan
  }
  return fallback;
}

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(EVENTS_FILE)) {
  const initialEvents = IS_VERCEL ? loadBundledJson('events.json', DEFAULT_EVENTS) : DEFAULT_EVENTS;
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(initialEvents, null, 2), 'utf-8');
}
if (!fs.existsSync(ROUTINES_FILE)) {
  const initialRoutines = IS_VERCEL ? loadBundledJson('routines.json', DEFAULT_ROUTINES) : DEFAULT_ROUTINES;
  fs.writeFileSync(ROUTINES_FILE, JSON.stringify(initialRoutines, null, 2), 'utf-8');
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatIndonesianDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_NAMES_ID[monthIdx] || match[2];
  return `${day} ${monthName} ${year}`;
}

function readEvents() {
  try {
    const raw = fs.readFileSync(EVENTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_EVENTS];
    return parsed.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  } catch {
    return [...DEFAULT_EVENTS];
  }
}

function writeEvents(events) {
  const sorted = [...events].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(sorted, null, 2), 'utf-8');
  return sorted;
}

function readRoutines() {
  try {
    const raw = fs.readFileSync(ROUTINES_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_ROUTINES];
  } catch {
    return [...DEFAULT_ROUTINES];
  }
}

function writeRoutines(routines) {
  fs.writeFileSync(ROUTINES_FILE, JSON.stringify(routines, null, 2), 'utf-8');
  return routines;
}

function readStoredAdmin() {
  try {
    if (!fs.existsSync(ADMIN_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.username === 'string' && typeof parsed.passwordHash === 'string' && typeof parsed.salt === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function hasEnvAdmin() {
  return Boolean(
    process.env.ADMIN_USERNAME &&
      process.env.ADMIN_USERNAME.trim() &&
      process.env.ADMIN_PASSWORD &&
      process.env.ADMIN_PASSWORD.trim()
  );
}

function isAdminConfigured() {
  return hasEnvAdmin() || Boolean(readStoredAdmin());
}

function safeStringEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf-8');
  const bufB = Buffer.from(String(b), 'utf-8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password, saltHex) {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function signToken(username) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: username,
      exp: Date.now() + TOKEN_TTL_MS,
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!safeStringEqual(sig, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (!decoded || typeof decoded.sub !== 'string' || typeof decoded.exp !== 'number') return null;
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAdminAuth(req, res, next) {
  const authHeader = req.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Sesi admin diperlukan.' });
  }
  const token = authHeader.slice(7).trim();
  const session = verifyToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Sesi admin tidak valid atau sudah berakhir.' });
  }
  req.adminUser = session.sub;
  return next();
}

function isValidImageUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 512) return false;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return '.png';
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return '.jpg';
  }
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

app.use(express.json({ limit: '8mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// Public events & routine programs endpoint
app.get('/api/events', (_req, res) => {
  res.json({ events: readEvents(), routines: readRoutines() });
});

// Admin setup/auth status
app.get('/api/admin/status', (req, res) => {
  const authHeader = req.get('Authorization') || '';
  const session = authHeader.startsWith('Bearer ') ? verifyToken(authHeader.slice(7).trim()) : null;
  res.json({
    configured: isAdminConfigured(),
    authenticated: Boolean(session),
    username: session ? session.sub : null,
  });
});

// First-run one-time admin claim when env credentials are not set
app.post('/api/admin/setup', (req, res) => {
  if (isAdminConfigured()) {
    return res.status(403).json({ error: 'Akun admin sudah dikonfigurasi.' });
  }
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (username.length < 3 || username.length > 40 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
    return res.status(400).json({ error: 'Username harus 3-40 karakter (huruf, angka, titik, garis bawah, atau strip).' });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'Password minimal 6 karakter.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);

  try {
    fs.writeFileSync(
      ADMIN_FILE,
      JSON.stringify({ username, passwordHash, salt, createdAt: new Date().toISOString() }, null, 2),
      { encoding: 'utf-8', flag: 'wx' }
    );
  } catch {
    return res.status(403).json({ error: 'Akun admin sudah diklaim sebelumnya.' });
  }

  const token = signToken(username);
  return res.status(201).json({ token, username });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  if (!isAdminConfigured()) {
    return res.status(400).json({ error: 'Akun admin belum diatur. Silakan buat akun admin terlebih dahulu.' });
  }

  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi.' });
  }

  let valid = false;
  if (hasEnvAdmin()) {
    const envUser = process.env.ADMIN_USERNAME.trim();
    const envPass = process.env.ADMIN_PASSWORD;
    const userOk = safeStringEqual(username, envUser);
    const passOk = safeStringEqual(password, envPass);
    valid = userOk && passOk;
  } else {
    const stored = readStoredAdmin();
    if (stored) {
      const userOk = safeStringEqual(username, stored.username);
      const candidateHash = hashPassword(password, stored.salt);
      const passOk = safeStringEqual(candidateHash, stored.passwordHash);
      valid = userOk && passOk;
    }
  }

  if (!valid) {
    return res.status(401).json({ error: 'Username atau password salah.' });
  }

  const token = signToken(username);
  return res.json({ token, username });
});

// Admin image upload (base64 data URL)
app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    return res.status(400).json({ error: 'Format gambar tidak didukung. Gunakan PNG, JPG, atau WEBP.' });
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    return res.status(400).json({ error: 'Ukuran gambar maksimal 5 MB.' });
  }

  const ext = detectImageExtension(buffer);
  if (!ext) {
    return res.status(400).json({ error: 'File gambar tidak valid.' });
  }

  const fileName = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, fileName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return res.status(400).json({ error: 'Path penyimpanan tidak valid.' });
  }

  fs.writeFileSync(targetPath, buffer);
  return res.status(201).json({ url: `/uploads/${fileName}` });
});

function validateEventPayload(body) {
  const date = typeof body?.date === 'string' ? body.date.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const location = typeof body?.location === 'string' ? body.location.trim() : '';
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const rawImages = Array.isArray(body?.images) ? body.images : [];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { error: 'Tanggal event wajib menggunakan format YYYY-MM-DD.' };
  }
  if (title.length < 3 || title.length > 140) {
    return { error: 'Judul kegiatan harus 3-140 karakter.' };
  }
  if (description.length < 10 || description.length > 800) {
    return { error: 'Deskripsi kegiatan harus 10-800 karakter.' };
  }
  if (category.length < 2 || category.length > 60) {
    return { error: 'Kategori kegiatan harus 2-60 karakter.' };
  }
  if (location.length < 2 || location.length > 100) {
    return { error: 'Lokasi kegiatan harus 2-100 karakter.' };
  }

  const images = rawImages
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter(isValidImageUrl)
    .slice(0, 8);

  if (images.length === 0) {
    return { error: 'Tambahkan minimal 1 gambar dokumentasi yang valid.' };
  }

  return {
    data: {
      date,
      dateLabel: formatIndonesianDate(date),
      category,
      location,
      title,
      description,
      images,
    },
  };
}

function validateRoutinePayload(body) {
  const label = typeof body?.label === 'string' ? body.label.trim() : '';
  const subtitle = typeof body?.subtitle === 'string' ? body.subtitle.trim() : '';
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const image = typeof body?.image === 'string' ? body.image.trim() : '';

  if (label.length < 2 || label.length > 60) {
    return { error: 'Label program harus 2-60 karakter.' };
  }
  if (subtitle.length < 2 || subtitle.length > 60) {
    return { error: 'Subjudul program harus 2-60 karakter.' };
  }
  if (title.length < 2 || title.length > 140) {
    return { error: 'Judul program harus 2-140 karakter.' };
  }
  if (description.length < 10 || description.length > 800) {
    return { error: 'Deskripsi program harus 10-800 karakter.' };
  }
  if (!isValidImageUrl(image)) {
    return { error: 'Masukkan atau unggah gambar program yang valid.' };
  }

  return {
    data: {
      label,
      subtitle,
      title,
      description,
      image,
      alt: title,
    },
  };
}

// Create timeline event
app.post('/api/admin/events', requireAdminAuth, (req, res) => {
  const validated = validateEventPayload(req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  const newEvent = {
    id: `evt-${crypto.randomUUID().slice(0, 8)}`,
    ...validated.data,
    createdAt: new Date().toISOString(),
  };

  const events = readEvents();
  events.unshift(newEvent);
  const saved = writeEvents(events);

  return res.status(201).json({ event: newEvent, events: saved });
});

// Update published timeline event
app.put('/api/admin/events/:id', requireAdminAuth, (req, res) => {
  const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const events = readEvents();
  const index = events.findIndex((evt) => evt.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }

  const validated = validateEventPayload(req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  const updatedEvent = {
    ...events[index],
    ...validated.data,
    updatedAt: new Date().toISOString(),
  };
  events[index] = updatedEvent;
  const saved = writeEvents(events);

  return res.json({ event: updatedEvent, events: saved });
});

// Delete timeline event
app.delete('/api/admin/events/:id', requireAdminAuth, (req, res) => {
  const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const events = readEvents();
  const nextEvents = events.filter((evt) => evt.id !== id);
  if (nextEvents.length === events.length) {
    return res.status(404).json({ error: 'Event tidak ditemukan.' });
  }
  const saved = writeEvents(nextEvents);
  return res.json({ events: saved });
});

// Update published routine program
app.put('/api/admin/routines/:id', requireAdminAuth, (req, res) => {
  const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const routines = readRoutines();
  const index = routines.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Program rutin tidak ditemukan.' });
  }

  const validated = validateRoutinePayload(req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }

  const updatedRoutine = {
    ...routines[index],
    ...validated.data,
    updatedAt: new Date().toISOString(),
  };
  routines[index] = updatedRoutine;
  const saved = writeRoutines(routines);

  return res.json({ routine: updatedRoutine, routines: saved });
});

// Delete routine program
app.delete('/api/admin/routines/:id', requireAdminAuth, (req, res) => {
  const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  const routines = readRoutines();
  const nextRoutines = routines.filter((item) => item.id !== id);
  if (nextRoutines.length === routines.length) {
    return res.status(404).json({ error: 'Program rutin tidak ditemukan.' });
  }
  const saved = writeRoutines(nextRoutines);
  return res.json({ routines: saved });
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/line-art.js', (_req, res) => {
  res.sendFile(path.join(__dirname, 'line-art.js'));
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

export default app;
