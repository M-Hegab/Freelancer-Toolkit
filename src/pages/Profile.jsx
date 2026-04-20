import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { updateProfile } from '../services/profile.js';
import { uploadToCloudinary } from '../services/cloudinary.js';
import { extractPdfText } from '../services/pdf.js';
import Spinner from '../components/ui/Spinner.jsx';

export default function Profile() {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    displayName: '',
    headline: '',
    bio: '',
    cv: '',
    cvFileUrl: '',
    skills: '',
    links: { website: '', linkedin: '', github: '' },
    avatarUrl: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!profile) return;
    setForm({
      displayName: profile.displayName || '',
      headline: profile.headline || '',
      bio: profile.bio || '',
      cv: profile.cv || '',
      cvFileUrl: profile.cvFileUrl || '',
      skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : '',
      links: {
        website: profile.links?.website || '',
        linkedin: profile.links?.linkedin || '',
        github: profile.links?.github || '',
      },
      avatarUrl: profile.avatarUrl || '',
    });
  }, [profile]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setLink = (k, v) => setForm((f) => ({ ...f, links: { ...f.links, [k]: v } }));

  const onAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setStatus(null);
    try {
      const { url } = await uploadToCloudinary(file, { resourceType: 'image', folder: 'avatars' });
      set('avatarUrl', url);
      await updateProfile(user.uid, { avatarUrl: url });
      setStatus('Avatar updated.');
    } catch (err) {
      setStatus(`Avatar upload failed: ${err.message}`);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onCv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    setStatus(null);
    try {
      let text = '';
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        text = await extractPdfText(file);
      }
      const { url } = await uploadToCloudinary(file, { resourceType: 'raw', folder: 'cvs' });
      setForm((f) => ({ ...f, cvFileUrl: url, cv: text || f.cv }));
      setStatus(text ? 'CV uploaded and text extracted.' : 'CV uploaded. Paste your text below if extraction failed.');
    } catch (err) {
      setStatus(`CV upload failed: ${err.message}`);
    } finally {
      setUploadingCv(false);
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      await updateProfile(user.uid, {
        displayName: form.displayName,
        headline: form.headline,
        bio: form.bio,
        cv: form.cv,
        cvFileUrl: form.cvFileUrl,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        links: form.links,
        avatarUrl: form.avatarUrl,
      });
      setStatus('Saved.');
    } catch (err) {
      setStatus(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Your profile</h1>
      <p className="text-slate-600 mb-6">The tools use this to personalize their output.</p>

      <form onSubmit={onSave} className="space-y-6">
        <div className="card">
          <div className="flex items-center gap-4 mb-4">
            {form.avatarUrl ? (
              <img src={form.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xl font-semibold">
                {(form.displayName[0] || '?').toUpperCase()}
              </div>
            )}
            <label className="btn-secondary cursor-pointer">
              {uploadingAvatar ? <span className="flex items-center gap-2"><Spinner /> Uploading…</span> : 'Upload avatar'}
              <input type="file" accept="image/*" className="hidden" onChange={onAvatar} disabled={uploadingAvatar} />
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Display name</label>
              <input className="input" value={form.displayName} onChange={(e) => set('displayName', e.target.value)} />
            </div>
            <div>
              <label className="label">Headline</label>
              <input className="input" value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="e.g. Full-stack developer" />
            </div>
          </div>
        </div>

        <div className="card">
          <label className="label">Short bio</label>
          <textarea className="textarea" value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="One paragraph about you — used by Cold Email." />
          <div className="mt-4">
            <label className="label">Skills (comma separated)</label>
            <input className="input" value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="React, Node.js, AWS" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-2">
            <label className="label mb-0">CV / Resume</label>
            <label className="btn-secondary cursor-pointer text-xs">
              {uploadingCv ? <span className="flex items-center gap-2"><Spinner /> Uploading…</span> : 'Upload PDF'}
              <input type="file" accept="application/pdf" className="hidden" onChange={onCv} disabled={uploadingCv} />
            </label>
          </div>
          {form.cvFileUrl && (
            <a href={form.cvFileUrl} target="_blank" rel="noreferrer" className="text-sm text-brand-600 block mb-2">
              View uploaded file
            </a>
          )}
          <textarea className="textarea min-h-[200px]" value={form.cv} onChange={(e) => set('cv', e.target.value)} placeholder="Paste your CV text here, or upload a PDF above to auto-extract." />
          <p className="text-xs text-slate-500 mt-2">Used by Proposal Writer and CV vs Job Matcher.</p>
        </div>

        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Website</label>
              <input className="input" value={form.links.website} onChange={(e) => setLink('website', e.target.value)} />
            </div>
            <div>
              <label className="label">LinkedIn</label>
              <input className="input" value={form.links.linkedin} onChange={(e) => setLink('linkedin', e.target.value)} />
            </div>
            <div>
              <label className="label">GitHub</label>
              <input className="input" value={form.links.github} onChange={(e) => setLink('github', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save profile'}
          </button>
          {status && <span className="text-sm text-slate-600">{status}</span>}
        </div>
      </form>
    </div>
  );
}
