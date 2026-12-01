import { Router } from 'express';
import { id } from '../validation.js';

export function filters(query, values = []) {
  const conditions = [];
  if (typeof query.q === 'string' && query.q.trim()) {
    values.push(
      '%' +
        query.q
          .trim()
          .slice(0, 100)
          .replace(/[\\%_]/g, '\\$&') +
        '%',
    );
    conditions.push(
      `(p.name ILIKE $${values.length} OR p.sku ILIKE $${values.length} OR c.name ILIKE $${values.length})`,
    );
  }
  if (query.category && query.category !== 'all') {
    values.push(id(query.category));
    conditions.push(`p.category_id=$${values.length}`);
  }
  return { where: conditions.length ? ' AND ' + conditions.join(' AND ') : '', values };
}
export function catalogRoutes(pool, contacts) {
  const router = Router();
  router.get('/products', async (req, res) => {
    const { where, values } = filters(req.query);
    const { rows } = await pool.query(
      `SELECT p.id,p.name,p.description,p.unit,p.image_url,p.category_id,c.name AS category_name FROM products p JOIN categories c ON c.id=p.category_id WHERE p.active AND p.published${where} ORDER BY p.id`,
      values,
    );
    res.json(rows);
  });
  router.get('/categories', async (req, res) => {
    const { rows } = await pool.query(
      'SELECT c.id,c.name,count(p.id)::int AS product_count FROM categories c JOIN products p ON p.category_id=c.id AND p.active AND p.published GROUP BY c.id ORDER BY c.id',
    );
    res.json(rows);
  });
  router.get('/contact', (req, res) => res.json(contacts));
  return router;
}
