const DAY_MS = 24 * 60 * 60 * 1000;

/** Today's calendar date in the user's timezone, as YYYY-MM-DD. */
export function todayString(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Whole days from today to an ISO deadline (negative = overdue). Null if no deadline. */
export function daysUntil(deadlineIso, now = new Date()) {
  if (!deadlineIso) return null;
  const deadline = Date.parse(`${deadlineIso.slice(0, 10)}T00:00:00Z`);
  const today = Date.parse(`${todayString(now)}T00:00:00Z`);
  return Math.round((deadline - today) / DAY_MS);
}

export function deadlineLabel(days) {
  if (days === null) return '';
  if (days < 0) return `Overdue by ${-days} ${-days === 1 ? 'day' : 'days'}`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

/** overdue | soon | later, used to colour the deadline pill. */
export const deadlineTone = (days) => (days === null ? null : days < 0 ? 'overdue' : days <= 3 ? 'soon' : 'later');

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '';

/** ISO string -> value for <input type="date"> */
export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : '');
