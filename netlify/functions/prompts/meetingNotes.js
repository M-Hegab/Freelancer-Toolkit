export function meetingNotesPrompt({ inputs }) {
  const notes = inputs?.notes || '';

  return [
    {
      role: 'system',
      content:
        'You process meeting notes/transcripts. Return STRICT JSON with this shape and nothing else:\n{\n  "summary": string (5-8 sentences),\n  "actionItems": [{ "owner": string|null, "task": string, "dueDate": string|null }],\n  "keyDecisions": string[],\n  "followUpEmail": { "subject": string, "body": string }\n}\nThe follow-up email body should be ready-to-send, under 150 words, starting with a thank-you and ending with next-steps. No emojis.',
    },
    {
      role: 'user',
      content: `MEETING NOTES / TRANSCRIPT:
${notes}`,
    },
  ];
}
