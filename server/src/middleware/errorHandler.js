import mongoose from 'mongoose';

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/** The single place where errors become HTTP responses. */
export function errorHandler(error, _req, res, _next) {
  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(error.errors).map(([key, value]) => [key, value.message]),
    );
    return res.status(400).json({ message: 'Please fix the highlighted fields', fields });
  }
  // MongoDB duplicate key: the unique index on User.email.
  if (error.code === 11000) {
    const message = 'An account with this email already exists';
    return res.status(409).json({ message, fields: { email: message } });
  }

  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  const message = status >= 500 ? 'Something went wrong on the server' : error.message;
  res.status(status).json({ message, fields: error.fields });
}
