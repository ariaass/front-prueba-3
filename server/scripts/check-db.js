import { pool } from '../src/db.js';
try {
  const { rows } = await pool.query(
    'SELECT current_database() AS database,current_user AS username,(SELECT count(*)::int FROM products) AS products',
  );
  console.log(
    `Conexión correcta. Base: ${rows[0].database}. Usuario: ${rows[0].username}. Materiales: ${rows[0].products}.`,
  );
} catch (error) {
  console.error(
    'No se pudo conectar o todavía falta cargar el SQL. Revisa server/.env y README.md.',
  );
  console.error('Código:', error.code || 'CONNECTION_ERROR');
  process.exitCode = 1;
} finally {
  await pool.end();
}
