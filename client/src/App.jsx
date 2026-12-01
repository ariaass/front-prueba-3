import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { Protected } from './auth';
import PublicLayout from './components/PublicLayout';
import WarehouseLayout from './components/WarehouseLayout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Sale from './pages/warehouse/Sale';
import Inventory from './pages/warehouse/Inventory';
import History from './pages/warehouse/History';
import StockEntry from './pages/warehouse/StockEntry';
import Users from './pages/warehouse/Users';

function NavigationEffect() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const titles = {
      '/': 'Aceros y materiales',
      '/productos': 'Nuestros materiales',
      '/contacto': 'Contacto',
      '/ingresar': 'Acceso del personal',
      '/bodega': 'Registrar venta',
      '/bodega/materiales': 'Materiales y existencias',
      '/bodega/registros': 'Registros de ventas',
      '/bodega/entradas': 'Ingresar mercadería',
      '/bodega/usuarios': 'Usuarios',
    };
    document.title = `${titles[pathname] || 'Página no encontrada'} | Ferrova`;
  }, [pathname]);
  return null;
}
export default function App() {
  return (
    <>
      <NavigationEffect />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="productos" element={<Catalog />} />
          <Route path="contacto" element={<Contact />} />
          <Route
            path="*"
            element={
              <section className="container-xl public-section">
                <h1>No encontramos esta página</h1>
                <p className="my-4">Puedes volver al inicio o explorar nuestros materiales.</p>
                <Link className="btn btn-forest" to="/">
                  Volver al inicio
                </Link>
              </section>
            }
          />
        </Route>
        <Route path="ingresar" element={<Login />} />
        <Route
          path="bodega"
          element={
            <Protected>
              <WarehouseLayout />
            </Protected>
          }
        >
          <Route index element={<Sale />} />
          <Route path="materiales" element={<Inventory />} />
          <Route path="registros" element={<History />} />
          <Route
            path="entradas"
            element={
              <Protected adminOnly>
                <StockEntry />
              </Protected>
            }
          />
          <Route
            path="usuarios"
            element={
              <Protected adminOnly>
                <Users />
              </Protected>
            }
          />
        </Route>
      </Routes>
    </>
  );
}
