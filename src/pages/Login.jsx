import { useState } from 'react';
import { toast } from 'react-toastify';
import { Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.user.role !== 'admin') throw new Error('This account does not have administrator access.');
      onLogin(data.token, data.user);
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };
  return (
    <main className="grid min-h-screen place-items-center bg-forest-950 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3 p-7">
        <img src="/logo.svg" alt="" className="h-12 w-12" />
        <h1 className="text-2xl font-extrabold">WanderWise Admin</h1>
        <label className="block"><span className="label">Email</span><input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block"><span className="label">Password</span>
          <span className="relative block"><input className="input pr-10" type={show ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label="Toggle password" className="absolute top-2 right-3 cursor-pointer" onClick={() => setShow(!show)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
        </label>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
