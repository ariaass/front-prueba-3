import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, History, Truck, Users, LogOut } from 'lucide-react';
import { useAuth } from '../auth';
import Brand from './Brand';
import { Feedback } from './Feedback';
export default function WarehouseLayout() {
  const { user, logout } = useAuth(),
    navigate = useNavigate(),
    [error, setError] = useState(null),
    [busy, setBusy] = useState(false);
  async function leave() {
    setBusy(true);
    try {
      await logout();
      navigate('/ingresar');
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  const links = [
    ['/bodega', 'Registrar venta', ShoppingCart],
    ['/bodega/materiales', 'Ver materiales', Package],
    ...(user.role === 'admin'
      ? [
          ['/bodega/entradas', 'Ingresar mercadería', Truck],
          ['/bodega/usuarios', 'Usuarios', Users],
        ]
      : []),
    ['/bodega/registros', user.role === 'admin' ? 'Registros de ventas' : 'Mis registros', History],
  ];
  return (
    <div className="warehouse-app">
      <a className="skip-link" href="#warehouse-main">
        Saltar al contenido
      </a>
      <header className="warehouse-header">
        <div className="container-xxl d-flex justify-content-between align-items-center gap-4 flex-wrap">
          <Brand warehouse />
          <div className="warehouse-account">
            <div>
              <strong>{user.full_name}</strong>
              <span>
                {user.username} · {user.role === 'admin' ? 'Administrador' : 'Bodeguero'}
              </span>
            </div>
            <button className="btn btn-outline-secondary" onClick={leave} disabled={busy}>
              <LogOut size={20} />
              {busy ? 'Saliendo…' : 'Salir'}
            </button>
          </div>
        </div>
      </header>
      <nav className="warehouse-nav" aria-label="Acciones de bodega">
        <div className="container-xxl d-flex flex-wrap gap-2">
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/bodega'}
              className={({ isActive }) =>
                `btn ${isActive ? 'btn-forest' : 'btn-outline-secondary'}`
              }
            >
              <Icon size={23} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="container-xxl warehouse-main" id="warehouse-main">
        <Feedback error={error} />
        <Outlet />
      </main>
      <footer className="warehouse-footer container-xxl">
        <span>Ferrova · Sistema de bodega</span>
        <Link to="/">Ver catálogo público</Link>
      </footer>
    </div>
  );
}
