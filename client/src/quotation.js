export function buildQuotation({ name, quantity, measure, notes } = {}) {
  return [
    'Hola, quisiera solicitar una cotización.',
    '',
    `Producto: ${name?.trim() || '[indicar materiales]'}`,
    `Cantidad: ${quantity?.trim() || '[indicar cantidad]'}`,
    `Medida o presentación: ${measure?.trim() || '[indicar lo que necesito]'}`,
    notes?.trim() ? `Comentarios: ${notes.trim()}` : null,
    '',
    '¿Me pueden confirmar precio y disponibilidad? Gracias.',
  ]
    .filter((line) => line !== null)
    .join('\n');
}
export function whatsappUrl(phone, message) {
  const number = String(phone || '').replace(/\D/g, '');
  return /^[1-9]\d{9,14}$/.test(number)
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : null;
}
