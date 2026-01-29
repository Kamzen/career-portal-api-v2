const { ApiError } = require("../utils/Response");

// Map of common Sequelize/database error messages to user-friendly messages
const getDatabaseErrorMessage = (error) => {
  const errorName = error.name || "";
  const errorMessage = error.message || "";

  // Unique constraint violations
  if (errorName === "SequelizeUniqueConstraintError") {
    const field = error.errors?.[0]?.path || "field";
    return `This ${field} is already in use. Please use a different one.`;
  }

  // Validation errors
  if (errorName === "SequelizeValidationError") {
    const messages = error.errors?.map((err) => err.message).join(", ");
    return messages || "Please check your input and try again.";
  }

  // Foreign key constraint violations
  if (errorName === "SequelizeForeignKeyConstraintError") {
    return "Unable to complete this operation. Please ensure all related records exist.";
  }

  // Database connection errors
  if (errorName === "SequelizeConnectionError") {
    return "We're having trouble connecting to our services. Please try again in a moment.";
  }

  // Timeout errors
  if (errorName === "SequelizeTimeoutError") {
    return "This operation is taking longer than expected. Please try again.";
  }

  // JSON Web Token errors
  if (errorName === "JsonWebTokenError") {
    return "Invalid authentication token. Please log in again.";
  }

  if (errorName === "TokenExpiredError") {
    return "Your session has expired. Please log in again.";
  }

  // Multer/file upload errors
  if (errorName === "MulterError") {
    if (errorMessage.includes("File too large")) {
      return "The file you're trying to upload is too large. Please choose a smaller file.";
    }
    return "There was a problem uploading your file. Please try again.";
  }

  return null;
};

const ErrorMid = (err, req, res, next) => {
  // Log full error details for debugging (server-side only)
  console.error("Error Details:", {
    name: err.name,
    message: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method
  });

  // Handle ApiError instances (expected operational errors)
  if (err instanceof ApiError) {
    const response = {
      success: false,
      message: err.message
    };

    // Include errorType if provided for client-side handling
    if (err.errorType) {
      response.errorType = err.errorType;
    }

    return res.status(err.errorCode).json(response);
  }

  // Handle database and common errors with user-friendly messages
  const userFriendlyMessage = getDatabaseErrorMessage(err);
  if (userFriendlyMessage) {
    return res.status(400).json({
      success: false,
      message: userFriendlyMessage
    });
  }

  // Handle unexpected errors - don't expose internal details to users
  const statusCode = err.statusCode || err.errorCode || 500;
  const message =
    process.env.NODE_ENV === "development"
      ? err.message
      : "Something went wrong. Please try again or contact support if the problem persists.";

  return res.status(statusCode).json({
    success: false,
    message: message
  });
};

module.exports = ErrorMid;
