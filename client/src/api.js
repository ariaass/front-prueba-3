export async function api(path, options = {}) {
  const { body, ...rest } = options;
  let response;
  try {
    response = await fetch('/api' + path, {
      credentials: 'same-origin',
      ...rest,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...rest.headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('No pudimos conectar con el servidor. Inténtalo nuevamente.');
  }
  if (response.status === 204) return null;
  let data;
  try {
    if (!response.headers.get('content-type')?.includes('application/json'))
      throw new Error('INVALID_RESPONSE');
    data = await response.json();
    if (data === null || typeof data !== 'object') throw new Error('INVALID_RESPONSE');
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(
      'No pudimos leer la respuesta del servidor. Conservamos tus datos para que puedas reintentar.',
    );
  }
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/'))
      window.dispatchEvent(new Event('ferrova:unauthorized'));
    const error = new Error(data.error || 'No pudimos completar la operación.');
    error.status = response.status;
    throw error;
  }
  return data;
}
