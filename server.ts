import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
  },
});

const RESUME_ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    candidate: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        location: { type: 'string' },
        links: { type: 'array', items: { type: 'string' } },
        headline: { type: 'string' },
        detectedLevel: { type: 'string' },
        summary: { type: 'string' },
      },
      required: ['name', 'email', 'phone', 'location', 'links', 'headline', 'detectedLevel', 'summary'],
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          degree: { type: 'string' },
          field: { type: 'string' },
          institution: { type: 'string' },
          graduationYear: { type: 'string' },
          gpaOrGrade: { type: 'string' },
          highlights: { type: 'string' },
        },
        required: ['degree', 'field', 'institution', 'graduationYear', 'gpaOrGrade', 'highlights'],
      },
    },
    technicalSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          skills: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                status: { type: 'string', enum: ['matched', 'bonus', 'general'] },
                context: { type: 'string' },
              },
              required: ['name', 'status', 'context'],
            },
          },
        },
        required: ['category', 'skills'],
      },
    },
    missingRoleSkills: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          importance: { type: 'string', enum: ['Essential', 'Recommended'] },
          reason: { type: 'string' },
        },
        required: ['name', 'importance', 'reason'],
      },
    },
    workExperience: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          duration: { type: 'string' },
          location: { type: 'string' },
          highlights: { type: 'array', items: { type: 'string' } },
          impactAssessment: {
            type: 'string',
            enum: ['Quantified & Strong', 'Needs Metrics', 'Too Vague'],
          },
        },
        required: ['role', 'company', 'duration', 'location', 'highlights', 'impactAssessment'],
      },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          techStack: { type: 'array', items: { type: 'string' } },
          duration: { type: 'string' },
          description: { type: 'string' },
          impactNote: { type: 'string' },
        },
        required: ['title', 'techStack', 'duration', 'description', 'impactNote'],
      },
    },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          issuer: { type: 'string' },
          year: { type: 'string' },
          relevance: { type: 'string', enum: ['High', 'Moderate', 'General'] },
        },
        required: ['name', 'issuer', 'year', 'relevance'],
      },
    },
    evaluation: {
      type: 'object',
      properties: {
        overallMatchScore: { type: 'integer' },
        atsReadinessScore: { type: 'integer' },
        suitabilityVerdict: {
          type: 'string',
          enum: ['Strong Fit', 'Moderate Fit', 'Developing Fit', 'Needs Tailoring'],
        },
        verdictSummary: { type: 'string' },
        subScores: {
          type: 'object',
          properties: {
            skillsAlignment: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                score: { type: 'integer' },
                rationale: { type: 'string' },
              },
              required: ['label', 'score', 'rationale'],
            },
            experienceAndProjects: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                score: { type: 'integer' },
                rationale: { type: 'string' },
              },
              required: ['label', 'score', 'rationale'],
            },
            educationAndCerts: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                score: { type: 'integer' },
                rationale: { type: 'string' },
              },
              required: ['label', 'score', 'rationale'],
            },
            clarityAndImpact: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                score: { type: 'integer' },
                rationale: { type: 'string' },
              },
              required: ['label', 'score', 'rationale'],
            },
          },
          required: ['skillsAlignment', 'experienceAndProjects', 'educationAndCerts', 'clarityAndImpact'],
        },
        strengths: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              detail: { type: 'string' },
            },
            required: ['title', 'detail'],
          },
        },
        improvementAreas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              section: { type: 'string' },
              priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
              issue: { type: 'string' },
              recommendation: { type: 'string' },
            },
            required: ['section', 'priority', 'issue', 'recommendation'],
          },
        },
        bulletRewrites: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              section: { type: 'string' },
              original: { type: 'string' },
              improved: { type: 'string' },
              reason: { type: 'string' },
            },
            required: ['section', 'original', 'improved', 'reason'],
          },
        },
        actionPlan: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              step: { type: 'string' },
              timeframe: { type: 'string' },
              impact: { type: 'string' },
            },
            required: ['step', 'timeframe', 'impact'],
          },
        },
        atsChecklist: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              check: { type: 'string' },
              passed: { type: 'boolean' },
              note: { type: 'string' },
            },
            required: ['check', 'passed', 'note'],
          },
        },
      },
      required: [
        'overallMatchScore',
        'atsReadinessScore',
        'suitabilityVerdict',
        'verdictSummary',
        'subScores',
        'strengths',
        'improvementAreas',
        'bulletRewrites',
        'actionPlan',
        'atsChecklist',
      ],
    },
  },
  required: [
    'candidate',
    'education',
    'technicalSkills',
    'missingRoleSkills',
    'workExperience',
    'projects',
    'certifications',
    'evaluation',
  ],
};

