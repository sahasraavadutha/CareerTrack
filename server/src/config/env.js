const MIN_SECRET_LENGTH = 32;

/** Reads configuration once and fails fast when something important is missing. */
export function loadEnv() {
  const { PORT = 5000, MONGODB_URI, JWT_SECRET, CLIENT_URL = 'http://localhost:5173' } = process.env;

  if (!MONGODB_URI) throw new Error('MONGODB_URI is not set. Copy .env.example to .env.');
  if (!JWT_SECRET || JWT_SECRET.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`);
  }

  return {
    port: PORT,
    mongoUri: MONGODB_URI,
    jwtSecret: JWT_SECRET,
    clientOrigins: CLIENT_URL.split(',').map((origin) => origin.trim().replace(/\/$/, '')),
  };
}
