const { computeStats, daysUntil } = require('../../src/services/statsService');

const today = new Date('2026-12-17T00:00:00.000Z');
const app = (status, deadline, extra = {}) => ({
  _id: `${status}-${deadline}`, company: 'Acme', role: 'Intern', status, deadline: deadline ? new Date(deadline) : null, ...extra,
});

describe('daysUntil', () => {
  test('counts whole days and handles overdue / none', () => {
    expect(daysUntil('2026-12-17', today)).toBe(0);
    expect(daysUntil('2026-12-20', today)).toBe(3);
    expect(daysUntil('2026-12-15', today)).toBe(-2);
    expect(daysUntil(null, today)).toBeNull();
  });
});

describe('computeStats', () => {
  test('returns zeros for an empty list', () => {
    const s = computeStats([], today);
    expect(s.total).toBe(0);
    expect(s.progressRate).toBe(0);
    expect(s.byStatus.applied).toBe(0);
    expect(s.upcomingDeadlines).toEqual([]);
  });

  test('counts by status and computes rates from submitted applications only', () => {
    const apps = [app('wishlist'), app('applied'), app('applied'), app('assessment'), app('interview'), app('offer'), app('rejected')];
    const s = computeStats(apps, today);
    expect(s.total).toBe(7);
    expect(s.submitted).toBe(6); // wishlist is not submitted
    expect(s.byStatus).toMatchObject({ wishlist: 1, applied: 2, assessment: 1, interview: 1, offer: 1, rejected: 1 });
    expect(s.progressRate).toBe(50); // assessment + interview + offer = 3 of 6
    expect(s.offerRate).toBe(17);
  });

  test('lists open deadlines within 7 days, soonest first, and counts overdue ones', () => {
    const apps = [
      app('wishlist', '2026-12-24'),   // 7 days: included
      app('applied', '2026-12-18'),    // tomorrow
      app('wishlist', '2026-12-25'),   // 8 days: outside window
      app('wishlist', '2026-12-10'),   // overdue
      app('offer', '2026-12-18'),      // closed: ignored
      app('rejected', '2026-12-10'),   // closed: ignored
    ];
    const s = computeStats(apps, today);
    expect(s.upcomingDeadlines.map((d) => d.daysLeft)).toEqual([1, 7]);
    expect(s.overdueCount).toBe(1);
  });
});
