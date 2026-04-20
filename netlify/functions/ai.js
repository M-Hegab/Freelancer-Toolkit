import admin from 'firebase-admin';
import { proposalPrompt } from './prompts/proposal.js';
import { coldEmailPrompt } from './prompts/coldEmail.js';
import { cvMatchPrompt } from './prompts/cvMatch.js';
import { n8nPrompt } from './prompts/n8n.js';
import { meetingNotesPrompt } from './prompts/meetingNotes.js';

const PROMPTS = {
  proposal: proposalPrompt,
  coldEmail: coldEmailPrompt,
  cvMatch: cvMatchPrompt,
  n8n: n8nPrompt,
  meetingNotes: meetingNotesPrompt,
};

const JSON_TOOLS = new Set(['cvMatch', 'n8n', 'meetingNotes']);

class ConfigError extends Error {}
class AuthError extends Error {}

let initializedApp = null;

function initAdmin() {
  const raw = process.env.FIREBASE_ADMIN_SDK;
  if (!raw) return null;
  let creds;
  try {
    creds = JSON.parse(raw);
  } catch {
    throw new ConfigError('FIREBASE_ADMIN_SDK is not valid JSON');
  }
  if (!initializedApp) {
    initializedApp = admin.apps.length
      ? admin.app()
      : admin.initializeApp({ credential: admin.credential.cert(creds) });
  }
  return initializedApp;
}

async function verifyToken(req) {
  const app = initAdmin();
  if (!app) {
    if (process.env.NETLIFY_DEV === 'true') {
      console.warn('[ai function] netlify dev, FIREBASE_ADMIN_SDK unset — token NOT verified.');
      return { uid: 'dev', skipped: true };
    }
    throw new ConfigError(
      'FIREBASE_ADMIN_SDK env var is not set. Paste the service-account JSON (single line) ' +
      'into Netlify site environment variables.',
    );
  }
  const header = req.headers.get('authorization') || '';
  const match = header.match(/^Bearer (.+)$/);
  if (!match) throw new AuthError('Missing Authorization bearer token');
  const decoded = await admin.auth().verifyIdToken(match[1]);
  return { uid: decoded.uid };
}

function extractJson(text) {
  const trimmed = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  return JSON.parse(trimmed);
}

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    await verifyToken(req);
  } catch (err) {
    const status = err instanceof ConfigError ? 503 : 401;
    return new Response(err.message, { status });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return new Response('OPENROUTER_API_KEY missing', { status: 500 });

  const { tool, inputs, profile, model } = await req.json();
  const builder = PROMPTS[tool];
  if (!builder) return new Response(`Unknown tool: ${tool}`, { status: 400 });

  const messages = builder({ inputs: inputs || {}, profile: profile || null });
  const isJson = JSON_TOOLS.has(tool);

  const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || '',
      'X-Title': process.env.OPENROUTER_APP_NAME || 'Freelancer Toolkit',
    },
    body: JSON.stringify({
      model: model || process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
      messages,
      temperature: 0.7,
      ...(isJson ? { response_format: { type: 'json_object' } } : {}),
    }),
  });

  if (!orRes.ok) {
    const body = await orRes.text();
    return new Response(`OpenRouter error (${orRes.status}): ${body}`, { status: 502 });
  }

  const data = await orRes.json();
  const text = data.choices?.[0]?.message?.content?.trim() || '';

  if (isJson) {
    try {
      const parsed = extractJson(text);
      return Response.json({ output: parsed });
    } catch {
      return Response.json({ output: text, parseError: true });
    }
  }

  return Response.json({ output: text });
};

export const config = { path: '/.netlify/functions/ai' };
