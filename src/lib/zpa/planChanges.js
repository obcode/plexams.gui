// Pure helpers for the page „Änderungen seit ZPA-Upload" (plan/exams/changes): labels,
// the day shift of a moved exam and the filter. The comparison itself happens in the
// backend (zpaPlanChanges).

/** @typedef {'MOVED' | 'ADDED' | 'REMOVED' | 'ROOMS'} ChangeKind */
/**
 * @typedef {{ kind: ChangeKind, ancode: number, module: string, mainExamer: string,
 *   programs: string[], before: string | null, after: string | null,
 *   roomsBefore: string[], roomsAfter: string[] }} PlanChange
 */

/** @type {Record<ChangeKind, { label: string, badge: string }>} */
export const CHANGE_KINDS = {
	MOVED: { label: 'verschoben', badge: 'badge-warning' },
	ADDED: { label: 'neu im Plan', badge: 'badge-success' },
	REMOVED: { label: 'nicht mehr im Plan', badge: 'badge-error' },
	ROOMS: { label: 'andere Räume', badge: 'badge-info' }
};

/** @type {Record<string, string>} */
const SCOPE_LABELS = {
	exams: 'Prüfungen',
	'exams-rooms': 'Prüfungen mit Räumen',
	'exams-rooms-invigilators': 'Prüfungen mit Räumen und Aufsichten',
	zpa: 'aus dem ZPA übernommen'
};

/** @param {string} scope */
export function scopeLabel(scope) {
	return SCOPE_LABELS[scope] ?? scope;
}

/**
 * "Mo 18.01. 15:00" in German local time, "–" without a time.
 * @param {string | null | undefined} iso
 */
export function formatWhen(iso) {
	if (!iso) return '–';
	const d = new Date(iso);
	const day = d.toLocaleDateString('de-DE', {
		weekday: 'short',
		day: '2-digit',
		month: '2-digit',
		timeZone: 'Europe/Berlin'
	});
	const time = d.toLocaleTimeString('de-DE', {
		hour: '2-digit',
		minute: '2-digit',
		timeZone: 'Europe/Berlin'
	});
	return `${day.replace(',', '')} ${time}`;
}

/**
 * Calendar days a moved exam moved (negative = earlier), by the date in Berlin; 0 for
 * the same day or when one of the times is missing.
 * @param {string | null} before
 * @param {string | null} after
 */
export function dayShift(before, after) {
	if (!before || !after) return 0;
	/** @param {string} iso */
	const dayOf = (iso) => {
		const ymd = new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Europe/Berlin' });
		return Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10));
	};
	return Math.round((dayOf(after) - dayOf(before)) / 86_400_000);
}

/** @param {number} days */
export function dayShiftLabel(days) {
	if (days === 0) return 'gleicher Tag';
	const n = Math.abs(days);
	return `${n} ${n === 1 ? 'Tag' : 'Tage'} ${days < 0 ? 'früher' : 'später'}`;
}

/**
 * Counts per kind, for the summary.
 * @param {PlanChange[]} changes
 */
export function countByKind(changes) {
	/** @type {Record<ChangeKind, number>} */
	const counts = { MOVED: 0, ADDED: 0, REMOVED: 0, ROOMS: 0 };
	for (const c of changes) counts[c.kind]++;
	return counts;
}

/**
 * Filters by kind (empty set = all) and by a search text over ancode, module, examer
 * and programs (case-insensitive).
 * @param {PlanChange[]} changes
 * @param {Set<ChangeKind>} kinds
 * @param {string} search
 */
export function filterChanges(changes, kinds, search) {
	const q = search.trim().toLowerCase();
	return changes.filter((c) => {
		if (kinds.size > 0 && !kinds.has(c.kind)) return false;
		if (!q) return true;
		return [String(c.ancode), c.module, c.mainExamer, ...c.programs].some((s) =>
			s.toLowerCase().includes(q)
		);
	});
}
