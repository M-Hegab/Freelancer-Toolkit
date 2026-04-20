import { auth } from '../firebase/config.js';

export async function callAI({ tool, inputs, profile, model }) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken();

  const res = await fetch('/.netlify/functions/ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tool, inputs, profile, model }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(body || `AI request failed (${res.status})`);
  }
  return res.json();
}
