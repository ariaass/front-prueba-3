import { Router } from 'express';
import { HttpError, saleInput } from '../validation.js';

async function getSale(client, saleId) {
  const sale = (
    await client.query(
      'SELECT s.*,s.total::float8 AS total,u.username,u.full_name FROM sales s JOIN users u ON u.id=s.user_id WHERE s.id=$1',
      [saleId],
    )
  ).rows[0];
  sale.items = (
    await client.query(
      'SELECT id,product_id,product_name,unit,quantity,unit_price::float8 AS unit_price FROM sale_items WHERE sale_id=$1 ORDER BY id',
      [saleId],
    )
  ).rows;
  return sale;
}
export function salesRoutes(pool) {
  const router = Router();
  router.get('/', async (req, res) => {
    const result = await pool.query(
      `SELECT s.id FROM sales s ${req.user.role === 'admin' ? '' : 'WHERE s.user_id=$1'} ORDER BY s.id DESC LIMIT 100`,
      req.user.role === 'admin' ? [] : [req.user.id],
    );
    res.json(await Promise.all(result.rows.map((s) => getSale(pool, s.id))));
  });
  router.post('/', async (req, res) => {
    const { requestId, items } = saleInput(req.body);
    const client = await pool.connect();
    let saleId,
      status = 201;
    try {
      await client.query('BEGIN');
      // Serializa reintentos de la misma solicitud, incluso si llegan juntos.
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [requestId]);
      const existing = (
        await client.query('SELECT id,user_id FROM sales WHERE request_id=$1', [requestId])
      ).rows[0];
      if (existing) {
        const sale = await getSale(client, existing.id);
        const previous = sale.items
          .map((i) => ({ productId: i.product_id, quantity: i.quantity }))
          .sort((a, b) => a.productId - b.productId);
        const requested = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
        if (
          existing.user_id !== req.user.id ||
          JSON.stringify(previous) !== JSON.stringify(requested)
        )
          throw new HttpError(409, 'Esta solicitud ya corresponde a otra venta.');
        saleId = existing.id;
        status = 200;
      } else {
        const { rows: products } = await client.query(
          'SELECT id,name,unit,price,stock,active FROM products WHERE id=ANY($1::int[]) ORDER BY id FOR UPDATE',
          [items.map((i) => i.productId)],
        );
        if (products.length !== items.length || products.some((p) => !p.active))
          throw new HttpError(
            409,
            'Uno de los materiales ya no está disponible. Actualiza la lista.',
          );
        const total = items.reduce((sum, item, index) => {
          const p = products[index];
          if (p.stock < item.quantity)
            throw new HttpError(
              409,
              `Quedan ${p.stock} ${p.unit} de ${p.name}. Revisa la cantidad.`,
            );
          if (item.expectedPrice !== undefined && item.expectedPrice !== Number(p.price))
            throw new HttpError(
              409,
              `El precio de ${p.name} se actualizó. Vuelve a revisar la venta.`,
            );
          return sum + Number(p.price) * item.quantity;
        }, 0);
        if (!Number.isSafeInteger(total))
          throw new HttpError(400, 'El total de la venta supera el máximo permitido.');
        saleId = (
          await client.query(
            'INSERT INTO sales(request_id,user_id,total) VALUES($1,$2,$3) RETURNING id',
            [requestId, req.user.id, total],
          )
        ).rows[0].id;
        for (let i = 0; i < items.length; i++) {
          const p = products[i],
            item = items[i];
          await client.query(
            'INSERT INTO sale_items(sale_id,product_id,product_name,unit,quantity,unit_price) VALUES($1,$2,$3,$4,$5,$6)',
            [saleId, p.id, p.name, p.unit, item.quantity, p.price],
          );
          await client.query('UPDATE products SET stock=stock-$1,updated_at=now() WHERE id=$2', [
            item.quantity,
            p.id,
          ]);
        }
      }
      const sale = await getSale(client, saleId);
      await client.query('COMMIT');
      res.status(status).json(sale);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  });
  return router;
}
