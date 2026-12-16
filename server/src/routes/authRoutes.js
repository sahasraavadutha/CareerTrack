import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getMe, login, register } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

// Slows down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again in a few minutes.' },
  skip: () => process.env.NODE_ENV === 'test',
});

const router = Router();
router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.get('/me', requireAuth, getMe);

export default router;
