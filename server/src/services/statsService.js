const { STATUSES, CLOSED_STATUSES } = require('../constants');

const DAY_MS = 24 * 60 * 60 * 1000;

/** Midnight (UTC) of the day containing `date`. Deadlines are stored as UTC midnight. */
const startOfDayUTC = (date = new Date()) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

/** Whole days from `today` to `deadline` (negative = overdue). Null when there is no deadline. */
function daysUntil(deadline, today) {
  if (!deadline) return null;
  return Math.round((startOfDayUTC(new Date(deadline)) - startOfDayUTC(today)) / DAY_MS);
}

/**
 * Pure function: turns a user's applications into the numbers the dashboard shows.
 * `today` is passed in (not read from the clock) so it is easy to test.
 */
function computeStats(applications, today = startOfDayUTC(), windowDays = 7) {
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  applications.forEach((a) => { byStatus[a.status] += 1; });

  const total = applications.length;
  const submitted = total - byStatus.wishlist;
  const progressed = byStatus.assessment + byStatus.interview + byStatus.offer;
  const percent = (n) => (submitted ? Math.round((n / submitted) * 100) : 0);

  const open = applications
    .filter((a) => a.deadline && !CLOSED_STATUSES.includes(a.status))
    .map((a) => ({
      id: String(a._id), company: a.company, role: a.role, status: a.status,
      deadline: a.deadline, daysLeft: daysUntil(a.deadline, today),
    }));

  return {
    total,
    byStatus,
    submitted,
    progressRate: percent(progressed),
    offerRate: percent(byStatus.offer),
    upcomingDeadlines: open
      .filter((d) => d.daysLeft >= 0 && d.daysLeft <= windowDays)
      .sort((a, b) => a.daysLeft - b.daysLeft),
    overdueCount: open.filter((d) => d.daysLeft < 0).length,
  };
}

module.exports = { computeStats, daysUntil, startOfDayUTC };
