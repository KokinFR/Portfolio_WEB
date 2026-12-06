import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateInSaoPaulo, isCalendarDate, selectSeason } from '../src/lib/seasons.ts';

const christmas = {
  id: 'a', name: 'Natal', name_en: 'Christmas', theme: 'christmas', starts_on: '2026-12-18',
  ends_on: '2026-12-27', priority: 10, audience: 'all', language: 'all',
  approved: true, enabled: true, message: '', message_en: '', effects: true, narration: false,
};

test('uses the São Paulo date even when UTC has moved into the next day', () => {
  assert.equal(dateInSaoPaulo(new Date('2026-12-18T02:59:59Z')), '2026-12-17');
  assert.equal(dateInSaoPaulo(new Date('2026-12-18T03:00:00Z')), '2026-12-18');
});

test('applies the theme on both configured dates and expires at local midnight', () => {
  const select = (instant) => selectSeason([christmas], dateInSaoPaulo(new Date(instant)), 'pt')?.id;
  assert.equal(select('2026-12-18T02:59:59Z'), undefined);
  assert.equal(select('2026-12-18T03:00:00Z'), 'a');
  assert.equal(select('2026-12-28T02:59:59Z'), 'a');
  assert.equal(select('2026-12-28T03:00:00Z'), undefined);
});

test('resolves overlaps by priority and filters drafts and locale; preview may opt into a draft', () => {
  const next = { ...christmas, id: 'b', name: 'Conferência', priority: 20, language: 'pt' };
  const draft = { ...next, id: 'c', priority: 30, approved: false };
  const disabled = { ...next, id: 'd', priority: 40, enabled: false };
  const events = [draft, disabled, christmas, next];
  assert.equal(selectSeason(events, '2026-12-24', 'pt')?.id, 'b');
  assert.equal(selectSeason(events, '2026-12-24', 'en')?.id, 'a');
  assert.equal(selectSeason(events, '2026-12-24', 'pt', 'c')?.id, 'c');
  assert.equal(selectSeason(events, '2026-12-28', 'pt', 'c'), null);
});

test('hands off to the next eligible event and rejects invalid dates in the editor', () => {
  const newYear = { ...christmas, id: 'new-year', starts_on: '2026-12-27', ends_on: '2027-01-02', priority: 5 };
  assert.equal(selectSeason([newYear, christmas], '2026-12-27', 'pt')?.id, 'a');
  assert.equal(selectSeason([newYear, christmas], '2026-12-28', 'pt')?.id, 'new-year');
  assert.equal(selectSeason([newYear, christmas], '2027-01-03', 'pt'), null);
  assert.equal(isCalendarDate('2026-02-29'), false);
  assert.equal(isCalendarDate('2028-02-29'), true);
});
