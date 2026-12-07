import { describe, it, expect } from 'vitest';
import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// In production Caddy sends every path starting with one of these prefixes to the backend
// (plexams.dev/deploy/Caddyfile: reverse_proxy /query* /upload* /download*). A GUI page
// under such a path works in local development but is a 404 behind Caddy -- this happened
// with the former /download page. The prefixes match without a slash, so /downloads is
// caught as well.
const BACKEND_PREFIXES = ['/query', '/upload', '/download'];

const routesDir = new URL('.', import.meta.url).pathname;

/** @param {string} dir @returns {string[]} */
function pageDirs(dir) {
	const out = [];
	for (const name of readdirSync(dir)) {
		const full = join(dir, name);
		if (statSync(full).isDirectory()) out.push(...pageDirs(full));
		else if (/^\+(page|server)\.(svelte|ts|js)$/.test(name)) out.push(dir);
	}
	return out;
}

/** URL path of a route directory: route groups like (planner) do not appear in the URL. */
function urlPath(/** @type {string} */ dir) {
	const segs = relative(routesDir, dir)
		.split(sep)
		.filter((s) => s && !/^\(.*\)$/.test(s));
	return '/' + segs.join('/');
}

describe('GUI routes', () => {
	it('never lie under a path Caddy proxies to the backend', () => {
		const paths = [...new Set(pageDirs(routesDir).map(urlPath))];
		expect(paths.length).toBeGreaterThan(10);
		const clashing = paths.filter((p) => BACKEND_PREFIXES.some((b) => p.startsWith(b)));
		expect(clashing).toEqual([]);
	});
});
