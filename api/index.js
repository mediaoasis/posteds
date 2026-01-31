// Vercel serverless function wrapper for Express app
import app from '../server.js';

// Add error handler for unhandled errors
app.use((err, req, res, _next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

export default app;
