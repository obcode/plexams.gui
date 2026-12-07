import { describe, expect, it } from 'vitest';
import { EXAM_ROOMS_PHASE_REPORT_FIELDS, keptRunLabel } from './roomsPhaseRun.js';

describe('keptRunLabel', () => {
	it('names day, time and who started the run', () => {
		const label = keptRunLabel({
			finishedAt: new Date(2026, 11, 7, 9, 12).toISOString(),
			startedBy: 'Erika Musterfrau'
		});
		expect(label).toBe('Mo., 7.12.2026, 09:12 von Erika Musterfrau');
	});

	it('leaves the name out when it is unknown', () => {
		const finishedAt = new Date(2026, 11, 7, 9, 12).toISOString();
		expect(keptRunLabel({ finishedAt, startedBy: '' })).toBe('Mo., 7.12.2026, 09:12');
		expect(keptRunLabel({ finishedAt })).toBe('Mo., 7.12.2026, 09:12');
	});
});

describe('EXAM_ROOMS_PHASE_REPORT_FIELDS', () => {
	it('does not ask for the conflicts, which the backend does not keep', () => {
		expect(EXAM_ROOMS_PHASE_REPORT_FIELDS).not.toMatch(/\bconflicts\b|\bresolvedConflicts\b/);
	});
});