const BULLET_REFINE_SCHEMA = {
  type: 'object',
  properties: {
    critique: { type: 'string' },
    rewrites: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          angle: { type: 'string' },
          text: { type: 'string' },
          metricsHint: { type: 'string' },
        },
        required: ['angle', 'text', 'metricsHint'],
      },
    },
  },
  required: ['critique', 'rewrites'],
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const errObj = error as { status?: number; message?: string };
      const status = errObj?.status;
      const isRetryable = typeof status === 'number' && status >= 500;
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      await sleep(700 * Math.pow(2, attempt));
    }
  }
  throw lastError;
}

function isRateLimitError(error: unknown): boolean {
  const err = error as { status?: number; message?: string };
  return err?.status === 429 || Boolean(err?.message?.includes('RESOURCE_EXHAUSTED') || err?.message?.includes('too_many_requests'));
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string };
  const msg = err?.message || 'An unexpected error occurred while analyzing the resume.';
  if (msg.includes('API_KEY_INVALID') || (err?.status === 400 && msg.toLowerCase().includes('api key'))) {
    return {
      status: 400,
      message: 'The configured Gemini API key appears invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (err?.status === 403 || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Gemini API permission denied. Please check your API key in Settings > Secrets.',
    };
  }
  if (err?.status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('too_many_requests')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached on the current tier. Please wait a moment and try again, or select a billing-enabled key in Settings > Secrets.',
    };
  }
  return {
    status: typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500,
    message: msg,
  };
}

