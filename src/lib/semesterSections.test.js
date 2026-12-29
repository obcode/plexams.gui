import { describe, expect, it } from 'vitest';
import { sectionsByLastSemester, semesterKey } from './semesterSections.js';

describe('semesterKey', () => {
	it('treats the ZPA label and our semester id alike', () => {
		expect(semesterKey('2026-WS')).toBe(semesterKey('2026 WS'));
		expect(semesterKey('2026 SS')).toBeLessThan(Number(semesterKey('2026-WS')));
		expect(semesterKey('2026-WS')).toBeLessThan(Number(semesterKey('2027 SS')));
		expect(semesterKey('unknown')).toBeNull();
		expect(semesterKey(null)).toBeNull();
	});
});

describe('sectionsByLastSemester', () => {
	const items = [
		{ id: 1, lastSemester: 'unknown' },
		{ id: 2, lastSemester: '2026 SS' },
		{ id: 3, lastSemester: '2027 SS' },
		{ id: 4, lastSemester: '2026 WS' }
	];

	it('folds newer semesters into the current one and marks them', () => {
		const sections = sectionsByLastSemester(items, '2026-WS');
		expect(sections.map((s) => [s.label, s.items.map((i) => i.id)])).toEqual([
			['2026 WS', [3, 4]],
			['2026 SS', [2]],
			['unknown', [1]]
		]);
		expect(sections[0].items.map((i) => i._newer)).toEqual(['2027 SS', undefined]);
	});

	it('leaves the semesters alone when the current one is unknown', () => {
		expect(sectionsByLastSemester(items, null).map((s) => s.label)).toEqual([
			'2027 SS',
			'2026 WS',
			'2026 SS',
			'unknown'
		]);
	});
});
