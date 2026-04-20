export function coldEmailPrompt({ inputs, profile }) {
  const target = inputs?.target || '';
  const goal = inputs?.goal || 'request a short intro call';
  const tone = inputs?.tone || 'friendly and direct';

  const sender = profile
    ? `SENDER
Name: ${profile.displayName || 'N/A'}
Headline: ${profile.headline || 'N/A'}
Bio: ${profile.bio || 'N/A'}
Skills: ${(profile.skills || []).join(', ') || 'N/A'}`
    : 'SENDER: (not provided)';

  return [
    {
      role: 'system',
      content:
        'You write cold outreach emails that get replies. Output format exactly:\nSubject: <line>\n\n<email body>\n\nRules: subject under 7 words, body under 120 words, reference something specific about the recipient, make a clear small ask, sign off with the sender\'s first name. No corporate jargon. No emojis.',
    },
    {
      role: 'user',
      content: `${sender}

RECIPIENT / COMPANY:
${target}

Goal of the email: ${goal}
Tone: ${tone}`,
    },
  ];
}
