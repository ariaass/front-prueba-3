export function prepareDumpForPgAdmin(sql) {
  return sql
    .replace(/^\\(?:un)?restrict\s+.*\r?\n/gm, '')
    .replace(/^SET transaction_timeout = 0;\r?\n/gm, '');
}
