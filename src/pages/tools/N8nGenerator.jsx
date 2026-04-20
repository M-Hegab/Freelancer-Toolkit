import { useState } from 'react';
import ToolShell from '../../components/ui/ToolShell.jsx';
import { callAI } from '../../services/ai.js';

export default function N8nGenerator() {
  const [description, setDescription] = useState('');
  const [output, setOutput] = useState(null);

  const onRun = async () => {
    if (!description.trim()) throw new Error('Describe the automation first.');
    const { output: result } = await callAI({
      tool: 'n8n',
      inputs: { description },
    });
    setOutput(result);
  };

  const download = () => {
    const text = typeof output === 'string' ? output : JSON.stringify(output, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (typeof output === 'object' && output?.name)
      ? output.name.replace(/[^\w-]+/g, '-').toLowerCase()
      : 'workflow';
    a.download = `${safeName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ToolShell
      title="n8n Workflow Generator"
      description="Describe an automation in plain English — get ready-to-import n8n JSON."
      output={output}
      setOutput={setOutput}
      onRun={onRun}
      outputLabel="Workflow JSON"
      extraActions={output ? <button onClick={download} className="btn-secondary">Download .json</button> : null}
      renderOutput={(res) => (
        <pre className="whitespace-pre-wrap break-words text-xs text-slate-800 font-mono max-h-[500px] overflow-auto">
          {typeof res === 'string' ? res : JSON.stringify(res, null, 2)}
        </pre>
      )}
    >
      <div>
        <label className="label">Describe the automation</label>
        <textarea
          className="textarea min-h-[180px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. When someone submits my Typeform, add them to Google Sheets and send a Slack notification."
        />
      </div>
    </ToolShell>
  );
}
