import { useState } from 'react';
import CopyButton from './CopyButton.jsx';
import Spinner from './Spinner.jsx';

export default function ToolShell({
  title,
  description,
  children,
  onRun,
  output,
  setOutput,
  outputLabel = 'Output',
  renderOutput,
  extraActions,
  runLabel = 'Generate',
  disabled = false,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleRun = async () => {
    setError(null);
    setBusy(true);
    try {
      await onRun();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const outputText = typeof output === 'string' ? output : output ? JSON.stringify(output, null, 2) : '';

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {description && <p className="text-slate-600 mt-1">{description}</p>}
      </div>

      <div className="card mb-4">
        <div className="space-y-4">{children}</div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button onClick={handleRun} disabled={busy || disabled} className="btn-primary">
            {busy ? (
              <span className="flex items-center gap-2"><Spinner /> Working…</span>
            ) : runLabel}
          </button>
          {setOutput && output && (
            <button onClick={() => setOutput('')} className="btn-ghost">Clear</button>
          )}
        </div>
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
            {error}
          </div>
        )}
      </div>

      {output !== undefined && output !== '' && output !== null && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900">{outputLabel}</h2>
            <div className="flex gap-2">
              {extraActions}
              <CopyButton text={outputText} />
            </div>
          </div>
          {renderOutput ? renderOutput(output) : (
            <pre className="whitespace-pre-wrap break-words text-sm text-slate-800 font-sans">
              {outputText}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
