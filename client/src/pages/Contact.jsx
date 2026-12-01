import { useOutletContext } from 'react-router-dom';
import { Mail, MapPin, Clock } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useQuotation } from '../components/Quotation';
export default function Contact() {
  const { contact } = useOutletContext(),
    quote = useQuotation();
  return (
    <div className="container-xl public-section">
      <span className="eyebrow">Estamos para ayudarte</span>
      <h1 className="contact-title">
        Cada proyecto empieza
        <br />
        con una conversación.
      </h1>
      <p className="contact-intro">
        Una lista, un plano o una idea. Cuéntanos qué necesitas y preparemos tu cotización.
      </p>
      <div className="row g-4 mt-3">
        <section className="col-md-6">
          <div className="contact-card h-100">
            <FaWhatsapp size={36} aria-hidden="true" />
            <h2>Hablemos por WhatsApp</h2>
            <p>
              Consulta materiales, medidas y cantidades. Prepara tu mensaje para conversar
              directamente con nuestro equipo.
            </p>
            <button className="btn btn-copper" onClick={() => quote()}>
              Preparar cotización
            </button>
            {!contact?.whatsapp && (
              <small className="d-block text-secondary mt-3">
                Por ahora puedes preparar y copiar tu mensaje.
              </small>
            )}
          </div>
        </section>
        <section className="col-md-6">
          <div className="contact-card h-100">
            <Mail size={34} strokeWidth={1.3} aria-hidden="true" />
            <h2>Envíanos tu lista</h2>
            <p>
              Para proyectos con varios materiales, también puedes enviar tus requerimientos por
              correo electrónico.
            </p>
            {contact?.email ? (
              <a className="editorial-link contact-email" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            ) : (
              <p className="text-secondary mb-0">
                El correo de atención estará disponible próximamente.
              </p>
            )}
          </div>
        </section>
      </div>
      {(contact?.address || contact?.hours) && (
        <div className="contact-details">
          {contact.address && (
            <p>
              <MapPin size={20} />
              {contact.address}
            </p>
          )}
          {contact.hours && (
            <p>
              <Clock size={20} />
              {contact.hours}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
