import mongoose from 'mongoose';

export const JOB_TYPES = ['Full-time', 'Internship', 'Remote'];
export const STATUSES = ['Applied', 'Interview Scheduled', 'Selected', 'Rejected'];

const text = (label, max, required = false) => ({
  type: String,
  trim: true,
  maxlength: [max, `${label} cannot exceed ${max} characters`],
  ...(required ? { required: [true, `${label} is required`] } : { default: '' }),
});

const choice = (label, values) => ({
  type: String,
  required: [true, `${label} is required`],
  enum: { values, message: `${label} must be one of: ${values.join(', ')}` },
});

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: text('Company name', 100, true),
    role: text('Job role', 100, true),
    location: text('Job location', 100, true),
    applicationDate: { type: Date, required: [true, 'Application date is required'] },
    jobType: choice('Job type', JOB_TYPES),
    status: { ...choice('Status', STATUSES), default: 'Applied' },
    interviewDate: { type: Date, default: null },
    description: text('Job description', 5000),
    notes: text('Notes', 2000),
  },
  { timestamps: true },
);

// Every query is scoped to one user, so the user field leads each index.
applicationSchema.index({ user: 1, applicationDate: -1 });
applicationSchema.index({ user: 1, status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
