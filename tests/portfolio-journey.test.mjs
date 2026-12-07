import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getUpcomingEvents } from '../src/lib/portfolio-journey.ts';

test('includes today, filters past events and orders the remaining dates', () => {
  const events = [
    { id: 'later', date: '2027-01-10' },
    { id: 'past', date: '2026-12-05' },
    { id: 'soon', date: '2026-12-09' },
    { id: 'today', date: '2026-12-06' },
  ];
  assert.deepEqual(getUpcomingEvents(events, '2026-12-06').map(({ id }) => id), ['today', 'soon', 'later']);
  assert.equal(events[0].id, 'later');
});
