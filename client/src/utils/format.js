// Dates are stored as midnight UTC, so they are displayed in UTC to avoid shifting a day.
export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });

export const toInputDate = (value) => (value ? value.slice(0, 10) : '');

/** Today's date in the user's own time zone, as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA');
