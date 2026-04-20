import { useState } from 'react';
import ToolShell from '../../components/ui/ToolShell.jsx';
import { callAI } from '../../services/ai.js';
import { sendEmail } from '../../services/email.js';
import CopyButton from '../../components/ui/CopyButton.jsx';

export default function MeetingNotes() {
  const [notes, setNotes] = useState('');
  const [output, setOutput] = useState(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [sendStatus, setSendStatus] = useState(null);

  const onRun = async () => {
    if (!notes.trim()) throw new Error('Paste notes or a transcript first.');
    const { output: result } = await callAI({
      tool: 'meetingNotes',
      inputs: { notes },
    });
    setOutput(result);
    setSendStatus(null);
  };

  const onSend = async () => {
    if (!recipientEmail.trim()) {
      setSendStatus('Enter a recipient email.');
      return;
    }
    if (!output?.followUpEmail) {
      setSendStatus('No follow-up email to send.');
      return;
    }
    try {
      await sendEmail('followup', {
        to_email: recipientEmail,
        subject: output.followUpEmail.subject,
        message: output.followUpEmail.body,
      });
      setSendStatus('Sent!');
    } catch (err) {
      setSendStatus(err.message || 'Send failed');
    }
  };

  return (
    <ToolShell
      title="Meeting Notes Summarizer"
      description="Paste notes or transcript — get summary, action items, and a follow-up email."
      output={output}
      setOutput={setOutput}
      onRun={onRun}
      outputLabel="Meeting summary"
      renderOutput={(res) => {
        if (typeof res === 'string') {
          return <pre className="whitespace-pre-wrap text-sm">{res}</pre>;
        }
        return (
          <div className="space-y-5">
            <section>
              <h3 className="font-semibold text-slate-900 mb-1">Summary</h3>
              <p className="text-sm text-slate-700">{res.summary}</p>
            </section>
            <section>
              <h3 className="font-semibold text-slate-900 mb-1">Action items</h3>
              <ul className="text-sm text-slate-700 space-y-1">
                {(res.actionItems || []).map((a, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-slate-400">•</span>
                    <span>
                      <strong>{a.owner || 'Unassigned'}:</strong> {a.task}
                      {a.dueDate && <span className="text-slate-500"> (by {a.dueDate})</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            {res.keyDecisions?.length > 0 && (
              <section>
                <h3 className="font-semibold text-slate-900 mb-1">Key decisions</h3>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {res.keyDecisions.map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </section>
            )}
            {res.followUpEmail && (
              <section className="pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-900">Follow-up email</h3>
                  <CopyButton
                    text={`Subject: ${res.followUpEmail.subject}\n\n${res.followUpEmail.body}`}
                    label="Copy email"
                  />
                </div>
                <div className="text-sm">
                  <div className="text-slate-500 text-xs uppercase tracking-wider">Subject</div>
                  <div className="mb-2 text-slate-900">{res.followUpEmail.subject}</div>
                  <div className="text-slate-500 text-xs uppercase tracking-wider">Body</div>
                  <pre className="whitespace-pre-wrap break-words font-sans text-slate-800 mt-1">{res.followUpEmail.body}</pre>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    className="input max-w-xs"
                    type="email"
                    placeholder="recipient@example.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                  />
                  <button onClick={onSend} className="btn-primary">Send via EmailJS</button>
                  {sendStatus && <span className="text-sm text-slate-600">{sendStatus}</span>}
                </div>
              </section>
            )}
          </div>
        );
      }}
    >
      <div>
        <label className="label">Meeting notes or transcript</label>
        <textarea
          className="textarea min-h-[240px]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste your raw notes or a meeting transcript here…"
        />
      </div>
    </ToolShell>
  );
}
