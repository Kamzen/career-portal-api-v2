class ApiError extends Error {
  constructor(message, code, isOperational = true, errorType = null) {
    super(message);
    this.message = message || "Something went wrong. Please try again.";
    this.errorCode = code || 500;
    this.isOperational = isOperational; // true for expected errors, false for programming errors
    this.errorType = errorType; // optional error type for client-side handling
    Error.captureStackTrace(this, this.constructor);
  }
}

const ApiResp = (message, key = "data", data = {}) => {
  return {
    success: true,
    message: message,
    [key]: data
  };
};

module.exports = {
  ApiError,
  ApiResp
};
