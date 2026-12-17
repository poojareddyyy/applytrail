import { describe, expect, test } from 'vitest';
import { daysUntil, deadlineLabel, deadlineTone, todayString, toInputDate } from './dates';

const now = new Date(2026, 11, 17, 15, 30); // 17 Dec 2026, local time

describe('dates', () => {
  test('todayString uses the local calendar date', () => {
    expect(todayString(now)).toBe('2026-12-17');
  });
  test('daysUntil handles today, future, past and none', () => {
    expect(daysUntil('2026-12-17T00:00:00.000Z', now)).toBe(0);
    expect(daysUntil('2026-12-20T00:00:00.000Z', now)).toBe(3);
    expect(daysUntil('2026-12-15T00:00:00.000Z', now)).toBe(-2);
    expect(daysUntil(null, now)).toBeNull();
  });
  test('labels and tones', () => {
    expect(deadlineLabel(-1)).toBe('Overdue by 1 day');
    expect(deadlineLabel(0)).toBe('Due today');
    expect(deadlineLabel(1)).toBe('Due tomorrow');
    expect(deadlineLabel(5)).toBe('Due in 5 days');
    expect(deadlineTone(-1)).toBe('overdue');
    expect(deadlineTone(3)).toBe('soon');
    expect(deadlineTone(4)).toBe('later');
    expect(deadlineTone(null)).toBeNull();
  });
  test('toInputDate trims an ISO string', () => {
    expect(toInputDate('2026-12-30T00:00:00.000Z')).toBe('2026-12-30');
    expect(toInputDate(null)).toBe('');
  });
});
