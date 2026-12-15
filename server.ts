import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(__dirname, 'data');
const STATE_FILE = path.resolve(DATA_DIR, 'campus-state.json');

// Confine storage file strictly inside DATA_DIR
if (!STATE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid state file path configuration.');
}

const ALLOWED_CATEGORIES = new Set([
  'academic',
  'library',
  'laboratory',
  'canteen',
  'auditorium',
  'admin',
  'parking',
  'hostel',
  'medical',
  'sports',
  'gate',
  'utility',
]);

interface StoredEnvelope {
  version: number;
  updatedAt: number;
  state: Record<string, unknown>;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStoredEnvelope(): StoredEnvelope | null {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    const raw = fs.readFileSync(STATE_FILE, 'utf8');
    if (!raw.trim()) return null;
    const parsed = JSON.parse(raw) as Partial<StoredEnvelope>;
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.state &&
      typeof parsed.state === 'object' &&
      Array.isArray((parsed.state as { locations?: unknown }).locations)
    ) {
      return {
        version: typeof parsed.version === 'number' ? parsed.version : 1,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        state: parsed.state as Record<string, unknown>,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredEnvelopeAtomic(envelope: StoredEnvelope): void {
  ensureDataDir();
  const tmpFile = path.resolve(
    DATA_DIR,
    `.campus-state.${process.pid}.${Date.now()}.tmp`
  );
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary state path.');
  }
  const serialized = JSON.stringify(envelope, null, 2);
  fs.writeFileSync(tmpFile, serialized, 'utf8');
  fs.renameSync(tmpFile, STATE_FILE);
}

function sanitizeImageValue(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > 2_500_000) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeColor(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed) ? trimmed : undefined;
}

function sanitizeLocations(rawLocations: unknown): Record<string, unknown>[] | null {
  if (!Array.isArray(rawLocations) || rawLocations.length === 0 || rawLocations.length > 500) {
    return null;
  }

  const sanitized: Record<string, unknown>[] = [];
  for (const item of rawLocations) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id.trim().slice(0, 120) : '';
    const name = typeof rec.name === 'string' ? rec.name.trim().slice(0, 160) : '';
    const shortCode = typeof rec.shortCode === 'string' ? rec.shortCode.trim().slice(0, 12) : '';
    const lat = Number(rec.lat);
    const lng = Number(rec.lng);

    if (!id || !name || !shortCode) continue;
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) continue;
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) continue;

    const category =
      typeof rec.category === 'string' && ALLOWED_CATEGORIES.has(rec.category)
        ? rec.category
        : 'academic';

    sanitized.push({
      id,
      name,
      shortCode,
      category,
      markerColor: sanitizeColor(rec.markerColor),
      lat,
      lng,
      description: typeof rec.description === 'string' ? rec.description.slice(0, 2000) : '',
      hours: typeof rec.hours === 'string' ? rec.hours.slice(0, 200) : '8:00 AM – 6:00 PM',
      accessible: Boolean(rec.accessible),
      accessibilityNotes:
        typeof rec.accessibilityNotes === 'string' ? rec.accessibilityNotes.slice(0, 600) : '',
      hasElevator: Boolean(rec.hasElevator),
      hasRamp: Boolean(rec.hasRamp),
      isEmergency: Boolean(rec.isEmergency),
      isGate: Boolean(rec.isGate),
      gateAccessType:
        typeof rec.gateAccessType === 'string' ? rec.gateAccessType.slice(0, 240) : undefined,
      isSample: Boolean(rec.isSample),
      visitCount: Number.isFinite(Number(rec.visitCount)) ? Math.max(0, Number(rec.visitCount)) : 0,
      image: sanitizeImageValue(rec.image),
      floors: Array.isArray(rec.floors) ? rec.floors.slice(0, 30) : [],
    });
  }

  return sanitized.length > 0 ? sanitized : null;
}

function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '')
    .toString()
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (!host) return true;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/campus-state', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    const envelope = readStoredEnvelope();
    if (!envelope) {
      res.json({ exists: false, updatedAt: 0, state: null });
      return;
    }
    res.json({
      exists: true,
      updatedAt: envelope.updatedAt,
      state: envelope.state,
    });
  });

  app.put('/api/campus-state', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');

    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Cross-origin state updates are not permitted.' });
      return;
    }

    if (req.headers['x-requested-with'] !== 'campus-nav') {
      res.status(400).json({ error: 'Missing required request header.' });
      return;
    }

    const body = req.body as {
      updatedAt?: unknown;
      state?: Record<string, unknown>;
    } | null;

    if (!body || typeof body !== 'object' || !body.state || typeof body.state !== 'object') {
      res.status(400).json({ error: 'Invalid campus state payload.' });
      return;
    }

    const sanitizedLocations = sanitizeLocations(body.state.locations);
    if (!sanitizedLocations) {
      res.status(400).json({ error: 'Payload must contain at least one valid campus location.' });
      return;
    }

    const incomingState = body.state;
    const cleanState: Record<string, unknown> = {
      campusInfo:
        incomingState.campusInfo && typeof incomingState.campusInfo === 'object'
          ? incomingState.campusInfo
          : undefined,
      locations: sanitizedLocations,
      departments: Array.isArray(incomingState.departments)
        ? incomingState.departments.slice(0, 200)
        : [],
      facilities: Array.isArray(incomingState.facilities)
        ? incomingState.facilities.slice(0, 200)
        : [],
      pathNodes: Array.isArray(incomingState.pathNodes)
        ? incomingState.pathNodes.slice(0, 1000)
        : [],
      pathEdges: Array.isArray(incomingState.pathEdges)
        ? incomingState.pathEdges.slice(0, 2000)
        : [],
      feedback: Array.isArray(incomingState.feedback)
        ? incomingState.feedback.slice(0, 500)
        : [],
      recentSearches: Array.isArray(incomingState.recentSearches)
        ? incomingState.recentSearches.slice(0, 20)
        : [],
    };

    const existing = readStoredEnvelope();
    const requestedUpdatedAt = Number(body.updatedAt);
    const updatedAt =
      Number.isFinite(requestedUpdatedAt) && requestedUpdatedAt > 0
        ? Math.max(requestedUpdatedAt, (existing?.updatedAt || 0) + 1)
        : Date.now();

    try {
      writeStoredEnvelopeAtomic({
        version: 1,
        updatedAt,
        state: cleanState,
      });
      res.json({ ok: true, updatedAt });
    } catch {
      res.status(500).json({ error: 'Failed to persist campus state.' });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AMC Smart Campus Navigator running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
