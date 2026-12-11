import { describe, expect, it } from 'vitest';
import { formatDateInput, fromDateInput, toDateInput } from './feedbackDate.js';

describe('feedbackDate', () => {
	it('round-trips a day through the backend time', () => {
		expect(toDateInput(fromDateInput('2026-12-18'))).toBe('2026-12-18');
		expect(toDateInput(fromDateInput('2027-03-28'))).toBe('2027-03-28');
	});

	it('sends noon local time', () => {
		const d = new Date(/** @type {string} */ (fromDateInput('2026-12-18')));
		expect(d.getHours()).toBe(12);
		expect(d.getDate()).toBe(18);
	});

	it('treats empty or broken input as "no choice"', () => {
		expect(fromDateInput('')).toBeNull();
		expect(fromDateInput(undefined)).toBeNull();
		expect(fromDateInput('18.12.2026')).toBeNull();
		expect(toDateInput(null)).toBe('');
		expect(toDateInput('kaputt')).toBe('');
	});

	it('formats for display', () => {
		expect(formatDateInput('2026-12-18')).toBe('18.12.2026');
		expect(formatDateInput('')).toBe('');
	});
});
