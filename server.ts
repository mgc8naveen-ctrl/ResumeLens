import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  analyzeResumeInput,
  mapGeminiError,
  refineBulletInput,
  uploadMiddleware,
} from './lib/resumeService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection in server:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception in server:', err);
});

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/analyze', uploadMiddleware.single('resume'), async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const result = await analyzeResumeInput({
        targetRole: String(req.body?.targetRole || ''),
        candidateStage: String(req.body?.candidateStage || 'Fresher / New Graduate'),
        jobDescription: String(req.body?.jobDescription || ''),
        resumeText: typeof req.body?.resumeText === 'string' ? req.body.resumeText : undefined,
        file: req.file
          ? {
              originalname: req.file.originalname,
              mimetype: req.file.mimetype,
              size: req.file.size,
              buffer: req.file.buffer,
            }
          : undefined,
      });
      console.log(`[analyze] status=${result.status} duration=${Date.now() - startedAt}ms`);
      res.status(result.status).json(result.body);
    } catch (error: unknown) {
      console.error(`[analyze] error after ${Date.now() - startedAt}ms:`, error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/improve-bullet', async (req: Request, res: Response) => {
    try {
      const result = await refineBulletInput({
        bullet: String(req.body?.bullet || ''),
        targetRole: String(req.body?.targetRole || 'Software Engineer'),
        section: String(req.body?.section || 'Experience / Project'),
      });
      res.status(result.status).json(result.body);
    } catch (error: unknown) {
      console.error('Bullet refine error:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'File exceeds the 10 MB upload limit.' });
        return;
      }
      res.status(400).json({ error: err.message });
      return;
    }
    if (req.path.startsWith('/api/')) {
      const msg = err instanceof Error ? err.message : 'Unexpected server error.';
      res.status(500).json({ error: msg });
      return;
    }
    next(err);
  });

  if (!IS_PROD) {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      })
    );
    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Resume Analyzer server running at http://0.0.0.0:${PORT}`);
  });
}

createApp();
