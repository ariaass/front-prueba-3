import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { HttpError, text } from './validation.js';

const scrypt = promisify(scryptCallback);
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128)
    throw new HttpError(400, 'La contraseña debe tener entre 8 y 128 caracteres.');
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${hash.toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || password.length > 128 || typeof stored !== 'string')
    return false;
  const [algorithm, salt, hash] = stored.split(':');
  if (algorithm !== 'scrypt' || !salt || !/^[0-9a-f]{128}$/.test(hash || '')) return false;
  const actual = await scrypt(password, salt, 64);
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'));
}
export const publicUser = (user) => ({
  id: user.id,
  username: user.username,
  full_name: user.full_name,
  role: user.role,
  active: user.active,
});
export function username(value) {
  const name = text(value, 'Usuario', 40).toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(name))
    throw new HttpError(
      400,
      'El usuario debe tener entre 3 y 40 letras, números, puntos, guiones o guiones bajos.',
    );
  return name;
}
export function authentication(pool) {
  return async (req, res, next) => {
    if (!req.session.userId) throw new HttpError(401, 'Inicia sesión para entrar a la bodega.');
    const { rows } = await pool.query(
      'SELECT id,username,full_name,role,active FROM users WHERE id=$1 AND active=true',
      [req.session.userId],
    );
    if (!rows[0]) {
      req.session.destroy(() => {});
      throw new HttpError(401, 'Tu sesión ya no está disponible. Vuelve a ingresar.');
    }
    req.user = rows[0];
    next();
  };
}
export function adminOnly(req, res, next) {
  if (req.user.role !== 'admin')
    throw new HttpError(403, 'Esta acción está disponible solo para el administrador.');
  next();
}
