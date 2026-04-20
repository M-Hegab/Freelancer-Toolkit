export function n8nPrompt({ inputs }) {
  const description = inputs?.description || '';

  return [
    {
      role: 'system',
      content:
        'You generate n8n workflow JSON. Output ONLY valid JSON that can be directly imported into n8n via "Import from File" — no markdown fences, no commentary, nothing before or after the JSON. The JSON must include: name, nodes[], connections{}, settings{}, active:false. Each node must have: parameters, id (unique uuid-like string), name (unique), type (e.g. "n8n-nodes-base.webhook", "n8n-nodes-base.httpRequest"), typeVersion, position [x,y]. Use realistic node types that exist in n8n. Connect nodes via the connections object keyed by the SOURCE node name.',
    },
    {
      role: 'user',
      content: `Build an n8n workflow for:
${description}`,
    },
  ];
}
