import { useRef, useState } from 'react';
import { Check, Truck } from 'lucide-react';
import { api } from '../../api';
import { useApi } from '../../hooks';
import { dateTime } from '../../format';
import { Feedback, Loading, Empty } from '../../components/Feedback';
import Dialog from '../../components/Dialog';
export default function StockEntry() {
  const products = useApi('/products'),
    entries = useApi('/stock-entries'),
    [productId, setProductId] = useState(''),
    [quantity, setQuantity] = useState(''),
    [note, setNote] = useState(''),
    [review, setReview] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(null),
    [success, setSuccess] = useState('');
  const feedbackRef = useRef(null),
    attempt = useRef(null);
  function prepare(e) {
    e.preventDefault();
    setError(null);
    const product = products.data?.find((p) => p.id === Number(productId));
    if (!product) return;
    const fingerprint = JSON.stringify({
      productId: product.id,
      quantity: Number(quantity),
      note: note.trim(),
    });
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { fingerprint, requestId: crypto.randomUUID() };
    setReview({ product, quantity: Number(quantity), note, requestId: attempt.current.requestId });
  }
  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await api('/stock-entries', {
        method: 'POST',
        body: {
          requestId: review.requestId,
          productId: review.product.id,
          quantity: review.quantity,
          note: review.note,
        },
      });
      setSuccess(
        `Se ingresaron ${review.quantity} ${review.product.unit} de ${review.product.name}.`,
      );
      setReview(null);
      attempt.current = null;
      setProductId('');
      setQuantity('');
      setNote('');
      products.reload();
      entries.reload();
      requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ block: 'nearest' }));
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="warehouse-page-heading">
        <span className="eyebrow">Recepción de materiales</span>
        <h1>Ingresar mercadería</h1>
        <p>
          Registra lo que llegó para aumentar las existencias. Esta acción queda asociada a tu
          usuario.
        </p>
      </div>
      <div ref={feedbackRef}>
        <Feedback
          success={success}
          error={!review && (error || products.error)}
          onRetry={products.error ? products.reload : undefined}
        />
      </div>
      <section className="warehouse-form-panel">
        <form onSubmit={prepare}>
          <div className="row g-4">
            <div className="col-md-8">
              <label className="form-label" htmlFor="entry-product">
                Material que llegó
              </label>
              <select
                id="entry-product"
                className="form-select"
                required
                value={productId}
                disabled={products.loading}
                onChange={(e) => setProductId(e.target.value)}
              >
                <option value="">Selecciona un material</option>
                {products.data?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.sku}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="entry-quantity">
                Cantidad recibida
              </label>
              <input
                id="entry-quantity"
                className="form-control"
                type="number"
                inputMode="numeric"
                min="1"
                max="1000000"
                step="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="entry-note">
                Proveedor u observación <span className="text-secondary">(opcional)</span>
              </label>
              <input
                id="entry-note"
                className="form-control"
                maxLength={500}
                placeholder="Ej.: Proveedor Aceros del Sur, guía 123"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </div>
          <button className="btn btn-copper mt-4" disabled={products.loading || !!products.error}>
            <Truck size={23} /> Revisar entrada
          </button>
        </form>
      </section>
      <section className="mt-5" aria-labelledby="entries-title">
        <h2 id="entries-title" className="mb-4">
          Últimas entradas de mercadería
        </h2>
        <Feedback error={entries.error} onRetry={entries.reload} />
        {entries.loading ? (
          <Loading label="Cargando entradas…" />
        ) : entries.data?.length ? (
          <div className="table-responsive warehouse-table">
            <table className="table align-middle">
              <caption className="visually-hidden">Últimas 100 entradas de mercadería</caption>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Material</th>
                  <th>Cantidad</th>
                  <th>Responsable</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {entries.data.map((e) => (
                  <tr key={e.id}>
                    <td>{dateTime(e.created_at)}</td>
                    <td>{e.product_name}</td>
                    <td>
                      {e.quantity} {e.unit}
                    </td>
                    <td>{e.full_name}</td>
                    <td>{e.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !entries.error && <Empty>Todavía no hay entradas de mercadería registradas.</Empty>
        )}
      </section>
      {review && (
        <Dialog
          title="Revisar mercadería recibida"
          onClose={() => {
            setReview(null);
            setError(null);
          }}
          busy={busy}
        >
          <Feedback error={error} />
          <h3>{review.product.name}</h3>
          <p className="entry-highlight">
            Vas a ingresar{' '}
            <strong>
              {review.quantity} {review.product.unit}
            </strong>
            .
          </p>
          <p className="text-secondary">
            El stock pasará de {review.product.stock} a {review.product.stock + review.quantity}{' '}
            {review.product.unit}.
          </p>
          {review.note && <p>{review.note}</p>}
          <div className="dialog-actions mt-4">
            <button
              className="btn btn-outline-secondary"
              disabled={busy}
              onClick={() => setReview(null)}
            >
              Volver a editar
            </button>
            <button className="btn btn-copper" disabled={busy} onClick={confirm}>
              <Check size={22} />
              {busy ? 'Registrando…' : 'Confirmar entrada'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
