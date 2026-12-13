import { describe, expect, it } from 'vitest';
import {
	countByKind,
	dayShift,
	dayShiftLabel,
	filterChanges,
	formatWhen,
	scopeLabel
} from './planChanges.js';

/** @param {Partial<import('./planChanges.js').PlanChange>} c */
const change = (c) => ({
	kind: /** @type {const} */ ('MOVED'),
	ancode: 1,
	module: '',
	mainExamer: '',
	programs: [],
	before: null,
	after: null,
	roomsBefore: [],
	roomsAfter: [],
	...c
});

describe('planChanges', () => {
	it('formats a time in Berlin', () => {
		expect(formatWhen('2027-01-18T15:00:00+01:00')).toBe('Mo. 18.01. 15:00');
		expect(formatWhen(null)).toBe('–');
	});

	it('counts calendar days, not 24-hour periods', () => {
		expect(dayShift('2027-02-04T15:00:00+01:00', '2027-01-18T15:00:00+01:00')).toBe(-17);
		expect(dayShift('2027-01-18T10:00:00+01:00', '2027-01-18T15:00:00+01:00')).toBe(0);
		expect(dayShift('2027-01-18T23:30:00+01:00', '2027-01-19T08:00:00+01:00')).toBe(1);
		expect(dayShift(null, '2027-01-18T15:00:00+01:00')).toBe(0);
		expect(dayShiftLabel(-17)).toBe('17 Tage früher');
		expect(dayShiftLabel(1)).toBe('1 Tag später');
		expect(dayShiftLabel(0)).toBe('gleicher Tag');
	});

	it('filters by kind and search text', () => {
		const changes = [
			change({ ancode: 134, module: 'Lineare Algebra', programs: ['IF', 'DC'] }),
			change({ ancode: 252, kind: 'ADDED', mainExamer: 'Muster, Max' }),
			change({ ancode: 117, kind: 'REMOVED', programs: ['WI'] })
		];
		expect(filterChanges(changes, new Set(), '').length).toBe(3);
		expect(filterChanges(changes, new Set(['ADDED']), '').map((c) => c.ancode)).toEqual([252]);
		expect(filterChanges(changes, new Set(), 'algebra').map((c) => c.ancode)).toEqual([134]);
		expect(filterChanges(changes, new Set(), 'wi').map((c) => c.ancode)).toEqual([117]);
		expect(filterChanges(changes, new Set(), '25').map((c) => c.ancode)).toEqual([252]);
		expect(countByKind(changes)).toEqual({ MOVED: 1, ADDED: 1, REMOVED: 1, ROOMS: 0 });
	});

	it('labels scopes', () => {
		expect(scopeLabel('exams')).toBe('Prüfungen');
		expect(scopeLabel('zpa')).toBe('aus dem ZPA übernommen');
		expect(scopeLabel('other')).toBe('other');
	});
});
