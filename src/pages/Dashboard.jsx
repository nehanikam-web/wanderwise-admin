import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BookOpen, CalendarCheck, Hotel, MapPin, Route, Users, Utensils, Download } from 'lucide-react';
import { Status, day, inr, useFetch } from '../components/ui';

const COLORS = { pending: '#c9a227', confirmed: '#2b6650', cancelled: '#b91c1c' };

const Chart = ({ title, children }) => (
  <div className="card min-w-0 p-4"><h2 className="mb-3 font-bold">{title}</h2><div className="h-60"><ResponsiveContainer>{children}</ResponsiveContainer></div></div>
);
const Trend = ({ title, data, dataKey = 'count', format }) => (
  <Chart title={title}>
    <AreaChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e3d8bf" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} width={55} /><Tooltip formatter={format} /><Area type="monotone" dataKey={dataKey} name={title} stroke="#123d30" fill="#2b665033" /></AreaChart>
  </Chart>
);
const Views = ({ data }) => (
  <Chart title="Most viewed destinations">
    <BarChart data={data} layout="vertical"><XAxis type="number" fontSize={12} /><YAxis type="category" dataKey="name" width={90} fontSize={12} /><Tooltip /><Bar dataKey="views" fill="#2b6650" radius={4} /></BarChart>
  </Chart>
);

export default function Dashboard() {
  const { data: s, loading, error, reload } = useFetch('/admin/stats');
  if (!s) return <Status loading={loading} error={error} onRetry={reload} />;
  const cards = [['Total Users', s.totals.users, Users], ['Destinations', s.totals.destinations, MapPin], ['Hotels', s.totals.hotels, Hotel], ['Restaurants', s.totals.restaurants, Utensils], ['Trips', s.totals.trips, Route], ['Bookings', s.totals.bookings, CalendarCheck], ['Attractions', s.totals.attractions, MapPin], ['Reviews', s.totals.reviews, BookOpen]];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map(([label, n, Icon]) => <div key={label} className="card min-w-0 p-3"><div className="flex justify-between gap-1 text-xs font-bold text-forest-600">{label}<Icon size={16} className="shrink-0" /></div><p className="mt-1 text-2xl font-extrabold">{n}</p></div>)}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2"><Trend title="Bookings (6 months)" data={s.bookingTrend} /><Views data={s.mostViewed} /></div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card min-w-0 p-4"><h2 className="mb-2 font-bold">Recent registrations</h2>{!s.recentUsers.length && <p className="text-sm">No users yet.</p>}{s.recentUsers.map((u) => <p key={u._id} className="flex justify-between gap-2 border-b border-sand/50 py-2 text-sm"><span className="min-w-0 break-all"><b>{u.name}</b><br />{u.email}</span><span className="shrink-0">{day(u.createdAt)}</span></p>)}</div>
        <div className="card min-w-0 p-4"><h2 className="mb-2 font-bold">Recent activities</h2>{!s.activities.length && <p className="text-sm">No activity yet.</p>}{s.activities.map((a) => <p key={a.at + a.text} className="flex justify-between gap-2 border-b border-sand/50 py-2 text-sm"><span className="min-w-0 break-words">{a.text}</span><span className="shrink-0 text-xs">{day(a.at)}</span></p>)}</div>
      </div>
    </>
  );
}

function downloadCsv(s) {
  const rows = [['Month', 'New users', 'Bookings', 'Confirmed value (INR)'], ...s.userGrowth.map((u, i) => [u.month, u.count, s.bookingTrend[i].count, s.bookingTrend[i].value])];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }));
  link.download = 'wanderwise-report.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

export function Reports() {
  const { data: s, loading, error, reload } = useFetch('/admin/stats');
  if (!s) return <Status loading={loading} error={error} onRetry={reload} />;
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-bold">Reports</h1><button className="btn-primary" onClick={() => downloadCsv(s)}><Download size={15} />Export CSV</button></div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Trend title="New users" data={s.userGrowth} />
        <Trend title="Confirmed booking value (demo)" data={s.bookingTrend} dataKey="value" format={inr} />
        <Chart title="Booking status">
          <PieChart><Pie data={s.bookingStatus} dataKey="value" nameKey="name" outerRadius={85} label>{s.bookingStatus.map((b) => <Cell key={b.name} fill={COLORS[b.name]} />)}</Pie><Tooltip /><Legend /></PieChart>
        </Chart>
        <Views data={s.mostViewed} />
      </div>
    </>
  );
}