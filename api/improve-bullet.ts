import type { ServerResponse } from 'node:http';
import {
  mapGeminiError,
  readJsonBody,
  refineBulletInput,
  sendJson,
  type ServerlessReq,
} from '../lib/resumeService.ts';

export default async function handler(req: ServerlessReq, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  try {
    const bodyObj = await readJsonBody(req);
    const result = await refineBulletInput({
      bullet: String(bodyObj.bullet || ''),
      targetRole: String(bodyObj.targetRole || 'Software Engineer'),
      section: String(bodyObj.section || 'Experience / Project'),
    });
    sendJson(res, result.status, result.body);
  } catch (error: unknown) {
    console.error('[api/improve-bullet] error:', error);
    const mapped = mapGeminiError(error);
    sendJson(res, mapped.status, { error: mapped.message });
  }
}
