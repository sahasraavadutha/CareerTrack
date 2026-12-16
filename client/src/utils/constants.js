// Mirrors server/src/models/Application.js. The server remains the authority.
export const JOB_TYPES = ['Full-time', 'Internship', 'Remote'];
export const STATUSES = ['Applied', 'Interview Scheduled', 'Selected', 'Rejected'];

export const STATUS_STYLES = {
  Applied: { color: '#2563eb', badge: 'bg-blue-100 text-blue-800' },
  'Interview Scheduled': { color: '#d97706', badge: 'bg-amber-100 text-amber-800' },
  Selected: { color: '#059669', badge: 'bg-emerald-100 text-emerald-800' },
  Rejected: { color: '#dc2626', badge: 'bg-red-100 text-red-800' },
};
