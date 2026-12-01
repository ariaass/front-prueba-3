import { Link, NavLink, Outlet } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import Brand from './Brand';
import { useAuth } from '../auth';
import { useApi } from '../hooks';
import { QuotationProvider, useQuotation } from './Quotation';

function PublicShell({ contact }) {
  const openQuote = useQuotation(),
    { user } = useAuth();
  return (
    <div className="public-app">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <div className="public-topline">
        <div className="container-xl d-flex justify-content-between gap-3">
          <span>ACEROS Y MATERIALES DE CONSTRUCCIÓN</span>
          <span className="d-none d-md-inline">Una buena obra empieza con una buena elección.</span>
        </div>
      </div>
      <header className="public-header">
        <div className="container-xl d-flex flex-wrap align-items-center justify-content-between gap-4">
          <Brand />
          <nav className="public-nav" aria-label="Navegación principal">
            <NavLink to="/" end>
              Inicio
            </NavLink>
            <NavLink to="/productos">Productos</NavLink>
            <NavLink to="/contacto">Contacto</NavLink>
          </nav>
          <button className="btn btn-copper header-quote" onClick={() => openQuote()}>
            <FaWhatsapp size={20} aria-hidden="true" /> Cotizar mi proyecto
          </button>
        </div>
      </header>
      <main id="main-content">
        <Outlet context={{ contact }} />
      </main>
      <footer className="public-footer">
        <div className="container-xl">
          <div className="row gy-4 pb-5">
            <div className="col-md-6">
              <Brand />
              <p className="footer-description">
                Materiales para las ideas que merecen convertirse en obra.
              </p>
            </div>
            <div className="col-6 col-md-3">
              <h2>Explora</h2>
              <Link to="/">Inicio</Link>
              <Link to="/productos">Nuestros materiales</Link>
              <Link to="/contacto">Contacto</Link>
            </div>
            <div className="col-6 col-md-3">
              <h2>Conversemos</h2>
              <button onClick={() => openQuote()}>
                <FaWhatsapp size={18} aria-hidden="true" /> Cotizar por WhatsApp
              </button>
              {contact?.email ? (
                <a href={`mailto:${contact.email}`}>
                  <Mail size={16} /> Enviar un correo
                </a>
              ) : (
                <Link to="/contacto">Canales de atención</Link>
              )}
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} Ferrova · Marca ficticia para proyecto académico
            </span>
            <Link to={user ? '/bodega' : '/ingresar'}>
              <ShieldCheck size={15} /> Acceso del personal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default function PublicLayout() {
  const { data: contact } = useApi('/catalog/contact');
  return (
    <QuotationProvider contact={contact}>
      <PublicShell contact={contact} />
    </QuotationProvider>
  );
}
