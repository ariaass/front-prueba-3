import { useState } from 'react';
import { Plus, Pencil, Search } from 'lucide-react';
import { useAuth } from '../../auth';
import { useApi, useDebounced } from '../../hooks';
import { api } from '../../api';
import { money, number } from '../../format';
import { Feedback, Loading, Empty } from '../../components/Feedback';
import Dialog from '../../components/Dialog';

const images = [
  'fierro',
  'cuadrado',
  'rectangular',
  'tubos',
  'costanera',
  'vigas',
  'zinc',
  'metalcon',
];
export default function Inventory() {
  const { user } = useAuth(),
    isAdmin = user.role === 'admin';
  const [search, setSearch] = useState(''),
    [category, setCategory] = useState('all'),
    [low, setLow] = useState(false),
    [archived, setArchived] = useState(false),
    [editing, setEditing] = useState(undefined),
    [success, setSuccess] = useState('');
  const q = useDebounced(search),
    products = useApi(
      '/products?' +
        new URLSearchParams({ q, category, low: String(low), archived: String(archived) }),
    ),
    categories = useApi('/products/categories');
  return (
    <>
      <div className="warehouse-page-heading d-flex justify-content-between align-items-start gap-4 flex-wrap">
        <div>
          <span className="eyebrow">Consulta de bodega</span>
          <h1>Materiales y existencias</h1>
          <p>
            {isAdmin
              ? 'Administra tus materiales, precios y stock mínimo.'
              : 'Consulta precios y cantidades disponibles.'}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-copper" onClick={() => setEditing(null)}>
            <Plus size={23} /> Agregar material
          </button>
        )}
      </div>
      <Feedback success={success} />
      <div className="inventory-filters">
        <div className="search-field">
          <Search size={22} aria-hidden="true" />
          <input
            type="search"
            className="form-control"
            placeholder="Buscar material o código…"
            aria-label="Buscar en bodega"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          aria-label="Filtrar categoría"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">Todas las categorías</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <label className="form-check">
          <input
            type="checkbox"
            className="form-check-input"
            checked={low}
            onChange={(e) => setLow(e.target.checked)}
          />
          <span className="form-check-label">Solo stock bajo</span>
        </label>
        {isAdmin && (
          <label className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              checked={archived}
              onChange={(e) => setArchived(e.target.checked)}
            />
            <span className="form-check-label">Incluir archivados</span>
          </label>
        )}
      </div>
      <Feedback
        error={products.error || categories.error}
        onRetry={() => {
          products.reload();
          categories.reload();
        }}
      />
      {products.loading ? (
        <Loading />
      ) : products.data?.length ? (
        <div className="row g-3">
          {products.data.map((p) => (
            <div className="col-lg-6" key={p.id}>
              <article className={`stock-product h-100 ${!p.active ? 'archived-product' : ''}`}>
                <div className="d-flex justify-content-between gap-3 flex-wrap">
                  <h2>{p.name}</h2>
                  {!p.active ? (
                    <span className="stock-badge badge-neutral">Archivado</span>
                  ) : (
                    p.low_stock && <span className="stock-badge">Stock bajo</span>
                  )}
                </div>
                <p className="stock-available">
                  {number(p.stock)} {p.unit} en bodega · {p.sku}
                </p>
                <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                  <strong className="stock-price">
                    {money(p.price)} <small>por {p.unit}</small>
                  </strong>
                  {isAdmin && (
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => setEditing(p)}
                      aria-label={`Editar ${p.name}`}
                    >
                      <Pencil size={20} /> Editar
                    </button>
                  )}
                </div>
                <p className="stock-minimum">
                  Stock mínimo: {p.min_stock} ·{' '}
                  {p.published ? 'Visible en el catálogo' : 'Solo uso interno'}
                </p>
              </article>
            </div>
          ))}
        </div>
      ) : (
        !products.error && <Empty />
      )}
      {editing !== undefined && (
        <ProductForm
          product={editing}
          categories={categories.data || []}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            setSuccess(
              editing
                ? 'Material actualizado.'
                : 'Material creado. Ahora puedes registrar su entrada de mercadería.',
            );
            products.reload();
          }}
        />
      )}
    </>
  );
}

