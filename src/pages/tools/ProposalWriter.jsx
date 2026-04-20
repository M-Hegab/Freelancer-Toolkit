import { useState } from 'react';
import ToolShell from '../../components/ui/ToolShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { callAI } from '../../services/ai.js';

export default function ProposalWriter() {
  const { profile } = useAuth();
  const [jobPost, setJobPost] = useState('');
  const [tone, setTone] = useState('professional yet warm');
  const [length, setLength] = useState('medium (~200 words)');
  const [output, setOutput] = useState('');

  const hasProfile = !!(profile?.cv || profile?.bio);

  const onRun = async () => {
    if (!jobPost.trim()) throw new Error('Paste a job post first.');
    const { output: text } = await callAI({
      tool: 'proposal',
      inputs: { jobPost, tone, length },
      profile: hasProfile ? profile : null,
    });
    setOutput(text);
  };

  return (
    <ToolShell
      title="Proposal Writer"
      description="Paste a job post — get a personalized proposal using your profile."
      output={output}
      setOutput={setOutput}
      onRun={onRun}
      outputLabel="Proposal"
    >
      {!hasProfile && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
          Fill in your profile (CV or bio) for a personalized proposal.
        </div>
      )}
      <div>
        <label className="label">Job post</label>
        <textarea
          className="textarea min-h-[220px]"
          value={jobPost}
          onChange={(e) => setJobPost(e.target.value)}
          placeholder="Paste the full Upwork / Freelancer job post here…"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Tone</label>
          <select className="input" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option>professional yet warm</option>
            <option>casual and friendly</option>
            <option>confident and direct</option>
            <option>enthusiastic</option>
          </select>
        </div>
        <div>
          <label className="label">Length</label>
          <select className="input" value={length} onChange={(e) => setLength(e.target.value)}>
            <option>short (~100 words)</option>
            <option>medium (~200 words)</option>
            <option>long (~350 words)</option>
          </select>
        </div>
      </div>
    </ToolShell>
  );
}
