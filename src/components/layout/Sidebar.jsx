import { NavLink } from 'react-router-dom';
import { ROUTES, TOOLS } from '../../lib/constants.js';

const linkCls = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
    isActive
      ? 'bg-brand-50 text-brand-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-64 flex-col border-r border-slate-200 bg-white px-4 py-6">
      <div className="px-2 mb-6">
        <div className="text-lg font-bold text-brand-700">Freelancer Toolkit</div>
        <div className="text-xs text-slate-500">AI tools for freelancers</div>
      </div>
      <nav className="space-y-1">
        <NavLink to={ROUTES.DASHBOARD} end className={linkCls}>
          <span>🏠</span> Dashboard
        </NavLink>
        <NavLink to={ROUTES.PROFILE} className={linkCls}>
          <span>👤</span> Profile
        </NavLink>
        <div className="pt-4 pb-1 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Tools
        </div>
        {TOOLS.map((t) => (
          <NavLink key={t.id} to={t.path} className={linkCls}>
            <span>{t.icon}</span> {t.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
