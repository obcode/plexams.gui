// Is the examiner of a Primuss exam a member of FK07? Primuss only carries
// "Surname I." while the person list (Teacher) carries "Surname, First name" and
// the faculty, so the match runs on surname + first initial. A namesake in
// another faculty makes the answer uncertain ("FK07?") instead of a plain yes.

export type Fk07Match = 'yes' | 'maybe' | null;

export interface TeacherFk {
	shortname?: string | null;
	fk?: string | null;
}

const FK07 = 'FK07';

/** Lower case, umlauts transcribed: the person list writes ae/oe/ue/ss, Primuss ä/ö/ü/ß. */
export function normName(s: string | null | undefined): string {
	return (s ?? '')
		.toLowerCase()
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ä/g, 'ae')
		.replace(/ß/g, 'ss');
}

function addTo(map: Map<string, Set<string>>, key: string, fk: string) {
	let set = map.get(key);
	if (!set) {
		set = new Set();
		map.set(key, set);
	}
	set.add(fk);
}

/** Builds a matcher from the person list; call it once per page load. */
export function fk07Matcher(teachers: TeacherFk[]): (primussName: string) => Fk07Match {
	// "surname|initial" → faculties, surname → faculties
	const keyFks = new Map<string, Set<string>>();
	const surnameFks = new Map<string, Set<string>>();
	for (const t of teachers ?? []) {
		const raw = t.shortname ?? '';
		const ci = raw.indexOf(',');
		if (ci < 0) continue;
		const ln = normName(raw.slice(0, ci).trim());
		if (!ln) continue;
		const fi = normName(raw.slice(ci + 1).trim())[0] ?? '';
		const fk = t.fk ?? '';
		addTo(surnameFks, ln, fk);
		if (fi) addTo(keyFks, `${ln}|${fi}`, fk);
	}

	const matchPart = (part: string): Fk07Match => {
		const toks = part.trim().split(/\s+/).filter(Boolean);
		if (!toks.length) return null;
		const last = toks[toks.length - 1];
		const hasInitial = toks.length >= 2 && /^[a-zäöüß]\.?$/i.test(last);
		const ln = normName((hasInitial ? toks.slice(0, -1) : toks).join(' '));
		if (!ln) return null;
		const bySurname = surnameFks.get(ln);
		if (!bySurname?.has(FK07)) return null;

		if (hasInitial) {
			const byKey = keyFks.get(`${ln}|${normName(last)[0]}`);
			if (byKey?.has(FK07)) return byKey.size === 1 ? 'yes' : 'maybe';
			// FK07 has this surname only with another first name: a different person
			// ("Huber J." is not "Huber, Stephan").
			return null;
		}
		// no initial ("Brockhaus"): only the surname decides
		return bySurname.size === 1 ? 'yes' : 'maybe';
	};

	// Several examiners ("A B./C D."): the surest match wins.
	return (primussName: string) => {
		let result: Fk07Match = null;
		for (const part of (primussName ?? '').split('/')) {
			const m = matchPart(part);
			if (m === 'yes') return 'yes';
			if (m === 'maybe') result = 'maybe';
		}
		return result;
	};
}
