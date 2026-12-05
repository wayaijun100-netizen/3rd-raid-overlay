import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { ActiveVfxEvent, OverlaySettings, VfxTriggerType } from './src/types/kabaddi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_TRIGGERS = new Set<VfxTriggerType>([
  'do_or_die',
  'super_tackle',
  'timeout',
  'last_5_min',
  'last_4_min',
  'last_3_min',
  'last_2_min',
  'last_1_min',
]);

let currentEvent: ActiveVfxEvent | null = null;
let clearTimer: ReturnType<typeof setTimeout> | null = null;
let doOrDieCycle = 0;

let currentSettings: OverlaySettings = {
  position: 'bottom-center',
  scale: 100,
  soundEnabled: true,
  durations: {
    do_or_die: 3,
    super_tackle: 3,
    timeout: 3,
    last_5_min: 3,
    last_4_min: 3,
    last_3_min: 3,
    last_2_min: 3,
    last_1_min: 3,
  },
};

const sseClients = new Set<Response>();

function broadcastSse(eventName: string, data: unknown) {
  const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

function clearActiveEvent(broadcast = true) {
  if (clearTimer) {
    clearTimeout(clearTimer);
    clearTimer = null;
  }
  currentEvent = null;
  if (broadcast) {
    broadcastSse('clear', { clearedAt: Date.now() });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, clients: sseClients.size });
  });

  app.get('/api/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);

    const initPayload = `event: init\ndata: ${JSON.stringify({
      activeEvent: currentEvent,
      settings: currentSettings,
    })}\n\n`;
    res.write(initPayload);

    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.post('/api/trigger', (req: Request, res: Response) => {
    const body = req.body as {
      type?: unknown;
      durationSec?: unknown;
      id?: unknown;
      triggeredAt?: unknown;
      colorIndex?: unknown;
    };

    if (typeof body.type !== 'string' || !VALID_TRIGGERS.has(body.type as VfxTriggerType)) {
      res.status(400).json({ error: 'Invalid trigger type. Expected do_or_die, super_tackle, or timeout.' });
      return;
    }

    const triggerType = body.type as VfxTriggerType;
    const rawDuration =
      typeof body.durationSec === 'number' && Number.isFinite(body.durationSec) && body.durationSec >= 0
        ? body.durationSec
        : currentSettings.durations[triggerType];

    clearActiveEvent(false);

    let colorIndex: number | undefined;
    if (triggerType === 'do_or_die') {
      if (typeof body.colorIndex === 'number' && Number.isFinite(body.colorIndex)) {
        colorIndex = Math.abs(Math.floor(body.colorIndex));
        doOrDieCycle = colorIndex + 1;
      } else {
        colorIndex = doOrDieCycle++;
      }
    }

    const event: ActiveVfxEvent = {
      id: typeof body.id === 'string' && body.id.length > 0 ? body.id : `${triggerType}_${Date.now()}`,
      type: triggerType,
      triggeredAt: typeof body.triggeredAt === 'number' ? body.triggeredAt : Date.now(),
      durationSec: rawDuration,
      ...(colorIndex !== undefined ? { colorIndex } : {}),
    };

    currentEvent = event;
    broadcastSse('trigger', event);

    if (rawDuration > 0) {
      clearTimer = setTimeout(() => {
        if (currentEvent?.id === event.id) {
          clearActiveEvent(true);
        }
      }, rawDuration * 1000);
    }

    res.json({ ok: true, event });
  });

  app.post('/api/clear', (_req: Request, res: Response) => {
    clearActiveEvent(true);
    res.json({ ok: true });
  });

  app.post('/api/settings', (req: Request, res: Response) => {
    const body = req.body as Partial<OverlaySettings>;
    const validPositions = new Set(['bottom-center', 'top-center', 'bottom-left', 'bottom-right']);

    if (body.position && validPositions.has(body.position)) {
      currentSettings.position = body.position;
    }
    if (typeof body.scale === 'number' && body.scale >= 75 && body.scale <= 130) {
      currentSettings.scale = Math.round(body.scale);
    }
    if (typeof body.soundEnabled === 'boolean') {
      currentSettings.soundEnabled = body.soundEnabled;
    }
    if (body.durations) {
      for (const key of VALID_TRIGGERS) {
        const val = body.durations[key];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= 300) {
          currentSettings.durations[key] = val;
        }
      }
    }

    broadcastSse('settings', currentSettings);
    res.json({ ok: true, settings: currentSettings });
  });

  if (!IS_PROD) {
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
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KabaddiCast server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
