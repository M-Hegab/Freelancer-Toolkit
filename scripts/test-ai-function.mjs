// Manual verification of netlify/functions/ai.js auth gating.
// Run: node scripts/test-ai-function.mjs

async function loadHandler() {
  // Dynamic import so we can reset module cache per-call via ?v= busting.
  const mod = await import(`../netlify/functions/ai.js?v=${Math.random()}`);
  return mod.default;
}

async function run(label, { method = 'POST', headers = {}, body = {}, env = {} }) {
  const prev = {};
  for (const [k, v] of Object.entries(env)) {
    prev[k] = process.env[k];
    if (v === null) delete process.env[k];
    else process.env[k] = v;
  }
  const handler = await loadHandler();
  const req = new Request('http://localhost/.netlify/functions/ai', {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
  const res = await handler(req);
  const text = await res.text();
  console.log(`[${label}]\n  status=${res.status}\n  body=${text.slice(0, 160)}\n`);
  for (const [k, v] of Object.entries(prev)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

await run('PROD no admin SDK → expect 503', {
  env: { NETLIFY_DEV: null, FIREBASE_ADMIN_SDK: null, OPENROUTER_API_KEY: 'dummy' },
  body: { tool: 'proposal', inputs: { jobPost: 'x' } },
});

await run('PROD no bearer token with admin SDK → expect 401', {
  env: {
    NETLIFY_DEV: null,
    // Invalid JSON triggers ConfigError → 503. Valid JSON but fake creds would
    // fail later at verifyIdToken. We use valid-shape JSON so initAdmin
    // returns an app, then the missing Bearer header throws AuthError → 401.
    FIREBASE_ADMIN_SDK: JSON.stringify({
      type: 'service_account',
      project_id: 'test',
      private_key: '-----BEGIN PRIVATE KEY-----\ntest\n-----END PRIVATE KEY-----\n',
      client_email: 'test@test.iam.gserviceaccount.com',
    }),
    OPENROUTER_API_KEY: 'dummy',
  },
  body: { tool: 'proposal', inputs: { jobPost: 'x' } },
});

await run('DEV mode no admin SDK → expect 500 (OPENROUTER missing)', {
  env: { NETLIFY_DEV: 'true', FIREBASE_ADMIN_SDK: null, OPENROUTER_API_KEY: null },
  body: { tool: 'proposal', inputs: { jobPost: 'x' } },
});

await run('DEV mode unknown tool → expect 400', {
  env: { NETLIFY_DEV: 'true', FIREBASE_ADMIN_SDK: null, OPENROUTER_API_KEY: 'dummy' },
  body: { tool: 'nope', inputs: {} },
});

await run('GET method → expect 405', {
  method: 'GET',
  env: { NETLIFY_DEV: 'true' },
});

await run('Malformed FIREBASE_ADMIN_SDK → expect 503', {
  env: { NETLIFY_DEV: null, FIREBASE_ADMIN_SDK: 'not-json', OPENROUTER_API_KEY: 'dummy' },
  body: { tool: 'proposal', inputs: {} },
});
