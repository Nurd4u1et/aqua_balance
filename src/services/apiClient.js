/** Error returned by the AquaBalance API or by the request layer. */
export class ApiError extends Error {
  constructor(message, { code = 'API_ERROR', status = 0, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '');

async function readError(response) {
  try {
    const body = await response.json();
    const apiError = body?.error;
    return new ApiError(apiError?.message || `Request failed (${response.status})`, {
      code: apiError?.code || 'HTTP_ERROR',
      status: response.status,
      details: apiError?.details,
    });
  } catch {
    return new ApiError(`Request failed (${response.status})`, {
      code: 'HTTP_ERROR',
      status: response.status,
    });
  }
}

/** Make a GET request, retrying once only when fetch itself has a network failure. */
export async function getJson(path, { signal } = {}) {
  if (!baseUrl) {
    throw new ApiError('Set VITE_API_URL in your local environment to connect to the catalog.', {
      code: 'CONFIGURATION_ERROR',
    });
  }

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!response.ok) throw await readError(response);
      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      if (error instanceof ApiError || attempt === 1) {
        if (error instanceof ApiError) throw error;
        throw new ApiError('Could not reach the AquaBalance API. Check your connection and try again.', {
          code: 'NETWORK_ERROR',
        });
      }
    }
  }
  throw new ApiError('Could not reach the AquaBalance API.', { code: 'NETWORK_ERROR' });
}

/** Make one POST request. Simulation writes are never retried automatically. */
export async function postJson(path, body, { signal } = {}) {
  if (!baseUrl) {
    throw new ApiError('Set VITE_API_URL in your local environment to connect to the simulation API.', {
      code: 'CONFIGURATION_ERROR',
    });
  }
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Could not reach the AquaBalance API. Check your internet connection.', { code: 'NETWORK_ERROR' });
  }
  if (!response.ok) throw await readError(response);
  try {
    return await response.json();
  } catch {
    throw new ApiError('The simulation response could not be read.', { code: 'INVALID_RESPONSE', status: response.status });
  }
}
