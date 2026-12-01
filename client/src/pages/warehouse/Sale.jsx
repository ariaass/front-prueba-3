import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, Search, ShoppingCart, Check } from 'lucide-react';
import { api } from '../../api';
import { useApi, useDebounced } from '../../hooks';
import { useAuth } from '../../auth';
import { money, number } from '../../format';
import { Feedback, Loading, Empty } from '../../components/Feedback';
import Dialog from '../../components/Dialog';

export default function Sale() {
  const { user } = useAuth(),
    [search, setSearch] = useState(''),
    q = useDebounced(search),
    products = useApi('/products'),
    [cart, setCart] = useState({}),
    [review, setReview] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(null),
    [success, setSuccess] = useState('');
  const statusRef = useRef(null),
    attempt = useRef(null);
  const items = useMemo(
    () =>
      Object.entries(cart)
        .map(([key, quantity]) => ({
          product: products.data?.find((p) => p.id === Number(key)),
          quantity,
        }))
        .filter((i) => i.product),
    [cart, products.data],
  );
  const total = items.reduce((sum, i) => sum + i.product.price * (Number(i.quantity) || 0), 0),
    visible =
      products.data?.filter((p) =>
        (p.name + ' ' + p.sku + ' ' + p.category_name)
          .toLocaleLowerCase('es')
          .includes(q.toLocaleLowerCase('es')),
      ) || [];
  function setQuantity(productId, quantity) {
    setCart((previous) => ({ ...previous, [productId]: quantity }));
    attempt.current = null;
    setSuccess('');
    setError(null);
  }
  function remove(productId) {
    setCart((previous) => {
      const result = { ...previous };
      delete result[productId];
      return result;
    });
    attempt.current = null;
    setError(null);
  }
  function prepare() {
    setError(null);
    if (!items.length) return;
    for (const { product, quantity } of items) {
      if (
        !Number.isInteger(Number(quantity)) ||
        Number(quantity) < 1 ||
        Number(quantity) > product.stock
      ) {
        setError(
          new Error(
            `Revisa la cantidad de ${product.name}. Quedan ${product.stock} ${product.unit}.`,
          ),
        );
        return;
      }
    }
    if (!attempt.current) attempt.current = crypto.randomUUID();
    setReview({
      requestId: attempt.current,
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: Number(i.quantity),
        expectedPrice: i.product.price,
      })),
      rows: items.map((i) => ({
        name: i.product.name,
        quantity: Number(i.quantity),
        unit: i.product.unit,
        price: i.product.price,
      })),
      total,
    });
  }
  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      const sale = await api('/sales', {
        method: 'POST',
        body: { requestId: review.requestId, items: review.items },
      });
      setCart({});
      setReview(null);
      attempt.current = null;
      setSuccess(
        `Venta #${sale.id} registrada por ${sale.full_name}. Las existencias se actualizaron.`,
      );
      products.reload();
      requestAnimationFrame(() => statusRef.current?.scrollIntoView({ block: 'nearest' }));
    } catch (error) {
      setError(error);
      if (error.status === 409) {
        setReview(null);
        attempt.current = null;
        products.reload();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="warehouse-page-heading">
        <span className="eyebrow">Salida de materiales</span>
        <h1>Registrar una venta</h1>
        <p>Agrega los materiales y revisa las cantidades antes de confirmar.</p>
      </div>
      <div ref={statusRef}>
        <Feedback error={!review && error} success={success} />
        {success && (
          <Link to="/bodega/registros" className="btn btn-outline-secondary mb-4">
            Ver el registro de venta
          </Link>
        )}
      </div>
      <Feedback error={products.error} onRetry={products.reload} />
      {products.loading && !products.data ? (
        <Loading />
      ) : (
        <div className="sale-layout">
          <section aria-label="Elegir los materiales">
            <label htmlFor="sale-search" className="form-label">
              ¿Qué material se vendió?
            </label>
            <div className="search-field mb-4">
              <Search size={22} aria-hidden="true" />
              <input
                id="sale-search"
                className="form-control"
                type="search"
                placeholder="Buscar cemento, fierro, código…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="stock-product-list">
              {visible.map((p) => (
                <article className="stock-product" key={p.id}>
                  <div className="d-flex justify-content-between gap-3 flex-wrap">
                    <h2>{p.name}</h2>
                    {p.low_stock && (
                      <span className="stock-badge">
                        <span aria-hidden="true">!</span> Stock bajo
                      </span>
                    )}
                  </div>
                  <p className="stock-available">
                    {number(p.stock)} {p.unit} en bodega <span>· {p.sku}</span>
                  </p>
                  <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                    <strong className="stock-price">
                      {money(p.price)} <small>por {p.unit}</small>
                    </strong>
                    <button
                      className="btn btn-outline-secondary"
                      disabled={p.stock === 0 || Number(cart[p.id] || 0) >= p.stock}
                      onClick={() => setQuantity(p.id, Number(cart[p.id] || 0) + 1)}
                      aria-label={`Agregar ${p.name}`}
                    >
                      <Plus size={22} /> Agregar
                    </button>
                  </div>
                </article>
              ))}
              {!visible.length && !products.error && <Empty />}
            </div>
          </section>
          <section className="sale-summary" aria-labelledby="sale-summary-title">
            <div className="d-flex gap-3 align-items-center">
              <ShoppingCart size={27} aria-hidden="true" />
              <h2 id="sale-summary-title">Esta venta</h2>
            </div>
            <p className="text-secondary mt-2 mb-4">Puedes incluir varios materiales.</p>
            {items.length ? (
              items.map(({ product: p, quantity }) => (
                <div className="sale-line" key={p.id}>
                  <h3>{p.name}</h3>
                  <p>
                    {money(p.price)} por {p.unit}
                  </p>
                  <div className="quantity-control">
                    <button
                      className="btn btn-light icon-button"
                      disabled={Number(quantity) <= 1}
                      onClick={() => setQuantity(p.id, Number(quantity) - 1)}
                      aria-label={`Quitar una unidad de ${p.name}`}
                    >
                      <Minus size={23} />
                    </button>
                    <input
                      className="form-control"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max={p.stock}
                      step="1"
                      value={quantity}
                      onChange={(e) => setQuantity(p.id, e.target.value)}
                      aria-label={`Cantidad de ${p.name}`}
                    />
                    <button
                      className="btn btn-light icon-button"
                      disabled={Number(quantity) >= p.stock}
                      onClick={() => setQuantity(p.id, Number(quantity) + 1)}
                      aria-label={`Agregar una unidad de ${p.name}`}
                    >
                      <Plus size={23} />
                    </button>
                    <button
                      className="btn btn-link remove-line"
                      onClick={() => remove(p.id)}
                      aria-label={`Quitar ${p.name} de la venta`}
                    >
                      <Trash2 size={18} /> Quitar
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <Empty>Agrega los materiales que se vendieron.</Empty>
            )}
            <div className="sale-total">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
            <button
              className="btn btn-copper btn-lg w-100"
              onClick={prepare}
              disabled={!items.length || products.loading}
            >
              Revisar venta
            </button>
            <p className="small text-secondary mt-3 mb-0">
              Quedará registrada a nombre de {user.full_name}.
            </p>
          </section>
        </div>
      )}
      {review && (
        <Dialog
          title="¿Están correctas las cantidades?"
          busy={busy}
          onClose={() => {
            setReview(null);
            setError(null);
          }}
        >
          <Feedback error={error} />
          <div className="review-lines">
            {review.rows.map((i, index) => (
              <div key={index}>
                <span>{i.name}</span>
                <strong>
                  {i.quantity} {i.unit}
                </strong>
              </div>
            ))}
          </div>
          <div className="sale-total">
            <span>Total</span>
            <strong>{money(review.total)}</strong>
          </div>
          <p className="text-secondary">
            Al confirmar, estas cantidades se descontarán de la bodega y quedarán registradas con tu
            usuario.
          </p>
          <div className="dialog-actions">
            <button
              className="btn btn-outline-secondary"
              onClick={() => setReview(null)}
              disabled={busy}
            >
              Volver a editar
            </button>
            <button className="btn btn-copper" onClick={confirm} disabled={busy}>
              <Check size={22} />
              {busy ? 'Registrando…' : 'Sí, registrar esta venta'}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
