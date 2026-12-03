const timeoutMs = 5000;

class HttpError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   */
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/**
 * @param {Parameters<fetch>[0]} url
 * @param {Parameters<fetch>[1]} init
 * @returns
 */
module.exports = async (url, init = {}) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    ...init,
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    const error = new HttpError(errorBody, response.status);
    error.status = response.status;
    throw error;
  }

  return response.json();
};
