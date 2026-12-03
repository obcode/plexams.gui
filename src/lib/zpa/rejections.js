// Grouping and filtering of the registrations the ZPA refused on upload
// (query zpaRegRejections), for the page /zpa/rejections.

export const KINDS = [
	{
		id: 'PROGRAM_MISMATCH',
		label: 'Studiengang passt nicht',
		hint: 'Im ZPA ist die Person in einem anderen Studiengang eingeschrieben.',
		badge: 'badge-warning'
	},
	{
		id: 'EXAM_UNKNOWN',
		label: 'Prüfung im ZPA nicht bekannt',
		hint: 'Den Ancode gibt es in der ZPA-Prüfungsliste dieses Semesters nicht.',
		badge: 'badge-error'
	},
	{
		id: 'NOT_CONNECTED',
		label: 'Keiner ZPA-Prüfung zugeordnet',
		hint: 'Nicht gesendet. Unter „Zuordnung ZPA ↔ Primuss“ zuordnen, dann erneut übertragen.',
		badge: 'badge-neutral'
	},
	{
		id: 'OTHER',
		label: 'Sonstige Gründe',
		hint: 'Die Meldung des ZPA steht in der Zeile.',
		badge: 'badge-info'
	}
];

/**
 * @typedef {Object} Rejection
 * @property {number} ancode
 * @property {{ examTypeFull?: string, duration?: number, isRepeaterExam?: boolean, groups?: string[], faculty?: string | null } | null} [exam]
 * @property {string | null} [module]
 * @property {string | null} [mainExamer]
 * @property {boolean} examInZPA
 * @property {boolean} examToPlan
 * @property {boolean} examExternal
 * @property {string[]} primussPrograms
 * @property {string} name
 * @property {string} program
 * @property {string | null} [zpaProgram]
 * @property {string} kind
 * @property {string} reason
 */

/**
 * Filters the rejections and groups them by exam, sorted by ancode; rows of a
 * group are sorted by name.
 * @param {Rejection[]} rejections
 * @param {{ kind?: string, onlyToPlan?: boolean, search?: string }} filter
 */
export function groupRejections(
	rejections,
	{ kind = 'ALL', onlyToPlan = false, search = '' } = {}
) {
	const q = search.trim().toLowerCase();
	/** @type {Map<string, Rejection & { key: string, label: string, rows: Rejection[] }>} */
	const groups = new Map();
	for (const r of rejections) {
		if (kind !== 'ALL' && r.kind !== kind) continue;
		if (onlyToPlan && !r.examToPlan) continue;
		if (q) {
			const hay = [r.ancode, r.module, r.mainExamer, r.name, r.program, r.zpaProgram]
				.filter(Boolean)
				.join(' ')
				.toLowerCase();
			if (!hay.includes(q)) continue;
		}
		// A registration that was not sent carries its Primuss ancode, which may be
		// the number of an unrelated ZPA exam: never group it with that exam.
		const primuss = r.kind === 'NOT_CONNECTED';
		const program = r.primussPrograms[0] ?? '';
		const key = primuss ? `primuss:${program}/${r.ancode}` : `zpa:${r.ancode}`;
		let g = groups.get(key);
		if (!g) {
			g = { ...r, key, label: primuss ? `${program}/${r.ancode}` : String(r.ancode), rows: [] };
			groups.set(key, g);
		}
		g.rows.push(r);
	}
	// by number; a ZPA exam before an unsent Primuss exam with the same number
	const primussLast = (/** @type {{ key: string }} */ g) => (g.key.startsWith('primuss:') ? 1 : 0);
	const out = [...groups.values()].sort(
		(a, b) => a.ancode - b.ancode || primussLast(a) - primussLast(b) || a.key.localeCompare(b.key)
	);
	for (const g of out) g.rows.sort((a, b) => a.name.localeCompare(b.name, 'de'));
	return out;
}
