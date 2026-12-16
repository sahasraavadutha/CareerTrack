import { validationError } from './HttpError.js';

/**
 * Copies only the allowed keys from a request body and requires each to be a string.
 * This blocks query-operator objects and server-owned fields such as `user`.
 */
export function pickStrings(body, allowed) {
  const source = body ?? {};
  const result = {};
  for (const key of allowed) {
    if (source[key] === undefined) continue;
    if (typeof source[key] !== 'string') throw validationError({ [key]: `${key} must be text` });
    result[key] = source[key];
  }
  return result;
}

/** Accepts only real calendar dates written as YYYY-MM-DD (rejects e.g. 2026-02-30). */
export function parseDate(value, key, label) {
  const date = new Date(`${value}T00:00:00.000Z`);
  const isValid =
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value);
  if (!isValid) throw validationError({ [key]: `${label} must be a valid date` });
  return date;
}

export function positiveInt(value, fallback, max) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? Math.min(number, max) : fallback;
}

export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
