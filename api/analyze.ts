import type { ServerResponse } from 'node:http';
import multer from 'multer';
import {
  analyzeResumeInput,
  mapGeminiError,
  readJsonBody,
  runMulterSingle,
  sendJson,
  type ServerlessReq,
} from '../lib/resumeService.ts';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: ServerlessReq, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    let bodyObj: Record<string, unknown> = {};

    if (contentType.includes('multipart/form-data')) {
      await runMulterSingle(req, res);
      bodyObj = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    } else {
      bodyObj = await readJsonBody(req);
    }

    const result = await analyzeResumeInput({
      targetRole: String(bodyObj.targetRole || ''),
      candidateStage: String(bodyObj.candidateStage || 'Fresher / New Graduate'),
      jobDescription: String(bodyObj.jobDescription || ''),
      resumeText: typeof bodyObj.resumeText === 'string' ? bodyObj.resumeText : undefined,
      file: req.file,
    });

    sendJson(res, result.status, result.body);
  } catch (error: unknown) {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        sendJson(res, 400, { error: 'File exceeds the upload size limit.' });
        return;
      }
      sendJson(res, 400, { error: error.message });
      return;
    }
    console.error('[api/analyze] error:', error);
    const mapped = mapGeminiError(error);
    sendJson(res, mapped.status, { error: mapped.message });
  }
}
