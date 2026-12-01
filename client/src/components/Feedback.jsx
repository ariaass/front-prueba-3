import { AlertTriangle, CheckCircle2, LoaderCircle, PackageOpen } from 'lucide-react';

export function Feedback({ error, success, onRetry }) {
  if (!error && !success) return null;
  return (
    <div
      className={`alert feedback ${error ? 'alert-danger' : 'alert-success'}`}
      role={error ? 'alert' : 'status'}
    >
      <div className="d-flex align-items-start gap-3">
        {error ? (
          <AlertTriangle size={24} aria-hidden="true" />
        ) : (
          <CheckCircle2 size={24} aria-hidden="true" />
        )}
        <div className="flex-grow-1">{error?.message || error || success}</div>
        {onRetry && (
          <button className="btn btn-sm btn-outline-dark" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
export function Loading({ label = 'Cargando materiales…' }) {
  return (
    <div className="loading-state" role="status">
      <LoaderCircle className="spin" size={26} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
export function Empty({ children = 'No encontramos materiales con esos filtros.' }) {
  return (
    <div className="empty-state">
      <PackageOpen size={38} strokeWidth={1.3} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
