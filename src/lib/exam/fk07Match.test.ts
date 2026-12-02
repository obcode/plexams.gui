import { describe, it, expect } from 'vitest';
import { fk07Matcher } from './fk07Match';

const match = fk07Matcher([
	{ shortname: 'Huber, Jana', fk: 'FK07' },
	{ shortname: 'Huber, Jonas', fk: 'FK03' },
	{ shortname: 'Göller, Anna', fk: 'FK07' },
	{ shortname: 'Brockhaus, Bert', fk: 'FK07' },
	{ shortname: 'Meier, Max', fk: 'FK07' },
	{ shortname: 'Meier, Paula', fk: 'FK04' },
	{ shortname: 'Kurz, Karl', fk: 'FK04' }
]);

describe('fk07Matcher', () => {
	it('erkennt eindeutige FK07-Prüfende über Nachname + Initiale', () => {
		expect(match('Meier M.')).toBe('yes');
		expect(match('Goeller A.')).toBe('yes');
	});
	it('meldet Namensvettern mit gleicher Initiale in anderer Fakultät als unsicher', () => {
		expect(match('Huber J.')).toBe('maybe');
	});
	it('meldet FK07-Nachnamen mit anderer Initiale als unsicher', () => {
		expect(match('Meier P.')).toBe('maybe');
		expect(match('Brockhaus X.')).toBe('maybe');
	});
	it('Nachname ohne Initiale: eindeutig nur ohne Namensvetter', () => {
		expect(match('Brockhaus')).toBe('yes');
		expect(match('Meier')).toBe('maybe');
	});
	it('erkennt Nicht-FK07 und Unbekannte', () => {
		expect(match('Kurz K.')).toBeNull();
		expect(match('Unbekannt U.')).toBeNull();
		expect(match('')).toBeNull();
	});
	it('nimmt bei mehreren Prüfenden den sichersten Treffer', () => {
		expect(match('Kurz K./Meier M.')).toBe('yes');
		expect(match('Kurz K./Huber J.')).toBe('maybe');
	});
});
