/**
 * HTTP Client for calling downstream microservices
 * No database connections - only API-to-API communication
 */

const API_TIMEOUT = 30000;

/**
 * Make HTTP request to downstream service
 * @param {string} url - Full URL to service endpoint
 * @param {object} options - Fetch options
 * @returns {Promise<any>} - Response JSON
 */
async function apiCall(url, options = {}) {
  try {
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      timeout: API_TIMEOUT
    };

    const response = await fetch(url, { ...defaultOptions, ...options });

    if (!response.ok) {
      throw new Error(`API Call Failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] API Call Error:`, {
      url,
      error: error.message
    });
    throw error;
  }
}

/**
 * GET request
 */
async function get(url, options = {}) {
  return apiCall(url, { ...options, method: 'GET' });
}

/**
 * POST request
 */
async function post(url, payload, options = {}) {
  return apiCall(url, {
    ...options,
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * PUT request
 */
async function put(url, payload, options = {}) {
  return apiCall(url, {
    ...options,
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

module.exports = {
  get,
  post,
  put,
  apiCall
};
