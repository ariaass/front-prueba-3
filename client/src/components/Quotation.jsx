import { createContext, useContext, useState } from 'react';
import { Copy } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import Dialog from './Dialog';
import { buildQuotation, whatsappUrl } from '../quotation';

const QuoteContext = createContext(null);
export const useQuotation = () => useContext(QuoteContext);
export function QuotationProvider({ children, contact }) {
  const [selected, setSelected] = useState(undefined);
  return (
    <QuoteContext.Provider value={(product) => setSelected(product || null)}>
      {children}
      {selected !== undefined && (
        <QuotationForm
          product={selected}
          contact={contact}
          onClose={() => setSelected(undefined)}
        />
      )}
    </QuoteContext.Provider>
  );
}
function QuotationForm({ product, contact, onClose }) {
  const [quantity, setQuantity] = useState(''),
    [measure, setMeasure] = useState(''),
    [notes, setNotes] = useState(''),
    [custom, setCustom] = useState(null),
    [copyStatus, setCopyStatus] = useState('');
  const message = custom ?? buildQuotation({ name: product?.name, quantity, measure, notes }),
    url = whatsappUrl(contact?.whatsapp, message);
  const update = (setter, value) => {
    setter(value);
    setCustom(null);
    setCopyStatus('');
  };
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus('Mensaje copiado.');
    } catch {
      setCopyStatus('Selecciona el mensaje y cópialo para enviarlo.');
    }
  }
  return (
    <Dialog title="Preparemos tu cotización" onClose={onClose}>
      <p className="text-secondary mb-4">
        {product?.name || 'Cuéntanos qué materiales necesitas para tu proyecto.'}
      </p>
      <div className="row g-3">
        <div className="col-sm-6">
          <label htmlFor="quote-qty" className="form-label">
            Cantidad
          </label>
          <input
            id="quote-qty"
            className="form-control"
            placeholder="Ej.: 12 barras"
            value={quantity}
            maxLength={100}
            onChange={(e) => update(setQuantity, e.target.value)}
            autoFocus
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="quote-measure" className="form-label">
            Medidas o presentación
          </label>
          <input
            id="quote-measure"
            className="form-control"
            placeholder="Ej.: 12 mm, largo de 6 m"
            maxLength={150}
            value={measure}
            onChange={(e) => update(setMeasure, e.target.value)}
          />
        </div>
        <div className="col-12">
          <label htmlFor="quote-notes" className="form-label">
            Comentarios <span className="text-secondary">(opcional)</span>
          </label>
          <input
            id="quote-notes"
            className="form-control"
            value={notes}
            maxLength={300}
            onChange={(e) => update(setNotes, e.target.value)}
          />
        </div>
        <div className="col-12">
          <label htmlFor="quote-message" className="form-label">
            Tu mensaje
          </label>
          <textarea
            id="quote-message"
            className="form-control quote-message"
            rows={8}
            value={message}
            onChange={(e) => {
              setCustom(e.target.value);
              setCopyStatus('');
            }}
          />
        </div>
      </div>
      <div className="dialog-actions mt-4">
        {url && (
          <a href={url} className="btn btn-forest" target="_blank" rel="noopener noreferrer">
            <FaWhatsapp size={21} aria-hidden="true" /> Abrir WhatsApp
          </a>
        )}
        <button className="btn btn-outline-secondary" onClick={copy}>
          <Copy size={18} /> Copiar mensaje
        </button>
      </div>
      <p className="small text-secondary mt-3 mb-0" role="status">
        {copyStatus ||
          (!url
            ? 'Puedes preparar y copiar el mensaje. El canal de WhatsApp estará disponible cuando se configure el número de atención.'
            : 'Revisa tu mensaje en WhatsApp antes de enviarlo.')}
      </p>
    </Dialog>
  );
}
