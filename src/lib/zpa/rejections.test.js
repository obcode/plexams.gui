import { describe, expect, it } from 'vitest';
import { groupRejections } from './rejections.js';

/** @param {Partial<import('./rejections.js').Rejection>} r */
const rej = (r) => ({
	ancode: 1,
	module: 'M',
	mainExamer: 'P',
	examInZPA: true,
	examToPlan: true,
	examExternal: false,
	primussPrograms: [],
	name: 'A',
	program: 'IF',
	zpaProgram: null,
	kind: 'PROGRAM_MISMATCH',
	reason: '',
	...r
});

describe('groupRejections', () => {
	const all = [
		rej({ ancode: 200, name: 'Zeta' }),
		rej({ ancode: 161, name: 'Beta', kind: 'EXAM_UNKNOWN', examInZPA: false, examToPlan: false }),
		rej({ ancode: 200, name: 'Alpha' })
	];

	it('groups by ancode and sorts groups and names', () => {
		const g = groupRejections(all, {});
		expect(g.map((x) => x.ancode)).toEqual([161, 200]);
		expect(g[1].rows.map((r) => r.name)).toEqual(['Alpha', 'Zeta']);
	});

	it('filters by kind, planned exams and search', () => {
		expect(groupRejections(all, { kind: 'EXAM_UNKNOWN' }).map((x) => x.ancode)).toEqual([161]);
		expect(groupRejections(all, { onlyToPlan: true }).map((x) => x.ancode)).toEqual([200]);
		expect(groupRejections(all, { search: 'zet' })[0].rows).toHaveLength(1);
	});

	it('keeps unsent Primuss numbers apart from the ZPA exam with the same number', () => {
		const g = groupRejections(
			[
				rej({ ancode: 362, name: 'A' }),
				rej({ ancode: 362, name: 'B', kind: 'NOT_CONNECTED', primussPrograms: ['IF'] })
			],
			{}
		);
		expect(g.map((x) => x.label)).toEqual(['362', 'IF/362']);
	});
});
