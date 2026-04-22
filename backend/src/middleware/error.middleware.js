'use strict';

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
}

function errorHandler(err, req, res, _next) {
  console.error('[error]', err.message);
  if (process.env.NODE_ENV === 'development') console.error(err.stack);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
