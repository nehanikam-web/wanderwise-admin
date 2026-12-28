import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import api, { TOKEN } from './services/api';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Resource from './pages/Resource';
import * as Manage from './pages/Manage';
import { Status } from './components/ui';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Reports = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Reports })));

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!sessionStorage.getItem(TOKEN));

  const logout = () => {
    sessionStorage.removeItem(TOKEN);
    setUser(null);
  };
  useEffect(() => {
    window.addEventListener('admin:logout', logout);
    if (sessionStorage.getItem(TOKEN)) {
      api.get('/auth/me').then((r) => (r.data.user.role === 'admin' ? setUser(r.data.user) : logout())).catch(() => {}).finally(() => setReady(true));
    }
    return () => window.removeEventListener('admin:logout', logout);
  }, []);

  if (!ready) return <Status loading />;
  // UI gate only. The API enforces the admin role on every admin request.
  if (!user) return <Login onLogin={(token, u) => { sessionStorage.setItem(TOKEN, token); setUser(u); }} />;

  return (
    <Suspense fallback={<Status loading />}>
      <Routes>
        <Route element={<AdminLayout user={user} onLogout={logout} />}>
          <Route index element={<Dashboard />} />
          {['destinations', 'hotels', 'restaurants', 'attractions', 'blogs'].map((n) => <Route key={n} path={n} element={<Resource key={n} name={n} />} />)}
          <Route path="users" element={<Manage.Users />} />
          <Route path="bookings" element={<Manage.Bookings />} />
          <Route path="reviews" element={<Manage.Reviews />} />
          <Route path="messages" element={<Manage.Messages />} />
          <Route path="subscribers" element={<Manage.Subscribers />} />
          <Route path="settings" element={<Manage.Settings />} />
          <Route path="reports" element={<Reports />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
