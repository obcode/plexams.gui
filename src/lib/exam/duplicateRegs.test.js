import { describe, expect, it } from 'vitest';
import { duplicateRegs } from './duplicateRegs.js';

describe('duplicateRegs', () => {
	it('finds students listed in two Sammellisten', () => {
		const got = duplicateRegs([
			{
				exam: { program: 'DC' },
				studentRegs: [
					{ mtknr: '1', name: 'B' },
					{ mtknr: '2', name: 'A' }
				]
			},
			{ exam: { program: 'IF' }, studentRegs: [{ mtknr: '1', name: 'B' }] }
		]);
		expect(got).toEqual([{ mtknr: '1', name: 'B', programs: ['DC', 'IF'] }]);
	});
});
