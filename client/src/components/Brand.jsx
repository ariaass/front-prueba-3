import { Link } from 'react-router-dom';
export default function Brand({ warehouse = false }) {
  return (
    <Link
      className="brand"
      to={warehouse ? '/bodega' : '/'}
      aria-label={warehouse ? 'Ferrova, mi bodega' : 'Ferrova, inicio'}
    >
      <span className="brand-symbol" aria-hidden="true" />
      <span className="brand-word">
        FERROVA<small>{warehouse ? 'MI BODEGA' : 'ACEROS & MATERIALES'}</small>
      </span>
    </Link>
  );
}
