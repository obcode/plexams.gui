import { describe, expect, it } from 'vitest';
import { filterExamMeans, statusBadge, type ExamMeansItem } from '#lib/exam/examMeans.ts';

const item = (ancode: number, over: Partial<ExamMeansItem> = {}): ExamMeansItem => ({
	ancode,
	planned: true,
	detected: 'NONE',
	hits: [],
	marked: 'NONE',
	preplanKind: null,
	preplanDiffers: false,
	status: 'OK',
	message: '',
	deviation: false,
	open: false,
	acceptance: null,
	inquirySentAt: null,
	zpaExam: { module: 'Datenbanken', mainExamer: 'Mustermann', examMeans: [], extraExamMeans: '' },
	...over
});

const items = [
	item(1, { status: 'MISSING', deviation: true, open: true }),
	item(2, { status: 'NOT_IN_MEANS', deviation: true, planned: false }),
	item(3, {
		zpaExam: { module: 'Rechnernetze', mainExamer: 'Beispiel', examMeans: [], extraExamMeans: '' }
	})
];

describe('filterExamMeans', () => {
	it('shows only open deviations by default', () => {
		expect(filterExamMeans(items, 'open').map((i) => i.ancode)).toEqual([1]);
	});
	it('shows every deviation, also of exams we do not plan', () => {
		expect(filterExamMeans(items, 'deviations').map((i) => i.ancode)).toEqual([1, 2]);
	});
	it('searches ancode, module and examer', () => {
		expect(filterExamMeans(items, 'all', 'netze').map((i) => i.ancode)).toEqual([3]);
		expect(filterExamMeans(items, 'all', 'beisp').map((i) => i.ancode)).toEqual([3]);
		expect(filterExamMeans(items, 'all', '2').map((i) => i.ancode)).toEqual([2]);
	});
});

describe('statusBadge', () => {
	it('marks open deviations, a computer exam only as a warning', () => {
		expect(statusBadge(items[0])).toBe('badge-error');
		expect(statusBadge(item(4, { status: 'COMPUTER', deviation: true, open: true }))).toBe(
			'badge-warning'
		);
		expect(statusBadge(items[1])).toBe('badge-ghost');
		expect(statusBadge(items[2])).toBe('badge-success');
	});
});