function ProductForm({ product, categories, onClose, onSaved }) {
  const [form, setForm] = useState({
      sku: product?.sku || '',
      name: product?.name || '',
      description: product?.description || '',
      categoryId: product?.category_id || categories[0]?.id || '',
      unit: product?.unit || 'unidad',
      price: product?.price ?? '',
      minStock: product?.min_stock ?? 5,
      imageUrl: product?.image_url || '',
      published: product?.published ?? true,
      active: product?.active ?? true,
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(null);
  const field = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        ...form,
        sku: form.sku.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        minStock: Number(form.minStock),
      };
      const original = product
        ? {
            sku: product.sku,
            name: product.name,
            description: product.description,
            categoryId: product.category_id,
            unit: product.unit,
            price: product.price,
            minStock: product.min_stock,
            imageUrl: product.image_url,
            published: product.published,
            active: product.active,
          }
        : null;
      const body = original
        ? Object.fromEntries(
            Object.entries(payload).filter(([key, value]) => value !== original[key]),
          )
        : payload;
      if (!Object.keys(body).length) {
        onClose();
        return;
      }
      await api('/products' + (product ? '/' + product.id : ''), {
        method: product ? 'PATCH' : 'POST',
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
    <Dialog
      title={product ? 'Editar material' : 'Agregar material'}
      onClose={onClose}
      busy={busy}
      wide
    >
      <Feedback error={error} />
      <form onSubmit={submit}>
        <div className="row g-3">
          <div className="col-sm-4">
            <label className="form-label" htmlFor="product-sku">
              Código
            </label>
            <input
              id="product-sku"
              className="form-control"
              value={form.sku}
              onChange={(e) => field('sku', e.target.value)}
              required
              maxLength={40}
            />
          </div>
          <div className="col-sm-8">
            <label className="form-label" htmlFor="product-name">
              Nombre del material
            </label>
            <input
              id="product-name"
              className="form-control"
              value={form.name}
              onChange={(e) => field('name', e.target.value)}
              required
              maxLength={120}
            />
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="product-category">
              Categoría
            </label>
            <select
              id="product-category"
              className="form-select"
              value={form.categoryId}
              onChange={(e) => field('categoryId', e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="product-unit">
              Unidad de venta
            </label>
            <select
              id="product-unit"
              className="form-select"
              value={form.unit}
              onChange={(e) => field('unit', e.target.value)}
            >
              {['unidad', 'barra', 'saco', 'plancha', 'caja', 'bolsa', 'pieza'].map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="product-price">
              Precio en pesos chilenos
            </label>
            <input
              id="product-price"
              className="form-control"
              type="number"
              min="0"
              max="100000000"
              step="1"
              value={form.price}
              onChange={(e) => field('price', e.target.value)}
              required
            />
          </div>
          <div className="col-sm-6">
            <label className="form-label" htmlFor="product-min">
              Avisar cuando queden
            </label>
            <div className="input-group">
              <input
                id="product-min"
                className="form-control"
                type="number"
                min="0"
                max="1000000"
                step="1"
                value={form.minStock}
                onChange={(e) => field('minStock', e.target.value)}
                required
              />
              <span className="input-group-text">{form.unit}</span>
            </div>
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="product-description">
              Descripción pública
            </label>
            <textarea
              id="product-description"
              className="form-control"
              rows={3}
              value={form.description}
              onChange={(e) => field('description', e.target.value)}
              maxLength={1500}
            />
          </div>
          <div className="col-12">
            <label className="form-label" htmlFor="product-image">
              Fotografía
            </label>
            <select
              id="product-image"
              className="form-select"
              value={form.imageUrl}
              onChange={(e) => field('imageUrl', e.target.value)}
            >
              <option value="">Sin fotografía</option>
              {images.map((image) => (
                <option value={`/images/${image}.jpg`} key={image}>
                  {image}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12">
            <label className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                checked={form.published}
                onChange={(e) => field('published', e.target.checked)}
              />
              <span className="form-check-label">Mostrar este material en el catálogo público</span>
            </label>
          </div>
          {product && (
            <div className="col-12">
              <label className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  checked={form.active}
                  onChange={(e) => field('active', e.target.checked)}
                />
                <span className="form-check-label">Material activo (desmarca para archivar)</span>
              </label>
            </div>
          )}
        </div>
        {!product && (
          <p className="small text-secondary mt-4">
            El material se crea con stock cero. Después registra la mercadería recibida en «Ingresar
            mercadería».
          </p>
        )}
        <div className="dialog-actions mt-4">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancelar
          </button>
          <button className="btn btn-copper" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar material'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
