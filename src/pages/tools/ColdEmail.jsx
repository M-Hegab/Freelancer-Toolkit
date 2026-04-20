import { useMemo, useState } from 'react';
import ToolShell from '../../components/ui/ToolShell.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { callAI } from '../../services/ai.js';
import { sendEmail } from '../../services/email.js';
import { uploadToCloudinary } from '../../services/cloudinary.js';

function parseEmail(text) {
  if (!text) return { subject: '', body: '' };
  const match = text.match(/^Subject:\s*(.+?)\n+([\s\S]+)$/m);
  if (match) return { subject: match[1].trim(), body: match[2].trim() };
  return { subject: '', body: text.trim() };
}

export default function ColdEmail() {
  const { profile } = useAuth();
  const [target, setTarget] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [goal, setGoal] = useState('request a short intro call');
  const [tone, setTone] = useState('friendly and direct');
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [output, setOutput] = useState('');
  const [sendStatus, setSendStatus] = useState(null);

  const parsed = useMemo(() => parseEmail(output), [output]);
  const hasProfile = !!(profile?.bio || profile?.cv);

  const onRun = async () => {
    if (!target.trim()) throw new Error('Enter a company or prospect description first.');
    const { output: text } = await callAI({
      tool: 'coldEmail',
      inputs: { target, goal, tone },
      profile: hasProfile ? profile : null,
    });
    setOutput(text);
    setSendStatus(null);
  };

  const onAttach = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map((f) => uploadToCloudinary(f, { resourceType: 'image', folder: 'cold-email' })),
      );
      setAttachments((prev) => [...prev, ...uploaded.map((u, i) => ({ url: u.url, name: files[i].name }))]);
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const onSend = async () => {
    setSendStatus(null);
    if (!recipientEmail.trim()) {
      setSendStatus('Enter a recipient email first.');
      return;
    }
    try {
      const attachmentsBlock = attachments.length
        ? `\n\nAttachments:\n${attachments.map((a) => `- ${a.name}: ${a.url}`).join('\n')}`
        : '';
      await sendEmail('cold', {
        to_email: recipientEmail,
        from_name: profile?.displayName || '',
        subject: parsed.subject || 'Quick hello',
        message: `${parsed.body}${attachmentsBlock}`,
      });
      setSendStatus('Sent!');
    } catch (err) {
      setSendStatus(err.message || 'Send failed');
    }
  };

  return (
    <ToolShell
      title="Cold Email Personalizer"
      description="Enter a company or prospect — get a personalized cold email, ready to send."
      output={output}
      setOutput={setOutput}
      onRun={onRun}
      outputLabel="Email"
      renderOutput={(text) => {
        const p = parseEmail(text);
        return (
          <div className="space-y-3">
            {p.subject && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subject</div>
                <div className="text-slate-900">{p.subject}</div>
              </div>
            )}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Body</div>
              <pre className="whitespace-pre-wrap break-words text-sm text-slate-800 font-sans mt-1">{p.body}</pre>
            </div>
            {attachments.length > 0 && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Attachments</div>
                <ul className="text-sm text-slate-700 mt-1 space-y-1">
                  {attachments.map((a, i) => (
                    <li key={i}><a href={a.url} target="_blank" rel="noreferrer" className="text-brand-600">{a.name}</a></li>
                  ))}
                </ul>
              </div>
            )}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div>
                <label className="label">Recipient email</label>
                <input
                  className="input"
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="prospect@example.com"
                />
              </div>
              <div className="flex items-center gap-2">
                <button onClick={onSend} className="btn-primary">Send via EmailJS</button>
                {sendStatus && <span className="text-sm text-slate-600">{sendStatus}</span>}
              </div>
            </div>
          </div>
        );
      }}
    >
      <div>
        <label className="label">Company / prospect</label>
        <textarea
          className="textarea"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Company name, what they do, anything specific you know about them…"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Goal</label>
          <input className="input" value={goal} onChange={(e) => setGoal(e.target.value)} />
        </div>
        <div>
          <label className="label">Tone</label>
          <select className="input" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option>friendly and direct</option>
            <option>warm and personal</option>
            <option>concise and professional</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Inline image attachments (optional)</label>
        <label className="btn-secondary cursor-pointer inline-flex">
          {uploading ? <span className="flex items-center gap-2"><Spinner /> Uploading…</span> : 'Add images'}
          <input type="file" accept="image/*" multiple className="hidden" onChange={onAttach} disabled={uploading} />
        </label>
        {attachments.length > 0 && (
          <ul className="mt-2 text-sm text-slate-700 space-y-1">
            {attachments.map((a, i) => (
              <li key={i} className="flex items-center gap-2">
                <a href={a.url} target="_blank" rel="noreferrer" className="text-brand-600">{a.name}</a>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))}
                  className="text-xs text-slate-500 hover:text-red-600"
                >
                  remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolShell>
  );
}
