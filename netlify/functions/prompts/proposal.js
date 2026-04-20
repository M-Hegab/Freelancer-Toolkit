export function proposalPrompt({ inputs, profile }) {
  const jobPost = inputs?.jobPost || '';
  const tone = inputs?.tone || 'professional yet warm';
  const length = inputs?.length || 'medium (~200 words)';

  const profileBlock = profile
    ? `FREELANCER PROFILE
Name: ${profile.displayName || 'N/A'}
Headline: ${profile.headline || 'N/A'}
Bio: ${profile.bio || 'N/A'}
Skills: ${(profile.skills || []).join(', ') || 'N/A'}
CV / Experience:
${profile.cv || '(no CV on file)'}
Links: ${Object.entries(profile.links || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' | ') || 'N/A'}`
    : 'FREELANCER PROFILE: (not provided)';

  return [
    {
      role: 'system',
      content:
        'You write winning Upwork/Freelancer proposals. Output ONLY the proposal text — no preamble, no sign-off markers like "Best regards," unless asked. Hook the client in the first sentence. Reference specifics from the job post. Pull relevant experience from the freelancer profile. End with a clear next step (a question or a call to action). No emojis unless the job post is casual.',
    },
    {
      role: 'user',
      content: `${profileBlock}

JOB POST:
${jobPost}

Write a ${tone}, ${length} proposal.`,
    },
  ];
}
