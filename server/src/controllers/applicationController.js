import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';
import { HttpError, validationError } from '../utils/HttpError.js';
import { escapeRegex, parseDate, pickStrings, positiveInt } from '../utils/input.js';

const FIELDS = [
  'company', 'role', 'location', 'applicationDate', 'jobType',
  'status', 'interviewDate', 'description', 'notes',
];
const ONE_DAY = 24 * 60 * 60 * 1000;

function readBody(body) {
  const data = pickStrings(body, FIELDS);

  if (data.applicationDate) {
    data.applicationDate = parseDate(data.applicationDate, 'applicationDate', 'Application date');
    // One day of slack because the user's time zone may be ahead of the server's.
    if (data.applicationDate.getTime() > Date.now() + ONE_DAY) {
      throw validationError({ applicationDate: 'Application date cannot be in the future' });
    }
  }
  if (data.interviewDate !== undefined) {
    data.interviewDate = data.interviewDate
      ? parseDate(data.interviewDate, 'interviewDate', 'Interview date')
      : null;
  }
  return data;
}

/** Looks up by id AND owner, so another user's record is indistinguishable from a missing one. */
async function findOwned(req) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid application id');
  const application = await Application.findOne({ _id: id, user: req.user._id });
  if (!application) throw new HttpError(404, 'Application not found');
  return application;
}

function checkDates({ applicationDate, interviewDate }) {
  if (interviewDate && applicationDate && interviewDate < applicationDate) {
    throw validationError({ interviewDate: 'Interview date cannot be before the application date' });
  }
}

export async function listApplications(req, res) {
  const { search, status, sort } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status filter');
    filter.status = status;
  }
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  const page = positiveInt(req.query.page, 1, 10_000);
  const limit = positiveInt(req.query.limit, 10, 50);
  const direction = sort === 'oldest' ? 1 : -1;

  const [items, total] = await Promise.all([
    Application.find(filter)
      .select('-description -notes')
      .sort({ applicationDate: direction, _id: direction })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function getStats(req, res) {
  const user = req.user._id;
  const [rows, recent] = await Promise.all([
    Application.aggregate([{ $match: { user } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.find({ user })
      .select('company role status applicationDate')
      .sort({ applicationDate: -1, _id: -1 })
      .limit(5),
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const { _id, count } of rows) byStatus[_id] = count;
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  res.json({ total, byStatus, recent });
}

export async function getApplication(req, res) {
  res.json(await findOwned(req));
}

export async function createApplication(req, res) {
  const data = readBody(req.body);
  checkDates(data);
  const application = await Application.create({ ...data, user: req.user._id });
  res.status(201).json(application);
}

export async function updateApplication(req, res) {
  const application = await findOwned(req);
  const data = readBody(req.body);
  if (Object.keys(data).length === 0) throw new HttpError(400, 'No fields to update');

  application.set(data);
  checkDates(application);
  await application.save();
  res.json(application);
}

export async function deleteApplication(req, res) {
  const application = await findOwned(req);
  await application.deleteOne();
  res.status(204).end();
}
