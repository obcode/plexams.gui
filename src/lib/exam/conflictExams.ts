// Names for the exams an exam conflicts with. A ZPAConflict carries only the
// ancode; `zpaExam(ancode)` answers for ZPA exams and for externally owned ones
// alike, so one request with an alias per ancode names them all.

export type ConflictExam = { ancode: number; module: string; mainExamer: string };

const alias = (ancode: number) => `e${ancode}`;

/** Distinct, valid ancodes in the order they were given. */
function distinctAncodes(ancodes: unknown[]): number[] {
	const seen = new Set<number>();
	for (const a of ancodes) {
		// the value is written into the query text, so only whole numbers pass
		if (typeof a === 'number' && Number.isInteger(a) && a > 0) seen.add(a);
	}
	return [...seen];
}

/** The query naming the given exams, or null when there is nothing to ask. */
export function conflictExamsQuery(ancodes: unknown[]): string | null {
	const distinct = distinctAncodes(ancodes);
	if (!distinct.length) return null;
	const fields = distinct.map(
		(a) => `${alias(a)}: zpaExam(ancode: ${a}) { ancode module mainExamer }`
	);
	return `query {\n\t${fields.join('\n\t')}\n}`;
}

/** The answer to conflictExamsQuery by ancode; unknown exams are left out. */
export function conflictExamsByAncode(
	data: Record<string, ConflictExam | null> | null | undefined
): Record<number, ConflictExam> {
	const byAncode: Record<number, ConflictExam> = {};
	for (const exam of Object.values(data ?? {})) {
		if (exam) byAncode[exam.ancode] = exam;
	}
	return byAncode;
}
