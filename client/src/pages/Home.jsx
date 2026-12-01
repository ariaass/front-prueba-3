import { Link } from 'react-router-dom';
import { Layers3, Ruler, Handshake } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useQuotation } from '../components/Quotation';
import ProductImage from '../components/ProductImage';

const families = [
  { name: 'Fierros de construcción', category: 1, image: 'fierro.jpg' },
  { name: 'Perfiles de acero', category: 2, image: 'cuadrado.jpg' },
  { name: 'Planchas y cubiertas', category: 5, image: 'zinc.jpg' },
  { name: 'Estructuras Metalcon', category: 6, image: 'metalcon.jpg' },
];
export default function Home() {
  const quote = useQuotation();
  return (
    <>
      <section className="home-hero">
        <img
          className="hero-photo"
          src="/images/bodega.jpg"
          alt="Perfiles y tubos de acero organizados por tipo de material"
          fetchPriority="high"
        />
        <div className="container-xl hero-inner">
          <span className="eyebrow">Materiales que dan forma a tus ideas</span>
          <h1>
            Construye sobre
            <br />
            <em>una buena base.</em>
          </h1>
          <p>
            Fierros, perfiles y materiales para llevar tu proyecto del plano a la realidad.
            Encuentra lo que necesitas y cotiza con nosotros.
          </p>
          <div className="d-flex gap-3 flex-wrap">
            <Link className="btn btn-sand" to="/productos">
              Explorar catálogo
            </Link>
            <button className="btn btn-hero-outline" onClick={() => quote()}>
              <FaWhatsapp size={20} aria-hidden="true" /> Hablar con un asesor
            </button>
          </div>
        </div>
        <span className="hero-caption">Fierros · Perfiles · Planchas · Metalcon</span>
      </section>
      <section className="benefits" aria-label="Nuestra atención">
        <div className="container-xl">
          <div className="row gy-4">
            <div className="col-md-4 benefit">
              <Layers3 aria-hidden="true" />
              <div>
                <h2>Materiales para tu proyecto</h2>
                <p>Explora nuestras familias de productos.</p>
              </div>
            </div>
            <div className="col-md-4 benefit">
              <Ruler aria-hidden="true" />
              <div>
                <h2>Cotización a tu medida</h2>
                <p>Según cantidades y especificaciones.</p>
              </div>
            </div>
            <div className="col-md-4 benefit">
              <Handshake aria-hidden="true" />
              <div>
                <h2>Conversemos directamente</h2>
                <p>Atención por WhatsApp y correo.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container-xl public-section" aria-labelledby="families-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Explora nuestras líneas</span>
            <h2 id="families-title">
              El material correcto.
              <br />
              Para cada proyecto.
            </h2>
          </div>
          <Link className="editorial-link" to="/productos">
            Ver todos los materiales
          </Link>
        </div>
        <div className="row g-4">
          {families.map((f) => (
            <div className="col-12 col-sm-6 col-lg-3" key={f.name}>
              <Link className="family-card" to={`/productos?categoria=${f.category}`}>
                <ProductImage src={'/images/' + f.image} name={f.name} />
                <h3>{f.name}</h3>
              </Link>
            </div>
          ))}
        </div>
      </section>
      <section className="container-xl pb-5">
        <div className="project-band">
          <div>
            <span className="eyebrow">De tu idea a la obra</span>
            <h2>
              Tú tienes el proyecto.
              <br />
              Conversemos sobre los materiales.
            </h2>
          </div>
          <button className="btn btn-hero-outline" onClick={() => quote()}>
            <FaWhatsapp size={21} aria-hidden="true" /> Cotizar por WhatsApp
          </button>
        </div>
      </section>
    </>
  );
}
