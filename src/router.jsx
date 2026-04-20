import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Profile from './pages/Profile.jsx';
import ProposalWriter from './pages/tools/ProposalWriter.jsx';
import ColdEmail from './pages/tools/ColdEmail.jsx';
import CvMatcher from './pages/tools/CvMatcher.jsx';
import N8nGenerator from './pages/tools/N8nGenerator.jsx';
import MeetingNotes from './pages/tools/MeetingNotes.jsx';
import { ROUTES } from './lib/constants.js';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={ROUTES.DASHBOARD} replace />;
  return children;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<PublicOnly><Login /></PublicOnly>} />
      <Route path={ROUTES.SIGNUP} element={<PublicOnly><Signup /></PublicOnly>} />
      <Route element={<Protected><AppLayout /></Protected>}>
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
        <Route path={ROUTES.PROFILE} element={<Profile />} />
        <Route path={ROUTES.PROPOSAL} element={<ProposalWriter />} />
        <Route path={ROUTES.COLD_EMAIL} element={<ColdEmail />} />
        <Route path={ROUTES.CV_MATCH} element={<CvMatcher />} />
        <Route path={ROUTES.N8N} element={<N8nGenerator />} />
        <Route path={ROUTES.MEETING} element={<MeetingNotes />} />
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  );
}
