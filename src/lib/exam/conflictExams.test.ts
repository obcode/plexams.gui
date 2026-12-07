import { describe, it, expect } from 'vitest';
import { parse } from 'graphql';
import { conflictExamsQuery, conflictExamsByAncode } from './conflictExams';

describe('conflictExamsQuery', () => {
	it('asks for each exam once, under its own alias', () => {
		const query = conflictExamsQuery([310, 90015, 310]);
		expect(query).toContain('e310: zpaExam(ancode: 310)');
		expect(query).toContain('e90015: zpaExam(ancode: 90015)');
		expect(query?.match(/e310:/g)).toHaveLength(1);
	});

	it('is a valid GraphQL document', () => {
		const doc = parse(conflictExamsQuery([310, 359]) ?? '');
		expect(doc.definitions).toHaveLength(1);
	});

	it('has nothing to ask without conflicts', () => {
		expect(conflictExamsQuery([])).toBeNull();
	});

	it('keeps anything but whole numbers out of the query text', () => {
		expect(conflictExamsQuery(['1) { x } #', 1.5, -3, null])).toBeNull();
	});
});

describe('conflictExamsByAncode', () => {
	it('indexes the answer by ancode and skips unknown exams', () => {
		const exam = { ancode: 310, module: 'Mathematik', mainExamer: 'Muster, Max' };
		expect(conflictExamsByAncode({ e310: exam, e999: null })).toEqual({ 310: exam });
	});

	it('copes with no answer', () => {
		expect(conflictExamsByAncode(null)).toEqual({});
	});
});
