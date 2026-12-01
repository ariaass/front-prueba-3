export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new HttpError(400, 'Los datos enviados no son válidos.');
  return value;
}
export function text(value, label, max = 120, optional = false) {
  if (optional && (value === undefined || value === '')) return '';
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new HttpError(400, `${label}: ingresa un texto de entre 1 y ${max} caracteres.`);
  return value.trim();
}
export function integer(value, label, min = 1, max = 1000000) {
  if (!Number.isInteger(value) || value < min || value > max)
    throw new HttpError(400, `${label}: ingresa un número entero entre ${min} y ${max}.`);
  return value;
}
export function id(value) {
  return integer(Number(value), 'Identificador', 1, 2147483647);
}
export function boolean(value, label) {
  if (typeof value !== 'boolean') throw new HttpError(400, `${label}: valor no válido.`);
  return value;
}
export function uuid(value) {
  if (
    typeof value !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  )
    throw new HttpError(400, 'La solicitud necesita un identificador válido.');
  return value.toLowerCase();
}
export function productInput(body, partial = false) {
  object(body);
  const fields = {
    sku: (v) => text(v, 'Código', 40).toUpperCase(),
    name: (v) => text(v, 'Nombre', 120),
    description: (v) => text(v, 'Descripción', 1500, true),
    categoryId: (v) => integer(v, 'Categoría', 1, 2147483647),
    unit: (v) => text(v, 'Unidad', 30),
    price: (v) => integer(v, 'Precio', 0, 100000000),
    minStock: (v) => integer(v, 'Stock mínimo', 0),
    imageUrl: (v) => {
      const image = text(v, 'Imagen', 300, true);
      if (image && !/^\/images\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(image))
        throw new HttpError(400, 'Selecciona una imagen del catálogo.');
      return image;
    },
    published: (v) => boolean(v, 'Visibilidad'),
    active: (v) => boolean(v, 'Estado'),
  };
  const defaults = { description: '', minStock: 5, imageUrl: '', published: true, active: true };
  const result = {};
  for (const [key, parse] of Object.entries(fields)) {
    if (body[key] !== undefined) result[key] = parse(body[key]);
    else if (!partial) result[key] = parse(defaults[key]);
  }
  if (!Object.keys(result).length) throw new HttpError(400, 'No hay cambios para guardar.');
  return result;
}
export function saleInput(body) {
  object(body);
  if (
    typeof body.requestId !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.requestId)
  )
    throw new HttpError(400, 'La venta necesita un identificador válido.');
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50)
    throw new HttpError(400, 'Agrega entre 1 y 50 materiales.');
  const items = body.items.map((item) => {
    object(item);
    return {
      productId: integer(item.productId, 'Producto', 1, 2147483647),
      quantity: integer(item.quantity, 'Cantidad'),
      ...(item.expectedPrice !== undefined
        ? { expectedPrice: integer(item.expectedPrice, 'Precio revisado', 0, 100000000) }
        : {}),
    };
  });
  if (new Set(items.map((i) => i.productId)).size !== items.length)
    throw new HttpError(400, 'Cada material debe aparecer una sola vez en la venta.');
  return { requestId: body.requestId, items: items.sort((a, b) => a.productId - b.productId) };
}
