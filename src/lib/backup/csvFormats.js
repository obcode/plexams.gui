import { browser } from '$app/env';

// Expected layout of the CSV uploads, from the backend's csvFormats query. The list is
// the same for the whole session, so it is fetched once and shared by every
// CsvFormatHint on the page. A failure only hides the hint; it is not worth an error.

/**
 * @typedef {{ name: string, title: string, columns: string[], example: string[],
 *   delimiter: string, note: string | null }} CsvFormat
 */

/** @type {Promise<CsvFormat[]> | null} */
let pending = null;

/**
 * The format of one upload, or null when it is unknown or could not be loaded.
 * @param {string} name dataset key, or 'joint-exam-list' for a faculty's exam list
 * @returns {Promise<CsvFormat | null>}
 */
export async function loadCsvFormat(name) {
	if (!browser) return null;
	if (!pending) {
		pending = fetch('/api/backup/csv-formats')
			.then((res) => (res.ok ? res.json() : null))
			.then((/** @type {{ csvFormats?: CsvFormat[] } | null} */ d) => d?.csvFormats ?? [])
			.catch(() => []);
		// try again on the next hint after a failure
		pending.then((list) => {
			if (!list.length) pending = null;
		});
	}
	const list = await pending;
	return list.find((f) => f.name === name) ?? null;
}

/**
 * One CSV line from cells, quoted where needed (delimiter, quote or line break inside).
 * @param {string[]} cells
 * @param {string} delimiter
 * @returns {string}
 */
export function csvLine(cells, delimiter) {
	return cells
		.map((c) =>
			c.includes(delimiter) || c.includes('"') || /[\r\n]/.test(c)
				? `"${c.replaceAll('"', '""')}"`
				: c
		)
		.join(delimiter);
}

/**
 * The delimiter as a German word for the hint.
 * @param {string} delimiter
 * @returns {string}
 */
export function delimiterName(delimiter) {
	if (delimiter === ',') return 'Komma';
	if (delimiter === ';') return 'Semikolon';
	if (delimiter === '\t') return 'Tabulator';
	return `„${delimiter}“`;
}
