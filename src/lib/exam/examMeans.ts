// Display helpers for the page „Hilfsmittel ↔ EXaHM/SEB" (/exam/examMeans). The
// comparison itself is done by the backend (query examMeansCheck); here are only the
// German labels, the badge colours and the filter.

export type ExamMeansKind = 'NONE' | 'COMPUTER' | 'DIGITAL' | 'SEB' | 'EXAHM';
export type ExamMeansStatus =
	'OK' | 'MISSING' | 'COMPUTER' | 'KIND_DIFFERS' | 'NOT_IN_MEANS' | 'NO_MEANS';

/** One row of examMeansCheck.items, as the page queries it. */
export type ExamMeansItem = {
	ancode: number;
	planned: boolean;
	detected: ExamMeansKind;
	hits: string[];
	marked: ExamMeansKind;
	preplanKind: string | null;
	preplanDiffers: boolean;
	status: ExamMeansStatus;
	message: string;
	deviation: boolean;
	open: boolean;
	acceptance: { note: string; by: string | null; at: string; stale: boolean } | null;
	inquirySentAt: string | null;
	zpaExam: {
		module: string;
		mainExamer: string;
		examMeans: { id: number; shortName: string; name: string }[];
		extraExamMeans: string;
	};
};

export const KIND_LABEL: Record<ExamMeansKind, string> = {
	NONE: '—',
	COMPUTER: 'am Computer',
	DIGITAL: 'digital',
	SEB: 'SEB',
	EXAHM: 'EXaHM'
};

/** Our marking: DIGITAL means both flags are set. */
export const MARKED_LABEL: Record<ExamMeansKind, string> = {
	NONE: 'Papier',
	COMPUTER: 'am Computer',
	DIGITAL: 'EXaHM + SEB',
	SEB: 'SEB',
	EXAHM: 'EXaHM'
};

export const STATUS_LABEL: Record<ExamMeansStatus, string> = {
	OK: 'passt',
	MISSING: 'digital, bei uns Papier',
	COMPUTER: 'Computer, bei uns Papier',
	KIND_DIFFERS: 'EXaHM ↔ SEB',
	NOT_IN_MEANS: 'bei uns digital, Hilfsmittel nicht',
	NO_MEANS: 'keine Hilfsmittel eingetragen'
};

/** daisyUI badge class of a row's state. */
export function statusBadge(item: ExamMeansItem): string {
	if (item.open) return item.status === 'COMPUTER' ? 'badge-warning' : 'badge-error';
	if (item.deviation) return 'badge-ghost';
	return item.status === 'OK' ? 'badge-success' : 'badge-ghost';
}

export type ExamMeansFilter = 'open' | 'deviations' | 'all';

/**
 * open: what still needs a decision. deviations: every deviation, also accepted ones and
 * those of exams we do not plan. all: every exam that is digital by its aids or by our
 * marking.
 */
export function filterExamMeans<T extends ExamMeansItem>(
	items: T[],
	filter: ExamMeansFilter,
	search = ''
): T[] {
	const q = search.trim().toLowerCase();
	return items.filter((it) => {
		if (filter === 'open' && !it.open) return false;
		if (filter === 'deviations' && !it.deviation) return false;
		if (!q) return true;
		return (
			String(it.ancode).includes(q) ||
			it.zpaExam.module.toLowerCase().includes(q) ||
			it.zpaExam.mainExamer.toLowerCase().includes(q)
		);
	});
}
