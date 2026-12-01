import './config.js';
import pg from 'pg';
export const pool = new pg.Pool({ connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000 });
pool.on('error', (error) =>
  console.error('Conexión PostgreSQL:', error.code || 'error inesperado'),
);
