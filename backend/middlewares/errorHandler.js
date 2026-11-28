const errorHandler = (err, req, res, next) => {
  // Log the error (optional)
  console.error(err.stack);
  // Or use a proper logger:
  // logger.error(err.stack);

  // Handle specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: err.message
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }

  // Handle custom error objects with status codes
  if (err.status) {
    return res.status(err.status).json({
      success: false,
      error: err.message || 'An error occurred',
      code: err.code || undefined
    });
  }

  // Default to 500 server error
  res.status(500).json({
    success: false,
    error: 'Something went wrong on the server',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

export default errorHandler; // Changed to ES export