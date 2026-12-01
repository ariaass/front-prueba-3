import { config } from './config.js';
import { pool } from './db.js';
import { createApp } from './app.js';

const app = createApp({
  pool,
  sessionSecret: config.sessionSecret,
  contacts: config.contacts,
  production: config.production,
});
const server = app.listen(config.port, '127.0.0.1', () =>
  console.log(`API Ferrova: http://localhost:${config.port}`),
);
server.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `El puerto ${config.port} está ocupado. Detén la otra ejecución del proyecto.`
      : error.message,
  );
  process.exitCode = 1;
});
const stop = () =>
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
