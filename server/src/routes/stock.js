import { Router } from 'express';
import { HttpError, integer, object, text, uuid } from '../validation.js';

export function stockRoutes(pool) {
  const router = Router();
  router.get('/', async (req, res) => {
    res.json(
      (
        await pool.query(
          'SELECT e.*,p.name AS product_name,p.unit,u.username,u.full_name FROM stock_entries e JOIN products p ON p.id=e.product_id JOIN users u ON u.id=e.user_id ORDER BY e.id DESC LIMIT 100',
        )
      ).rows,
    );
  });
  router.post('/', async (req, res) => {
    object(req.body);
    const requestId = uuid(req.body.requestId);
    const productId = integer(req.body.productId, 'Producto', 1, 2147483647);
    const quantity = integer(req.body.quantity, 'Cantidad');
    const note = text(req.body.note, 'Observación', 500, true);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [
        'stock-entry:' + requestId,
      ]);
      const existing = (
        await client.query('SELECT * FROM stock_entries WHERE request_id=$1', [requestId])
      ).rows[0];
      if (existing) {
        if (
          existing.user_id !== req.user.id ||
          existing.product_id !== productId ||
          existing.quantity !== quantity ||
          existing.note !== note
        )
          throw new HttpError(409, 'Esta solicitud ya corresponde a otra entrada de mercadería.');
        await client.query('COMMIT');
        res.status(200).json(existing);
        return;
      }
      const product = (
        await client.query('SELECT id,stock,active FROM products WHERE id=$1 FOR UPDATE', [
          productId,
        ])
      ).rows[0];
      if (!product?.active) throw new HttpError(400, 'Selecciona un material activo.');
      if (product.stock + quantity > 2147483647)
        throw new HttpError(400, 'La cantidad supera el stock máximo permitido.');
      await client.query(
        'UPDATE products SET stock=stock+$1,updated_by=$2,updated_at=now() WHERE id=$3',
        [quantity, req.user.id, productId],
      );
      const { rows } = await client.query(
        'INSERT INTO stock_entries(product_id,user_id,quantity,note,request_id) VALUES($1,$2,$3,$4,$5) RETURNING *',
        [productId, req.user.id, quantity, note, requestId],
      );
      await client.query('COMMIT');
      res.status(201).json(rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  });
  return router;
}
