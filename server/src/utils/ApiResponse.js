/**
 * Standardized API response class.
 */
class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Response message
   * @param {*} data - Response data payload
   */
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.success = statusCode >= 200 && statusCode < 300;
    this.message = message;
    this.data = data;
  }
}

/**
 * Helper to send a standardized JSON response.
 * @param {object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Response message
 * @param {*} data - Response data payload
 */
const sendResponse = (res, statusCode, message, data = null) => {
  const response = new ApiResponse(statusCode, message, data);
  return res.status(statusCode).json(response);
};

module.exports = { ApiResponse, sendResponse };
