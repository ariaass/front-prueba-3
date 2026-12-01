import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });

// Valores para ejecutar la entrega localmente; la contraseña se configura en .env.
process.env.PGHOST ||= '127.0.0.1';
process.env.PGPORT ||= '5432';
process.env.PGDATABASE ||= 'ferrova';
process.env.PGUSER ||= 'postgres';

export const config = {
  port: Number(process.env.PORT) || 3001,
  production: process.env.NODE_ENV === 'production',
  sessionSecret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  contacts: {
    whatsapp: '56954148036',
    email: 'cotizaciones@ferrova.example',
    address: '',
    hours: 'Lunes a viernes, de 9:00 a 17:00',
  },
};
if (config.production && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32))
  throw new Error('Configura SESSION_SECRET con al menos 32 caracteres.');
