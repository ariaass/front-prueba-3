import { Router } from 'express';
import { adminOnly } from '../auth.js';
import { HttpError, id, productInput } from '../validation.js';
import { filters } from './catalog.js';

export const productSelect =
  'SELECT p.*,p.price::float8 AS price,c.name AS category_name,(p.stock<=p.min_stock) AS low_stock FROM products p JOIN categories c ON c.id=p.category_id';
const columns = {
  sku: 'sku',
  name: 'name',
  description: 'description',
  categoryId: 'category_id',
  unit: 'unit',
  price: 'price',
  minStock: 'min_stock',
  imageUrl: 'image_url',
  published: 'published',
  active: 'active',
};

export function productRoutes(pool) {
  const router = Router();
  router.get('/', async (req, res) => {
    const { where, values } = filters(req.query);
    const showArchived = req.user.role === 'admin' && req.query.archived === 'true';
    const low = req.query.low === 'true' ? ' AND p.stock<=p.min_stock' : '';
    const { rows } = await pool.query(
      `${productSelect} WHERE ${showArchived ? 'true' : 'p.active'}${where}${low} ORDER BY p.name`,
      values,
    );
    res.json(rows);
  });
  router.get('/categories', async (req, res) => {
    res.json((await pool.query('SELECT id,name FROM categories ORDER BY name')).rows);
  });
  router.post('/', adminOnly, async (req, res) => {
    const data = productInput(req.body);
    const keys = Object.keys(data);
    const values = keys.map((k) => data[k]);
    values.push(req.user.id);
    const { rows } = await pool.query(
      `INSERT INTO products (${keys.map((k) => columns[k]).join(',')},updated_by) VALUES (${values.map((_, i) => '$' + (i + 1)).join(',')}) RETURNING id`,
      values,
    );
    res
      .status(201)
      .json((await pool.query(`${productSelect} WHERE p.id=$1`, [rows[0].id])).rows[0]);
  });
  router.patch('/:id', adminOnly, async (req, res) => {
    const productId = id(req.params.id);
    const data = productInput(req.body, true);
    const keys = Object.keys(data);
    const values = keys.map((k) => data[k]);
    values.push(req.user.id, productId);
    const result = await pool.query(
      `UPDATE products SET ${keys.map((k, i) => `${columns[k]}=$${i + 1}`).join(',')},updated_by=$${values.length - 1},updated_at=now() WHERE id=$${values.length} RETURNING id`,
      values,
    );
    if (!result.rowCount) throw new HttpError(404, 'El material ya no está disponible.');
    res.json((await pool.query(`${productSelect} WHERE p.id=$1`, [productId])).rows[0]);
  });
  return router;
}
