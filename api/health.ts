import type { ServerResponse } from 'node:http';
import { sendJson, type ServerlessReq } from '../lib/resumeService.ts';

export default async function handler(_req: ServerlessReq, res: ServerResponse) {
  sendJson(res, 200, { ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
}
