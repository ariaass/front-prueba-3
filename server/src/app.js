import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adminOnly, authentication, publicUser, verifyPassword, username } from './auth.js';
import { HttpError, object } from './validation.js';
import { catalogRoutes } from './routes/catalog.js';
import { productRoutes } from './routes/products.js';
import { salesRoutes } from './routes/sales.js';
import { stockRoutes } from './routes/stock.js';
import { userRoutes } from './routes/users.js';

export function createApp({
  pool,
  sessionSecret,
  contacts = {},
  loginLimit = 20,
  production = false,
}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('origin');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin) {
      let host;
      try {
        host = new URL(origin).host;
      } catch {
        throw new HttpError(403, 'Origen de solicitud no válido.');
      }
      if (host !== req.get('host') && !['localhost:5173', '127.0.0.1:5173'].includes(host))
        throw new HttpError(403, 'Origen de solicitud no permitido.');
    }
    next();
  });
  app.use(
    session({
      name: 'ferrova.sid',
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'strict',
        secure: production,
        maxAge: 8 * 60 * 60 * 1000,
      },
    }),
  );
  const requireUser = authentication(pool);
  app.get('/api/health', async (req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ ok: true, database: true });
    } catch {
      res.status(503).json({
        ok: false,
        database: false,
        error: 'No se pudo conectar a PostgreSQL. Revisa server/.env y la carga del SQL.',
      });
    }
  });
  app.use('/api/catalog', catalogRoutes(pool, contacts));
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: loginLimit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiados intentos. Espera unos minutos e inténtalo nuevamente.' },
  });
  app.post('/api/auth/login', loginLimiter, async (req, res) => {
    object(req.body);
    const name = username(req.body.username);
    const { rows } = await pool.query('SELECT * FROM users WHERE username=$1 AND active=true', [
      name,
    ]);
    const dummy =
      'scrypt:ferrova-admin-demo:dfae55abc4219d05a313b57912630c418cc24bcbe6af988662ce8dec328e72f86e2df0eff9c9c10be3abeaa9309ee14d999ed7d176d80e18ce74870f8cde7442';
    const valid = await verifyPassword(req.body.password, rows[0]?.password_hash || dummy);
    if (!rows[0] || !valid) throw new HttpError(401, 'Usuario o contraseña incorrectos.');
    await new Promise((resolve, reject) =>
      req.session.regenerate((error) => (error ? reject(error) : resolve())),
    );
    req.session.userId = rows[0].id;
    await new Promise((resolve, reject) =>
      req.session.save((error) => (error ? reject(error) : resolve())),
    );
    res.json(publicUser(rows[0]));
  });
  app.get('/api/auth/me', requireUser, (req, res) => res.json(publicUser(req.user)));
  app.post('/api/auth/logout', (req, res) =>
    req.session.destroy((error) => {
      if (error) return res.status(500).json({ error: 'No se pudo cerrar la sesión.' });
      res
        .clearCookie('ferrova.sid', { httpOnly: true, sameSite: 'strict', secure: production })
        .sendStatus(204);
    }),
  );
  app.use('/api/products', requireUser, productRoutes(pool));
  app.use('/api/sales', requireUser, salesRoutes(pool));
  app.use('/api/stock-entries', requireUser, adminOnly, stockRoutes(pool));
  app.use('/api/users', requireUser, adminOnly, userRoutes(pool));
  app.use('/api', (req, res) => res.status(404).json({ error: 'La ruta solicitada no existe.' }));
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get(/.*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    let status = error.status || 500,
      message = error.status
        ? error.message
        : 'No pudimos completar la operación. Inténtalo nuevamente.';
    if (error.code === '23505') {
      status = 409;
      message = 'Ya existe un registro con ese código o nombre de usuario.';
    }
    if (['23503', '23514', '22003', '22P02'].includes(error.code)) {
      status = 400;
      message = 'Revisa los datos y las cantidades ingresadas.';
    }
    if (['ECONNREFUSED', '28P01', '3D000', '42P01', '57P01'].includes(error.code)) {
      status = 503;
      message =
        'Los datos no están disponibles por el momento. Vuelve a intentarlo en unos minutos.';
    }
    if (error.type === 'entity.parse.failed') {
      status = 400;
      message = 'Los datos enviados no tienen un formato válido.';
    }
    if (status >= 500) console.error('Error API:', error.code || error.message);
    res.status(status).json({ error: message });
  });
  return app;
}
