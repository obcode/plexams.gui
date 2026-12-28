import { describe, expect, it } from 'vitest';
import { collapseWindows, expandWindows, windowRanges } from './timeWindows.js';

const week1 = ['2027-01-21', '2027-01-22'];
const week2 = ['2027-01-25', '2027-01-26', '2027-01-27', '2027-01-28', '2027-01-29'];
const week3 = ['2027-02-01', '2027-02-02', '2027-02-03'];
const days = [...week1, ...week2, ...week3];
const ranges = windowRanges(days);
const w = (date: string, from = '', until = '') => ({ date, from, until });

describe('windowRanges', () => {
	it('offers the whole period and each calendar week', () => {
		expect(ranges.map((r) => [r.key, r.label])).toEqual([
			['all', 'gesamter Prüfungszeitraum (21.01.–03.02.)'],
			['week:2027-01-18', '1. Woche (21.01.–22.01.)'],
			['week:2027-01-25', '2. Woche (25.01.–29.01.)'],
			['week:2027-02-01', '3. Woche (01.02.–03.02.)']
		]);
		expect(ranges.slice(1).map((r) => r.days)).toEqual([week1, week2, week3]);
	});

	it('leaves out ranges that repeat another option', () => {
		expect(windowRanges([])).toEqual([]);
		expect(windowRanges(['2027-01-25'])).toEqual([]);
		expect(windowRanges(week2).map((r) => r.key)).toEqual(['all']);
		expect(windowRanges(['2027-01-22', ...week2]).map((r) => r.key)).toEqual([
			'all',
			'week:2027-01-25'
		]);
	});
});

describe('expandWindows', () => {
	it('expands a range to one window per day', () => {
		expect(expandWindows([w('week:2027-01-18', '10:00')], ranges)).toEqual(
			week1.map((d) => w(d, '10:00'))
		);
		expect(expandWindows([w('all', '', '14:00')], ranges)).toHaveLength(days.length);
	});

	it('lets the narrower entry win regardless of the order', () => {
		const entries = [w('2027-01-21', '08:00'), w('week:2027-01-18', '09:00'), w('all', '10:00')];
		for (const list of [entries, [...entries].reverse()]) {
			const byDay = new Map(expandWindows(list, ranges).map((x) => [x.date, x.from]));
			expect(byDay.get('2027-01-21')).toBe('08:00');
			expect(byDay.get('2027-01-22')).toBe('09:00');
			expect(byDay.get('2027-01-25')).toBe('10:00');
		}
	});
});

describe('collapseWindows', () => {
	it('folds equal windows back into the widest range', () => {
		for (const key of ['all', 'week:2027-01-25', '2027-01-26']) {
			const entry = [w(key, '10:00', '16:00')];
			expect(collapseWindows(expandWindows(entry, ranges), ranges)).toEqual(entry);
		}
	});

	it('keeps the days of a range with differing times and unknown days', () => {
		const list = [w('2026-12-01', '08:00'), w('2027-01-21', '08:00'), w('2027-01-22', '09:00')];
		expect(collapseWindows(list, ranges)).toEqual(list);
	});
});
