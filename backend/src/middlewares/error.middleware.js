export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { message: `Route not found: ${req.method} ${req.originalUrl}` },
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      error: { message: "An account with this email already exists" },
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      error: { message: error.message },
    });
  }

  if (error.response?.status === 404) {
    return res.status(404).json({
      success: false,
      error: { message: "The requested GitHub profile was not found" },
    });
  }

  if (error.response?.status === 401 || error.response?.status === 403) {
    return res.status(502).json({
      success: false,
      error: { message: "GitHub rejected the request or rate limit was reached" },
    });
  }

  const statusCode = error.statusCode || 500;
  const message =
    statusCode >= 500 ? "An unexpected server error occurred" : error.message;
  if (statusCode >= 500) console.error(error);

  return res.status(statusCode).json({
    success: false,
    error: { message },
  });
}
