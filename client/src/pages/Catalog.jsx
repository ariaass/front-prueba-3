import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useApi, useDebounced } from '../hooks';
import { Feedback, Loading, Empty } from '../components/Feedback';
import ProductImage from '../components/ProductImage';
import { useQuotation } from '../components/Quotation';

export default function Catalog() {
  const [params, setParams] = useSearchParams(),
    [search, setSearch] = useState(params.get('q') || '');
  const q = useDebounced(search),
    category = params.get('categoria') || 'all';
  const products = useApi(`/catalog/products?${new URLSearchParams({ q, category })}`),
    categories = useApi('/catalog/categories'),
    quote = useQuotation();
  function choose(value) {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('categoria');
    else next.set('categoria', value);
    setParams(next);
  }
  return (
    <>
      <section className="catalog-hero">
        <div className="container-xl">
          <span className="eyebrow">Ferrova / Productos</span>
          <h1>
            Materiales para
            <br />
            construir tus ideas.
          </h1>
          <p>
            Explora el catálogo y solicita una cotización por producto. Te ayudamos a encontrar las
            medidas y cantidades que necesitas.
          </p>
        </div>
      </section>
      <div className="container-xl public-section">
        <div className="catalog-layout">
          <aside className="catalog-sidebar" aria-label="Filtrar por familia">
            <h2>Nuestros materiales</h2>
            <div className="category-options">
              <button onClick={() => choose('all')} aria-pressed={category === 'all'}>
                Todos los materiales
              </button>
              {categories.data?.map((c) => (
                <button
                  key={c.id}
                  onClick={() => choose(String(c.id))}
                  aria-pressed={category === String(c.id)}
                >
                  {c.name}
                  <span>{c.product_count}</span>
                </button>
              ))}
            </div>
            {categories.error && <Feedback error={categories.error} onRetry={categories.reload} />}
            <div className="sidebar-help">
              <h3>¿No sabes cuál elegir?</h3>
              <p>Cuéntanos qué quieres construir y conversemos sobre los materiales.</p>
              <button className="editorial-link" onClick={() => quote()}>
                Consultar por WhatsApp
              </button>
            </div>
          </aside>
          <section aria-label="Catálogo de materiales">
            <div className="catalog-toolbar">
              <div className="search-field">
                <Search size={19} aria-hidden="true" />
                <input
                  className="form-control"
                  type="search"
                  aria-label="Buscar un material"
                  placeholder="Busca un material o una familia…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <span className="result-count" aria-live="polite">
                {!products.loading && products.data && `${products.data.length} materiales`}
              </span>
            </div>
            <Feedback error={products.error} onRetry={products.reload} />
            {products.loading ? (
              <Loading />
            ) : (
              !products.error && (
                <>
                  {!products.data?.length ? (
                    <Empty />
                  ) : (
                    <div className="row g-4">
                      {products.data.map((p) => (
                        <div className="col-sm-6 col-xl-4" key={p.id}>
                          <article className="catalog-product card h-100">
                            <ProductImage src={p.image_url} name={p.name} />
                            <div className="card-body d-flex flex-column">
                              <span className="product-category">{p.category_name}</span>
                              <h2>{p.name}</h2>
                              <p>{p.description}</p>
                              <button className="btn btn-product mt-auto" onClick={() => quote(p)}>
                                <FaWhatsapp size={20} aria-hidden="true" /> Cotizar por WhatsApp
                              </button>
                            </div>
                          </article>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )
            )}
          </section>
        </div>
      </div>
    </>
  );
}
