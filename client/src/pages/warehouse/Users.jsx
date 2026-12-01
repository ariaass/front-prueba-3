import { useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { useApi } from '../../hooks';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { Feedback, Loading } from '../../components/Feedback';
import Dialog from '../../components/Dialog';
export default function Users() {
  const accounts = useApi('/users'),
    { user: current } = useAuth(),
    [selected, setSelected] = useState(undefined),
    [success, setSuccess] = useState('');
  return (
    <>
      <div className="warehouse-page-heading d-flex justify-content-between gap-3 flex-wrap">
        <div>
          <span className="eyebrow">Administración</span>
          <h1>Usuarios de la bodega</h1>
          <p>Cada persona tiene su cuenta y sus propios permisos.</p>
        </div>
        <button className="btn btn-copper align-self-start" onClick={() => setSelected(null)}>
          <Plus size={23} /> Crear usuario
        </button>
      </div>
      <Feedback
        success={success}
        error={accounts.error}
        onRetry={accounts.error ? accounts.reload : undefined}
      />
      {accounts.loading ? (
        <Loading label="Cargando usuarios…" />
      ) : (
        <div className="row g-3">
          {accounts.data?.map((user) => (
            <div className="col-md-6" key={user.id}>
              <article className="stock-product h-100">
                <div className="d-flex justify-content-between gap-3 flex-wrap">
                  <h2>{user.full_name}</h2>
                  <span className={`stock-badge ${user.active ? 'badge-neutral' : ''}`}>
                    {user.active ? 'Activo' : 'Desactivado'}
                  </span>
                </div>
                <p className="stock-available">
                  {user.username} · {user.role === 'admin' ? 'Administrador' : 'Bodeguero'}
                  {user.id === current.id ? ' · Tu cuenta' : ''}
                </p>
                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setSelected(user)}
                  aria-label={`Editar usuario ${user.username}`}
                >
                  <Pencil size={20} /> Editar cuenta
                </button>
              </article>
            </div>
          ))}
        </div>
      )}
      {selected !== undefined && (
        <UserForm
          account={selected}
          current={current}
          onClose={() => setSelected(undefined)}
          onSaved={() => {
            setSuccess(
              selected ? 'Cuenta actualizada.' : 'Usuario creado. Ya puede iniciar sesión.',
            );
            setSelected(undefined);
            accounts.reload();
          }}
        />
      )}
    </>
  );
}
function UserForm({ account, current, onClose, onSaved }) {
  const [form, setForm] = useState({
      username: account?.username || '',
      fullName: account?.full_name || '',
      role: account?.role || 'bodeguero',
      password: '',
      active: account?.active ?? true,
    }),
    [error, setError] = useState(null),
    [busy, setBusy] = useState(false);
  const field = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const own = account?.id === current.id;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      let body = { ...form, fullName: form.fullName.trim() };
      if (account) {
        const original = {
          fullName: account.full_name,
          role: account.role,
          active: account.active,
        };
        body = Object.fromEntries(
          Object.entries(body).filter(
            ([key, value]) =>
              key !== 'username' && (key === 'password' ? Boolean(value) : value !== original[key]),
          ),
        );
      }
      if (!Object.keys(body).length) {
        onClose();
        return;
      }
      await api('/users' + (account ? '/' + account.id : ''), {
        method: account ? 'PATCH' : 'POST',
        body,
      });
      onSaved();
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={account ? 'Editar cuenta' : 'Crear usuario'} onClose={onClose} busy={busy}>
      <Feedback error={error} />
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="account-name">
          Nombre de la persona
        </label>
        <input
          className="form-control mb-3"
          id="account-name"
          value={form.fullName}
          maxLength={100}
          required
          onChange={(e) => field('fullName', e.target.value)}
        />
        <label className="form-label" htmlFor="account-user">
          Nombre de usuario
        </label>
        <input
          className="form-control mb-3"
          id="account-user"
          value={form.username}
          autoComplete="off"
          minLength={3}
          maxLength={40}
          required
          disabled={!!account}
          pattern="[a-zA-Z0-9][a-zA-Z0-9._-]{2,39}"
          onChange={(e) => field('username', e.target.value)}
        />
        <label className="form-label" htmlFor="account-role">
          Permisos
        </label>
        <select
          className="form-select mb-3"
          id="account-role"
          value={form.role}
          disabled={own}
          onChange={(e) => field('role', e.target.value)}
        >
          <option value="bodeguero">Bodeguero: consulta y registra ventas</option>
          <option value="admin">Administrador: gestiona la bodega</option>
        </select>
        <label className="form-label" htmlFor="account-password">
          {account ? 'Nueva contraseña (opcional)' : 'Contraseña'}
        </label>
        <input
          className="form-control mb-3"
          id="account-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required={!account}
          value={form.password}
          onChange={(e) => field('password', e.target.value)}
        />
        <p className="small text-secondary">
          Entre 8 y 128 caracteres.{account ? ' Déjala vacía para conservar la actual.' : ''}
        </p>
        {account && (
          <label className="form-check mt-3">
            <input
              className="form-check-input"
              type="checkbox"
              checked={form.active}
              disabled={own}
              onChange={(e) => field('active', e.target.checked)}
            />
            <span className="form-check-label">Cuenta activa</span>
          </label>
        )}
        <div className="dialog-actions mt-4">
          <button
            className="btn btn-outline-secondary"
            type="button"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button className="btn btn-copper" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar usuario'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
