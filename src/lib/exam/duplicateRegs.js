// Students listed in more than one Primuss Sammelliste for the same exam (e.g. in
// DC and IF). They are one student for the exam; the backend counts them once.

/**
 * @param {{ exam: { program: string }, studentRegs: { mtknr: string, name: string }[] }[]} primussExams
 * @returns {{ mtknr: string, name: string, programs: string[] }[]} sorted by name
 */
export function duplicateRegs(primussExams) {
	/** @type {Map<string, { mtknr: string, name: string, programs: string[] }>} */
	const byStudent = new Map();
	for (const pe of primussExams ?? []) {
		for (const reg of pe.studentRegs ?? []) {
			const s = byStudent.get(reg.mtknr) ?? { mtknr: reg.mtknr, name: reg.name, programs: [] };
			s.programs.push(pe.exam.program);
			byStudent.set(reg.mtknr, s);
		}
	}
	return [...byStudent.values()]
		.filter((s) => s.programs.length > 1)
		.sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
