import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env', () => ({ browser: false }));

const { csvLine, delimiterName } = await import('./csvFormats.js');

describe('csvLine', () => {
	it('joins plain cells', () => {
		expect(csvLine(['123', 'true'], ',')).toBe('123,true');
	});
	it('quotes cells containing the delimiter or quotes', () => {
		expect(csvLine(['90001', 'Mustermann, Max', 'a "b"'], ',')).toBe(
			'90001,"Mustermann, Max","a ""b"""'
		);
	});
	it('does not quote a comma when the delimiter is a semicolon', () => {
		expect(csvLine(['202', 'Mustermann, Max', ''], ';')).toBe('202;Mustermann, Max;');
	});
});

describe('delimiterName', () => {
	it('names the usual delimiters', () => {
		expect(delimiterName(',')).toBe('Komma');
		expect(delimiterName(';')).toBe('Semikolon');
	});
});
