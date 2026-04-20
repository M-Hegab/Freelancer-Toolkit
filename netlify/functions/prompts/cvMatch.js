export function cvMatchPrompt({ inputs, profile }) {
  const jobDescription = inputs?.jobDescription || '';
  const cv = inputs?.cv || profile?.cv || '';

  return [
    {
      role: 'system',
      content:
        'You are a recruiter assistant. Analyze how well a CV matches a job description. Return STRICT JSON with this shape and nothing else:\n{\n  "matchPercentage": number (0-100),\n  "summary": string (2-3 sentences),\n  "highlights": string[] (things from the CV to emphasize, 3-6 items),\n  "gaps": string[] (things missing or weak, 2-5 items),\n  "interviewTips": string[] (3-5 concrete tips)\n}',
    },
    {
      role: 'user',
      content: `CV:
${cv}

JOB DESCRIPTION:
${jobDescription}`,
    },
  ];
}
