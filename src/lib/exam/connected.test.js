import { describe, expect, it } from 'vitest';
import { toPrimussByProgram } from './connected.js';

describe('toPrimussByProgram', () => {
	it('groups by program and sorts by ancode', () => {
		const got = toPrimussByProgram([
			{
				program: 'GS',
				exams: [
					{ ancode: 131, module: 'Analysis', mainExamer: 'X' },
					{ ancode: 1, module: 'Algebra', mainExamer: 'Y' }
				]
			},
			{ program: 'IF' }
		]);
		expect(got).toEqual({
			GS: [
				{ ancode: 1, module: 'Algebra', mainExamer: 'Y' },
				{ ancode: 131, module: 'Analysis', mainExamer: 'X' }
			],
			IF: []
		});
	});

	it('tolerates a missing answer', () => {
		expect(toPrimussByProgram(null)).toEqual({});
	});
});
