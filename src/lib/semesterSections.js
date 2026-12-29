/**
 * Chronological key of a semester (SS before WS of the same year), null if unknown.
 *
 * Accepts both spellings in use: the ZPA delivers "2026 WS", our semester id is "2026-WS".
 * @param {string | null | undefined} s
 * @returns {number | null}
 */
export function semesterKey(s) {
	const m = /^(\d{4})[\s-]*(SS|WS)$/i.exec((s ?? '').trim());
	if (!m) return null;
	return Number(m[1]) * 2 + (m[2].toUpperCase() === 'SS' ? 0 : 1);
}

/** @param {number} key */
const semesterLabel = (key) => `${Math.floor(key / 2)} ${key % 2 === 0 ? 'SS' : 'WS'}`;

/**
 * Splits teachers into sections by their last semester, newest first, unknown ones last.
 * A last semester NEWER than the current one is folded into the current section and
 * marked on the entry (`_newer`): the ZPA already lists people for upcoming semesters.
 *
 * @param {any[]} items
 * @param {string | null} current
 * @returns {{ key: string, label: string, sortKey: number, items: any[] }[]}
 */
export function sectionsByLastSemester(items, current) {
	const cur = semesterKey(current);
	/** @type {Map<string, { key: string, label: string, sortKey: number, items: any[] }>} */
	const sections = new Map();
	for (const t of items) {
		const k = semesterKey(t.lastSemester);
		const newer = k !== null && cur !== null && k > cur;
		const sortKey = k === null ? Number.NEGATIVE_INFINITY : newer ? cur : k;
		const label =
			k === null ? (t.lastSemester ?? '').trim() || 'unbekannt' : semesterLabel(sortKey);
		let section = sections.get(label);
		if (!section) {
			section = { key: label, label, sortKey, items: [] };
			sections.set(label, section);
		}
		section.items.push(newer ? { ...t, _newer: t.lastSemester } : t);
	}
	return [...sections.values()].sort((a, b) =>
		a.sortKey !== b.sortKey ? b.sortKey - a.sortKey : a.label.localeCompare(b.label)
	);
}
