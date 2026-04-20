import { useState } from 'react';
import ToolShell from '../../components/ui/ToolShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { callAI } from '../../services/ai.js';

export default function CvMatcher() {
  const { profile } = useAuth();
  const [jobDescription, setJobDescription] = useState('');
  const [cv, setCv] = useState('');
  const [useProfileCv, setUseProfileCv] = useState(true);
  const [output, setOutput] = useState(null);

  const effectiveCv = useProfileCv ? profile?.cv || '' : cv;

  const onRun = async () => {
    if (!jobDescription.trim()) throw new Error('Paste a job description first.');
    if (!effectiveCv.trim()) throw new Error('No CV on file — add one in Profile or paste below.');
    const { output: result } = await callAI({
      tool: 'cvMatch',
      inputs: { jobDescription, cv: effectiveCv },
    });
    setOutput(result);
  };

  return (
    <ToolShell
      title="CV vs Job Matcher"
      description="See match %, what to highlight, gaps, and interview tips."
      output={output}
      setOutput={setOutput}
      onRun={onRun}
      outputLabel="Match analysis"
      renderOutput={(res) => {
        if (typeof res === 'string') {
          return <pre className="whitespace-pre-wrap text-sm">{res}</pre>;
        }
        return (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold text-brand-700">{res.matchPercentage}%</div>
              <div className="text-sm text-slate-600">{res.summary}</div>
            </div>
            <section>
              <h3 className="font-semibold text-slate-900 mb-1">What to highlight</h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {(res.highlights || []).map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </section>
            <section>
              <h3 className="font-semibold text-slate-900 mb-1">Gaps</h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {(res.gaps || []).map((g, i) => <li key={i}>{g}</li>)}
              </ul>
            </section>
            <section>
              <h3 className="font-semibold text-slate-900 mb-1">Interview tips</h3>
              <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                {(res.interviewTips || []).map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </section>
          </div>
        );
      }}
    >
      <div>
        <label className="label">Job description</label>
        <textarea
          className="textarea min-h-[180px]"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={useProfileCv} onChange={(e) => setUseProfileCv(e.target.checked)} />
          Use CV from my profile
        </label>
      </div>
      {!useProfileCv && (
        <div>
          <label className="label">CV</label>
          <textarea className="textarea min-h-[180px]" value={cv} onChange={(e) => setCv(e.target.value)} />
        </div>
      )}
    </ToolShell>
  );
}
