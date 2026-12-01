import { useApi } from '../../hooks';
import { useAuth } from '../../auth';
import { dateTime, money } from '../../format';
import { Feedback, Loading, Empty } from '../../components/Feedback';
export default function History() {
  const { user } = useAuth(),
    records = useApi('/sales');
  return (
    <>
      <div className="warehouse-page-heading">
        <span className="eyebrow">Historial de movimientos</span>
        <h1>{user.role === 'admin' ? 'Registros de ventas' : 'Mis registros de venta'}</h1>
        <p>
          {user.role === 'admin'
            ? 'Consulta las últimas 100 ventas y quién registró cada una.'
            : 'Aquí encontrarás tus últimas 100 ventas, con fecha y materiales.'}
        </p>
      </div>
      <Feedback error={records.error} onRetry={records.reload} />
      {records.loading ? (
        <Loading label="Cargando registros…" />
      ) : records.data?.length ? (
        <div className="history-list">
          {records.data.map((s) => (
            <details className="history-record" key={s.id}>
              <summary>
                <span>
                  <strong>Venta #{s.id}</strong>
                  <small>
                    {dateTime(s.created_at)} · {s.full_name} ({s.username})
                  </small>
                </span>
                <strong>{money(s.total)}</strong>
              </summary>
              <div className="table-responsive">
                <table className="table align-middle">
                  <caption className="visually-hidden">Materiales de la venta {s.id}</caption>
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th>Cantidad</th>
                      <th>Precio registrado</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.items.map((i) => (
                      <tr key={i.id}>
                        <td>{i.product_name}</td>
                        <td>
                          {i.quantity} {i.unit}
                        </td>
                        <td>{money(i.unit_price)}</td>
                        <td>{money(i.quantity * i.unit_price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
      ) : (
        !records.error && <Empty>Todavía no hay ventas registradas.</Empty>
      )}
    </>
  );
}
