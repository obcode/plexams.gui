import { afterEach, describe, expect, it, vi } from 'vitest';
import { readToggle, writeToggle } from './rememberedToggle.js';

describe('rememberedToggle', () => {
	afterEach(() => vi.unstubAllGlobals());

	it('remembers on and off', () => {
		/** @type {Record<string, string>} */
		const store = {};
		vi.stubGlobal('localStorage', {
			getItem: (/** @type {string} */ k) => store[k] ?? null,
			setItem: (/** @type {string} */ k, /** @type {string} */ v) => (store[k] = v)
		});
		expect(readToggle('k')).toBe(false);
		writeToggle('k', true);
		expect(readToggle('k')).toBe(true);
		writeToggle('k', false);
		expect(readToggle('k')).toBe(false);
	});

	it('starts off when storage is blocked', () => {
		vi.stubGlobal('localStorage', {
			getItem: () => {
				throw new Error('blocked');
			},
			setItem: () => {
				throw new Error('blocked');
			}
		});
		expect(readToggle('k')).toBe(false);
		expect(() => writeToggle('k', true)).not.toThrow();
	});
});
