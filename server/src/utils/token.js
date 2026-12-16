import jwt from 'jsonwebtoken';

const OPTIONS = { algorithm: 'HS256', expiresIn: '7d' };

export const signToken = (userId) => jwt.sign({ sub: userId }, process.env.JWT_SECRET, OPTIONS);

export const verifyToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
