export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const validationError = (fields) => new HttpError(400, 'Please fix the highlighted fields', fields);
