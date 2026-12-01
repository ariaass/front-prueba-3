import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../auth';
import Brand from '../components/Brand';
import { Feedback } from '../components/Feedback';
export default function Login() {
  const { user, login } = useAuth(),
    navigate = useNavigate(),
    location = useLocation();
  const [username, setUsername] = useState(''),
    [password, setPassword] = useState(''),
    [visible, setVisible] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(null);
  if (user) return <Navigate to="/bodega" replace />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login({ username, password });
      const from = location.state?.from;
      navigate(typeof from === 'string' && from.startsWith('/bodega') ? from : '/bodega', {
        replace: true,
      });
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-card">
        <Brand warehouse />
        <span className="eyebrow mt-5">Acceso del personal</span>
        <h1>Bienvenido a tu bodega</h1>
        <p className="text-secondary mb-4">Ingresa con tu usuario para comenzar.</p>
        <Feedback error={error} />
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="username">
            Nombre de usuario
          </label>
          <input
            id="username"
            className="form-control mb-4"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck="false"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            maxLength={40}
            autoFocus
          />
          <label className="form-label" htmlFor="password">
            Contraseña
          </label>
          <div className="password-field mb-4">
            <input
              id="password"
              className="form-control"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              maxLength={128}
            />
            <button
              type="button"
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="btn btn-light"
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? <EyeOff size={21} /> : <Eye size={21} />}
            </button>
          </div>
          <button className="btn btn-forest btn-lg w-100" disabled={busy}>
            <LogIn size={22} />
            {busy ? 'Ingresando…' : 'Entrar a mi bodega'}
          </button>
        </form>
        <Link className="back-link" to="/">
          Volver al catálogo público
        </Link>
      </section>
    </main>
  );
}
