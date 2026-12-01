import { Router } from 'express';
import { hashPassword, publicUser, username } from '../auth.js';
import { boolean, HttpError, id, object, text } from '../validation.js';

function role(value) {
  if (!['admin', 'bodeguero'].includes(value))
    throw new HttpError(400, 'Selecciona administrador o bodeguero.');
  return value;
}
export function userRoutes(pool) {
  const router = Router();
  router.get('/', async (req, res) =>
    res.json(
      (
        await pool.query(
          'SELECT id,username,full_name,role,active,created_at FROM users ORDER BY id',
        )
      ).rows,
    ),
  );
  router.post('/', async (req, res) => {
    object(req.body);
    const name = username(req.body.username),
      fullName = text(req.body.fullName, 'Nombre', 100),
      userRole = role(req.body.role),
      hash = await hashPassword(req.body.password);
    const { rows } = await pool.query(
      'INSERT INTO users(username,full_name,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id,username,full_name,role,active',
      [name, fullName, hash, userRole],
    );
    res.status(201).json(rows[0]);
  });
  router.patch('/:id', async (req, res) => {
    object(req.body);
    const userId = id(req.params.id);
    const values = [],
      updates = [];
    const add = (column, value) => {
      values.push(value);
      updates.push(`${column}=$${values.length}`);
    };
    if (req.body.fullName !== undefined) add('full_name', text(req.body.fullName, 'Nombre', 100));
    if (req.body.role !== undefined) {
      const value = role(req.body.role);
      if (userId === req.user.id && value !== 'admin')
        throw new HttpError(400, 'No puedes quitarte tus propios permisos de administrador.');
      add('role', value);
    }
    if (req.body.active !== undefined) {
      const value = boolean(req.body.active, 'Estado');
      if (userId === req.user.id && !value)
        throw new HttpError(400, 'No puedes desactivar tu propia cuenta.');
      add('active', value);
    }
    if (req.body.password !== undefined)
      add('password_hash', await hashPassword(req.body.password));
    if (!updates.length) throw new HttpError(400, 'No hay cambios para guardar.');
    values.push(userId);
    const { rows } = await pool.query(
      `UPDATE users SET ${updates.join(',')} WHERE id=$${values.length} RETURNING id,username,full_name,role,active`,
      values,
    );
    if (!rows[0]) throw new HttpError(404, 'El usuario no existe.');
    res.json(publicUser(rows[0]));
  });
  return router;
}
