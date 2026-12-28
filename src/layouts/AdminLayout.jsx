import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, CalendarCheck, Hotel, Inbox, LayoutDashboard, LogOut, Mail, MapPin, Menu, Settings, Star, Ticket, Users, Utensils, ArrowLeft } from 'lucide-react';

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/users', 'Manage Users', Users], ['/destinations', 'Destinations', MapPin], ['/hotels', 'Hotels', Hotel], ['/restaurants', 'Restaurants', Utensils], ['/attractions', 'Attractions', Ticket], ['/bookings', 'Bookings', CalendarCheck], ['/reviews', 'Reviews', Star], ['/blogs', 'Blogs', BookOpen], ['/messages', 'Contact Messages', Inbox], ['/subscribers', 'Subscribers', Mail], ['/reports', 'Reports', BarChart3], ['/settings', 'Settings', Settings]];

export default function AdminLayout({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);
  const current = NAV.find(([to]) => to === pathname)?.[1];
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
      <aside className={`${open ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-30 w-60 overflow-y-auto bg-forest-950 p-3 text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-auto`}>
        <p className="flex items-center gap-2 p-2 text-lg font-extrabold"><img src="/logo.svg" alt="" className="h-8 w-8" />WanderWise</p>
        <nav className="mt-3 space-y-0.5">
          {NAV.map(([to, label, Icon]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-forest-600' : 'hover:bg-white/10'}`}><Icon size={16} />{label}</NavLink>)}
          <button onClick={onLogout} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10"><LogOut size={16} />Logout</button>
        </nav>
      </aside>
      {open && <button aria-label="Close menu" className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="min-w-0">
        <header className="flex items-center gap-3 border-b border-sand bg-white px-4 py-3">
          <button className="btn-outline lg:!hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={16} /></button>
          {pathname !== '/' && <button className="btn-outline" onClick={() => navigate(-1)}><ArrowLeft size={15} />Back</button>}
          <p className="hidden text-sm sm:block">Admin / <b>{current}</b></p>
          <p className="ml-auto text-sm font-bold">{user.name}</p>
        </header>
        <main className="p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
