import rateLimit from 'express-rate-limit';
import { config } from '../../shared/config/env';

export const rateLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        name: 'TooManyRequests',
        message: 'Too many requests, please try again later',
        retryAfter: Math.ceil(config.RATE_LIMIT_WINDOW_MS / 1000),
      },
      timestamp: new Date().toISOString(),
    });
  },
});