function clampScore(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function extractJsonObject(raw: string): Record<string, unknown> {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

function isFallbackEligibleError(error: unknown): boolean {
  const err = error as { status?: number; name?: string; message?: string };
  const msg = (err?.message || '').toLowerCase();
  return (
    err?.status === 429 ||
    err?.name === 'AbortError' ||
    msg.includes('resource_exhausted') ||
    msg.includes('too_many_requests') ||
    msg.includes('timeout') ||
    msg.includes('timed out')
  );
}

async function runResumeInteraction(
  systemInstruction: string,
  inputContent: string | Array<{ type: 'document'; mime_type: string; data: string } | { type: 'text'; text: string }>,
  schema: Record<string, unknown>
) {
  try {
    return await withRetry(() =>
      ai.interactions.create(
        {
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: inputContent,
          generation_config: { thinking_level: 'low' },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema,
          },
        },
        { maxRetries: 0, timeout: 22000 }
      )
    );
  } catch (err: unknown) {
    if (!isFallbackEligibleError(err)) {
      throw err;
    }
    return await withRetry(() =>
      ai.interactions.create(
        {
          model: 'gemini-3.5-flash-lite',
          system_instruction: systemInstruction,
          input: inputContent,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema,
          },
        },
        { maxRetries: 0, timeout: 25000 }
      )
    );
  }
}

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

  app.post('/api/analyze', upload.single('resume'), async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
        });
        return;
      }

      const targetRole = String(req.body?.targetRole || '').trim();
      const candidateStage = String(req.body?.candidateStage || 'Fresher / New Graduate').trim();
      const jobDescription = String(req.body?.jobDescription || '').trim();
      const pastedResumeText = String(req.body?.resumeText || '').trim();

      if (!targetRole) {
        res.status(400).json({ error: 'Please specify a target job role for evaluation.' });
        return;
      }

      let fileName = 'Pasted Resume.txt';
      let fileType: 'PDF' | 'DOCX' | 'TEXT' = 'TEXT';
      let fileSizeBytes = Buffer.byteLength(pastedResumeText, 'utf8');
      let pdfBase64: string | null = null;
      let extractedText = pastedResumeText;

      if (req.file) {
        fileName = req.file.originalname || 'resume';
        fileSizeBytes = req.file.size;
        const lowerName = fileName.toLowerCase();
        const mime = (req.file.mimetype || '').toLowerCase();

        if (mime === 'application/pdf' || lowerName.endsWith('.pdf')) {
          fileType = 'PDF';
          pdfBase64 = req.file.buffer.toString('base64');
        } else if (
          mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          lowerName.endsWith('.docx')
        ) {
          fileType = 'DOCX';
          const result = await mammoth.extractRawText({ buffer: req.file.buffer });
          extractedText = (result.value || '').trim();
          if (!extractedText) {
            res.status(400).json({
              error: 'Could not extract readable text from this DOCX file. Please ensure it is not empty or image-only.',
            });
            return;
          }
        } else if (mime === 'text/plain' || lowerName.endsWith('.txt')) {
          fileType = 'TEXT';
          extractedText = req.file.buffer.toString('utf8').trim();
        } else if (lowerName.endsWith('.doc')) {
          res.status(400).json({
            error: 'Legacy .doc format is not supported. Please save or export your resume as .pdf or .docx.',
          });
          return;
        } else {
          res.status(400).json({
            error: 'Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) resume.',
          });
          return;
        }
      } else if (!extractedText) {
        res.status(400).json({
          error: 'Please upload a PDF or DOCX resume file, or paste your resume content.',
        });
        return;
      }

      console.log(`[analyze] start fileType=${fileType} size=${fileSizeBytes} role="${targetRole}"`);

      const systemInstruction = `You are an expert technical recruiter, ATS evaluation specialist, and university career advisor.
Your job is to extract structured information from the provided resume and perform an honest, constructive, evidence-based evaluation against the candidate's target job role and experience stage.

Rules:
1. Extract ONLY facts genuinely present in the resume. Do not invent degrees, companies, skills, projects, or certifications. If a section is absent (e.g., no work experience for a student, or no certifications), return an empty array [] for that section, and use "Not listed" for missing contact fields.
2. Calibrate expectations to the candidate's stage ("${candidateStage}"):
   - For students/freshers, weight academic projects, internships, hackathons, coursework, and foundational skills fairly rather than penalizing them for lacking 5+ years of corporate experience.
3. For technicalSkills: group into clear categories (e.g., "Programming Languages", "Frameworks & Libraries", "Databases & Storage", "Cloud & DevOps", "Core CS & Tools"). Mark each skill status:
   - "matched": directly relevant to the target role or job description
   - "bonus": valuable complementary technical skill
   - "general": general software/productivity skill
4. For missingRoleSkills: list 4 to 8 important skills/keywords expected for "${targetRole}" (and the custom job description if provided) that are missing or underrepresented in the resume.
5. For evaluation scores (0-100 integers): be realistic and calibrated. Explain each sub-score clearly in 1-2 sentences.
6. For bulletRewrites: select 2-4 actual weak or unquantified bullet points/descriptions from the resume and provide specific, high-impact rewritten versions using strong action verbs and realistic metric placeholders (e.g., "[X%]") without fabricating numbers.
7. Keep all prose concise, direct, and immediately actionable.`;

      const evaluationPrompt = `Target Job Role: ${targetRole}
Candidate Stage: ${candidateStage}
${jobDescription ? `\nTarget Job Description:\n${jobDescription}\n` : '\nNo custom job description was supplied; evaluate against industry standards for the target job role above.\n'}
${pdfBase64 ? 'Analyze the attached PDF resume thoroughly and return the structured JSON assessment.' : `\nResume Text:\n"""\n${extractedText}\n"""\n\nAnalyze the resume text thoroughly and return the structured JSON assessment.`}`;

      const inputContent = pdfBase64
        ? [
            {
              type: 'document' as const,
              mime_type: 'application/pdf',
              data: pdfBase64,
            },
            {
              type: 'text' as const,
              text: evaluationPrompt,
            },
          ]
        : evaluationPrompt;

      const interaction = await runResumeInteraction(
        systemInstruction,
        inputContent,
        RESUME_ANALYSIS_SCHEMA
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({
          error: 'The AI analyzer returned an empty response. Please try uploading again.',
        });
        return;
      }

      const parsed = extractJsonObject(rawJson) as Record<string, any>;

      if (parsed?.evaluation) {
        parsed.evaluation.overallMatchScore = clampScore(parsed.evaluation.overallMatchScore);
        parsed.evaluation.atsReadinessScore = clampScore(parsed.evaluation.atsReadinessScore);
        if (parsed.evaluation.subScores) {
          for (const key of ['skillsAlignment', 'experienceAndProjects', 'educationAndCerts', 'clarityAndImpact']) {
            if (parsed.evaluation.subScores[key]) {
              parsed.evaluation.subScores[key].score = clampScore(parsed.evaluation.subScores[key].score);
            }
          }
        }
      }

      const responsePayload = {
        id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        analyzedAt: new Date().toISOString(),
        fileName,
        fileType,
        fileSizeBytes,
        targetRole,
        candidateStage,
        hasCustomJobDescription: Boolean(jobDescription),
        ...parsed,
      };

      console.log(`[analyze] done in ${Date.now() - startedAt}ms`);
      res.json(responsePayload);
    } catch (error: unknown) {
      console.error(`[analyze] error after ${Date.now() - startedAt}ms:`, error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/improve-bullet', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const bullet = String(req.body?.bullet || '').trim();
      const targetRole = String(req.body?.targetRole || 'Software Engineer').trim();
      const section = String(req.body?.section || 'Experience / Project').trim();

      if (!bullet || bullet.length < 8) {
        res.status(400).json({ error: 'Please enter a resume bullet or project description (at least 8 characters).' });
        return;
      }

      const interaction = await runResumeInteraction(
        'You are a precision resume editor. Critique the given resume bullet and provide 3 stronger alternatives tailored to the target role using Action Verb + Context + Measurable Impact. Never invent fake numbers; use bracketed placeholders like [X%] or [N users] where the candidate should insert their actual metrics.',
        `Target Role: ${targetRole}\nSection: ${section}\nOriginal Bullet:\n"${bullet}"`,
        BULLET_REFINE_SCHEMA
      );

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty response from AI editor.' });
        return;
      }

      res.json(extractJsonObject(rawJson));
    } catch (error: unknown) {
      console.error('Bullet refine error:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global API & upload error handler (always JSON for /api/*)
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
