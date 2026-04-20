import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROUTES } from '../../lib/constants.js';

export default function Header() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate(ROUTES.LOGIN);
  };

  const name = profile?.displayName || user?.displayName || user?.email || '';

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 py-3">
      <div className="md:hidden font-bold text-brand-700">Freelancer Toolkit</div>
      <div className="flex-1" />
      <div className="flex items-center gap-3">
        {profile?.avatarUrl ? (
          <img src={profile.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-semibold">
            {(name[0] || '?').toUpperCase()}
          </div>
        )}
        <div className="hidden sm:block text-sm text-slate-700">{name}</div>
        <button onClick={handleSignOut} className="btn-ghost">Sign out</button>
      </div>
    </header>
  );
}
