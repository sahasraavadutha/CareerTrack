import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { HttpError, validationError } from '../utils/HttpError.js';
import { pickStrings } from '../utils/input.js';
import { signToken } from '../utils/token.js';

const SALT_ROUNDS = 12;

const session = (user) => ({ token: signToken(user.id), user: user.toPublic() });

export async function register(req, res) {
  const { name, email, password = '' } = pickStrings(req.body, ['name', 'email', 'password']);

  // bcrypt only reads the first 72 bytes, so longer passwords are rejected.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw validationError({ password: 'Password must be between 8 and 72 characters' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(session(user));
}

export async function login(req, res) {
  const { email = '', password = '' } = pickStrings(req.body, ['email', 'password']);
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');

  // The same message for both cases avoids revealing which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  res.json(session(user));
}

export function getMe(req, res) {
  res.json({ user: req.user.toPublic() });
}
