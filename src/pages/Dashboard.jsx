import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { TOOLS, ROUTES } from '../lib/constants.js';

export default function Dashboard() {
  const { profile } = useAuth();
  const needsProfile = !profile?.cv && !profile?.bio;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">
        Welcome{profile?.displayName ? `, ${profile.displayName.split(' ')[0]}` : ''} 👋
      </h1>
      <p className="text-slate-600 mb-6">Pick a tool to get started.</p>

      {needsProfile && (
        <div className="card bg-amber-50 border-amber-200 mb-6">
          <div className="font-semibold text-amber-900">Complete your profile first</div>
          <p className="text-sm text-amber-800 mt-1">
            The Proposal, Cold Email, and CV tools use your saved CV and bio.
          </p>
          <Link to={ROUTES.PROFILE} className="btn-primary mt-3 inline-block">
            Go to Profile
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TOOLS.map((t) => (
          <Link
            key={t.id}
            to={t.path}
            className="card hover:shadow-md hover:border-brand-300 transition block"
          >
            <div className="text-2xl mb-2">{t.icon}</div>
            <div className="font-semibold text-slate-900">{t.name}</div>
            <div className="text-sm text-slate-600 mt-1">{t.description}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
