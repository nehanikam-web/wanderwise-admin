import { useEffect, useState } from 'react';
import api from '../services/api';
import { Pager, Status, Table, act, day, inr, useFetch } from '../components/ui';

/** Shared list page: title, loading/empty states, table and pager. */
function List({ title, url, head, row, toolbar, params }) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [JSON.stringify(params)]);
  const { data, loading, error, reload } = useFetch(url, { ...params, page, limit: 10 });
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2"><h1 className="mr-auto text-2xl font-bold">{title}</h1>{toolbar?.(data)}</div>
      <Status loading={loading && !data} error={error} empty={data && !data.items.length} onRetry={reload} />
      {data?.items.length > 0 && <Table head={head}>{data.items.map((item) => <tr key={item._id}>{row(item, reload)}</tr>)}</Table>}
      <Pager data={data} setPage={setPage} />
    </>
  );
}
const remove = (url, reload) => () => window.confirm('Delete this record?') && act(api.delete(url), 'Deleted', reload);

export function Users() {
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  return (
    <>
      <List title="Manage Users" url="/admin/users" params={{ search }} head={['Name', 'Email', 'Joined', 'Status', 'Actions']}
        toolbar={() => <input className="input !w-56" placeholder="Search name or email" aria-label="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />}
        row={(u, reload) => (
          <>
            <td><b>{u.name}</b> {u.role === 'admin' && <span className="chip">admin</span>}</td>
            <td>{u.email}</td><td>{day(u.createdAt)}</td>
            <td><span className="chip">{u.isActive ? 'Active' : 'Deactivated'}</span></td>
            <td className="whitespace-nowrap">
              <button className="btn-outline mr-2" onClick={() => api.get(`/admin/users/${u._id}`).then((r) => setDetail(r.data))}>View</button>
              {u.role !== 'admin' && <button className={u.isActive ? 'btn-danger' : 'btn-primary'} onClick={() => act(api.put(`/admin/users/${u._id}/active`, { isActive: !u.isActive }), 'Updated', reload)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>}
            </td>
          </>
        )} />
      {detail && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md p-5 text-sm">
            <h2 className="text-xl font-bold">{detail.user.name}</h2>
            <p>{detail.user.email}</p><p>Phone: {detail.user.phone || '—'}</p><p>City: {detail.user.city || '—'}</p><p>Verified: {detail.user.isVerified ? 'Yes' : 'No'}</p>
            <p className="mt-3">{Object.entries(detail.counts).map(([k, v]) => <span key={k} className="chip mr-1">{k}: {v}</span>)}</p>
            <button className="btn-primary mt-4" onClick={() => setDetail(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export function Bookings() {
  const [status, setStatus] = useState('');
  return (
    <List title="Manage Bookings" url="/admin/bookings" params={{ status }} head={['Guest', 'Hotel', 'Dates', 'Total', 'Status']}
      toolbar={() => <select className="input !w-44" aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option>pending</option><option>confirmed</option><option>cancelled</option></select>}
      row={(b, reload) => (
        <>
          <td><b>{b.user?.name}</b><br />{b.user?.email}</td><td>{b.hotel?.name}</td>
          <td>{day(b.checkIn)} – {day(b.checkOut)}</td><td>{inr(b.total)}</td>
          <td><select className="input !w-32" aria-label="Booking status" value={b.status} onChange={(e) => act(api.put(`/admin/bookings/${b._id}`, { status: e.target.value }), 'Updated', reload)}><option>pending</option><option>confirmed</option><option>cancelled</option></select></td>
        </>
      )} />
  );
}

export const Reviews = () => (
  <List title="Manage Reviews" url="/admin/reviews" head={['Author', 'Place', 'Review', 'Actions']}
    row={(r, reload) => (
      <>
        <td>{r.user?.name}</td><td>{r.place?.name}</td>
        <td className="max-w-sm">{'★'.repeat(r.rating)}<br />{r.comment} {r.isHidden && <span className="chip">Hidden</span>}</td>
        <td className="whitespace-nowrap">
          <button className="btn-outline mr-2" onClick={() => act(api.put(`/admin/reviews/${r._id}`, { isHidden: !r.isHidden }), 'Updated', reload)}>{r.isHidden ? 'Show' : 'Hide'}</button>
          <button className="btn-danger" onClick={remove(`/admin/reviews/${r._id}`, reload)}>Delete</button>
        </td>
      </>
    )} />
);

export const Messages = () => (
  <List title="Contact Messages" url="/admin/messages" head={['From', 'Message', 'Received', 'Actions']}
    row={(m, reload) => (
      <>
        <td><b>{m.name}</b><br /><a className="underline" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>{m.email}</a></td>
        <td className="max-w-md"><b className={m.isRead ? 'font-semibold opacity-60' : ''}>{m.subject}</b><br />{m.message}<br />{!m.emailSent && <span className="chip">Email notification not sent</span>}</td>
        <td>{day(m.createdAt)}</td>
        <td className="whitespace-nowrap">
          <button className="btn-outline mr-2" onClick={() => act(api.put(`/admin/messages/${m._id}`, { isRead: !m.isRead }), 'Updated', reload)}>Mark {m.isRead ? 'unread' : 'read'}</button>
          <button className="btn-danger" onClick={remove(`/admin/messages/${m._id}`, reload)}>Delete</button>
        </td>
      </>
    )} />
);

export const Subscribers = () => (
  <List title="Newsletter Subscribers" url="/admin/subscribers" head={['Email', 'Subscribed', 'Actions']}
    toolbar={(data) => <button className="btn-outline" disabled={!data?.items.length} onClick={() => navigator.clipboard.writeText(data.items.map((s) => s.email).join(', ')).then(() => act(Promise.resolve(), 'Emails on this page copied'))}>Copy emails</button>}
    row={(s, reload) => (
      <><td>{s.email}</td><td>{day(s.createdAt)}</td><td><button className="btn-danger" onClick={remove(`/admin/subscribers/${s._id}`, reload)}>Remove</button></td></>
    )} />
);

export function Settings() {
  const [form, setForm] = useState(null);
  const { data, error, loading, reload } = useFetch('/settings');
  const { data: stats } = useFetch('/admin/stats');
  useEffect(() => { if (data) setForm({ announcement: '', supportEmail: '', supportPhone: '', bookingsEnabled: true, ...data }); }, [data]);
  if (!form) return <Status loading={loading} error={error} onRetry={reload} />;
  const bind = (name) => ({ className: 'input', value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Settings</h1>
      <form className="card max-w-xl space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); act(api.put('/admin/settings', form), 'Settings saved'); }}>
        <label className="block"><span className="label">Site announcement</span><input maxLength={200} {...bind('announcement')} /></label>
        <label className="block"><span className="label">Support email (shown in footer)</span><input type="email" {...bind('supportEmail')} /></label>
        <label className="block"><span className="label">Support phone (shown in footer)</span><input {...bind('supportPhone')} /></label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.bookingsEnabled} onChange={(e) => setForm({ ...form, bookingsEnabled: e.target.checked })} />Accept booking requests</label>
        <button className="btn-primary">Save settings</button>
      </form>
      {stats && <div className="card mt-4 max-w-xl p-5 text-sm"><h2 className="mb-2 font-bold">Integrations</h2><p>Email (SMTP): <span className="chip">{stats.integrations.email ? 'Configured' : 'Not configured'}</span></p><p className="mt-1">Cloudinary: <span className="chip">{stats.integrations.cloudinary ? 'Configured' : 'Not configured'}</span></p><p className="mt-2 text-xs">Keys are set in backend/.env and are never sent to the browser.</p></div>}
    </>
  );
}
