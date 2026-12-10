import { describe, it, expect } from 'vitest';
import { formatPlanTime, moveKind, onSameDay, planDay } from './planTime';

describe('formatPlanTime', () => {
	it('shows weekday, date and time in Berlin', () => {
		expect(formatPlanTime('2027-01-19T14:00:00+01:00')).toBe('Di., 19.01., 14:00');
	});
	it('is empty without a time', () => {
		expect(formatPlanTime(null)).toBe('');
		expect(formatPlanTime('kaputt')).toBe('');
	});
});

describe('onSameDay', () => {
	it('compares the day in Berlin, not in UTC', () => {
		// 00:30 in Berlin is still the previous day in UTC
		expect(planDay('2027-01-20T00:30:00+01:00')).toBe('2027-01-20');
		expect(onSameDay('2027-01-20T00:30:00+01:00', '2027-01-20T16:00:00+01:00')).toBe(true);
	});
	it('is false for different days or a missing time', () => {
		expect(onSameDay('2027-01-19T08:30:00+01:00', '2027-01-20T08:30:00+01:00')).toBe(false);
		expect(onSameDay('2027-01-19T08:30:00+01:00', null)).toBe(false);
		expect(onSameDay(null, null)).toBe(false);
	});
});

describe('moveKind', () => {
	const base = { ancode: 1, module: 'M', mainExamer: 'P' };
	it('tells new, unplaced, same day and other day apart', () => {
		expect(moveKind({ ...base, to: '2027-01-19T08:30:00+01:00' })).toBe('new');
		expect(moveKind({ ...base, from: '2027-01-19T08:30:00+01:00' })).toBe('unplaced');
		expect(
			moveKind({ ...base, from: '2027-01-19T08:30:00+01:00', to: '2027-01-19T14:00:00+01:00' })
		).toBe('sameDay');
		expect(
			moveKind({ ...base, from: '2027-01-19T08:30:00+01:00', to: '2027-01-21T08:30:00+01:00' })
		).toBe('otherDay');
	});
});
