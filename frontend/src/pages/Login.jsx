import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setToken } from '../services/api.js';

export default function Login() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const fn = tab === 'login' ? api.login : api.register;
      const body = tab === 'login' ? { email, password } : { name, email, password };
      const res = await fn(body);
      setToken(res.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-50">
      <div className="w-full max-w-sm rounded-md border border-stone-200 bg-white p-6">
        <div className="mb-6 flex items-center gap-3 text-lg font-semibold">
          <span className="grid size-10 place-items-center rounded-md bg-mint text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          </span>
          Job Tracker
        </div>

        <div className="mb-6 flex rounded-md bg-stone-100 p-1">
          <button className={`flex-1 rounded-md py-2 text-sm font-medium ${tab === 'login' ? 'bg-white text-ink shadow-sm' : 'text-stone-500'}`} onClick={() => setTab('login')}>Entrar</button>
          <button className={`flex-1 rounded-md py-2 text-sm font-medium ${tab === 'register' ? 'bg-white text-ink shadow-sm' : 'text-stone-500'}`} onClick={() => setTab('register')}>Registro</button>
        </div>

        {error ? <p className="mb-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {tab === 'register' ? (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">Nombre</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" required />
            </div>
          ) : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@ejemplo.com" required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">Contraseña</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="inline-flex h-10 w-full items-center justify-center rounded-md bg-ink text-sm font-medium text-white">
            {tab === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}
