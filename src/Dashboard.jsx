import { useEffect, useState } from 'react';
import { api } from './api';

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

export default function Dashboard({ token, onSignOut }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/overview', { token }).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(path, options) {
    try { setError(''); await api(path, { token, ...options }); await load(); return true; }
    catch (e) { setError(e.message); return false; }
  }
  async function add(e) {
    e.preventDefault();
    const form = e.target;
    if (await run('/packages', { body: Object.fromEntries(new FormData(form)) })) form.reset();
  }

  return (
    <div className="shell">
    <aside><b>WanderWise Admin</b><a href="#dashboard">Dashboard</a><a href="#bookings">Bookings</a><a href="#packages">Packages</a><button onClick={onSignOut}>Logout</button></aside>
    <main>
      <h1 id="dashboard">Dashboard</h1>
      {error && <p role="alert">{error}</p>}
      {!data ? <p>Loading</p> : <>
        <dl>
          <div><dt>Users</dt><dd>{data.users}</dd></div>
          <div><dt>Bookings</dt><dd>{data.bookings}</dd></div>
          <div><dt>Revenue</dt><dd>{rupees(data.revenue)}</dd></div>
        </dl>
        <h2 id="bookings">Recent bookings</h2>
        <div className="scroll"><table><tbody>
          {data.recent.map((b) => <tr key={b._id}><td>{b.reference}</td><td>{b.user?.name}</td><td>{b.package?.title}</td><td>{rupees(b.amount)}</td><td>{b.status === 'pending' ? <button onClick={() => run(`/bookings/${b._id}`, { method: 'PATCH' })}>Approve</button> : b.status}</td></tr>)}
        </tbody></table></div>
        {!data.recent.length && <p>No bookings yet.</p>}
        <h2 id="packages">Packages</h2>
        <form onSubmit={add}>
          <input name="title" placeholder="Title" required />
          <input name="place" placeholder="Place" required />
          <input name="days" type="number" min="1" placeholder="Days" required />
          <input name="price" type="number" min="1" placeholder="Price per person" required />
          <input name="summary" placeholder="Summary" />
          <button>Add package</button>
        </form>
        <ul>{data.packages.map((p) => (
          <li key={p._id}><span>{p.title}, {rupees(p.price)}</span>
            <button onClick={() => run(`/packages/${p._id}`, { method: 'DELETE' })}>Delete</button></li>
        ))}</ul>
      </>}
    </main>
    </div>
  );
}
