import '../src/config.js';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { prepareDumpForPgAdmin } from './prepare-dump.js';

try {
  const versions = await readdir('C:/Program Files/PostgreSQL').catch(() => []);
  const bin =
    process.env.PG_BIN ||
    versions
      .sort((a, b) => Number(b) - Number(a))
      .map((v) => `C:/Program Files/PostgreSQL/${v}/bin`)
      .find((p) => existsSync(path.join(p, 'pg_dump.exe')));
  const executable = bin
    ? path.join(bin, process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump')
    : 'pg_dump';
  const sql = execFileSync(
    executable,
    ['--no-owner', '--no-privileges', '--encoding=UTF8', '--inserts'],
    {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
      windowsHide: true,
    },
  );
  // Query Tool necesita SQL sin metacomandos de psql. El ajuste de tiempo
  // de transacción no forma parte del esquema ni de los datos exportados.
  const compatible = prepareDumpForPgAdmin(sql);
  const target = fileURLToPath(new URL('../../database/ferrova-dump.sql', import.meta.url));
  await writeFile(target, compatible, 'utf8');
  console.log('Respaldo generado en database/ferrova-dump.sql');
} catch (error) {
  console.error(
    'No se pudo crear el respaldo. Revisa server/.env y PG_BIN. No se modificaron los datos de la base.',
  );
  console.error('Código:', error.code || error.status || 'EXPORT_ERROR');
  process.exitCode = 1;
}
