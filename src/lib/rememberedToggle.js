// A checkbox setting this browser remembers, e.g. "bestehenden Plan nur verbessern": once
// switched on it stays on after the window is closed, until it is switched off again.
// Per browser only (localStorage) -- a convenience, not shared state. Storage may be
// unavailable (private window, blocked site data); the setting then simply starts off.

/** @param {string} key */
export function readToggle(key) {
	try {
		return globalThis.localStorage?.getItem(key) === '1';
	} catch {
		return false;
	}
}

/** @param {string} key @param {boolean} on */
export function writeToggle(key, on) {
	try {
		globalThis.localStorage?.setItem(key, on ? '1' : '0');
	} catch {
		// not remembered; the page still works
	}
}
