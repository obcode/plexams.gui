// Planned exam times for display: "Di 19.01., 14:00", and whether two exams fall on
// the same day. Both read the time in Europe/Berlin, whatever the browser's zone.

const ZONE = 'Europe/Berlin';

function parse(iso: string | null | undefined): Date | null {
	if (!iso) return null;
	const d = new Date(iso);
	return Number.isNaN(d.getTime()) ? null : d;
}

/** "Di 19.01., 14:00"; empty for a missing or unreadable time. */
export function formatPlanTime(iso: string | null | undefined): string {
	const d = parse(iso);
	if (!d) return '';
	return d.toLocaleString('de-DE', {
		timeZone: ZONE,
		weekday: 'short',
		day: '2-digit',
		month: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	});
}

/** The calendar day in Berlin, "2027-01-19"; null for a missing time. */
export function planDay(iso: string | null | undefined): string | null {
	const d = parse(iso);
	// sv-SE writes dates as YYYY-MM-DD
	return d ? d.toLocaleDateString('sv-SE', { timeZone: ZONE }) : null;
}

/** True when both exams have a time and it is on the same day. */
export function onSameDay(a: string | null | undefined, b: string | null | undefined): boolean {
	const da = planDay(a);
	return da !== null && da === planDay(b);
}

export type ScheduleMove = {
	ancode: number;
	module: string;
	mainExamer: string;
	from?: string | null;
	to?: string | null;
};

/** What happened to an exam in a generation run, for the label next to it. */
export function moveKind(m: ScheduleMove): 'new' | 'unplaced' | 'sameDay' | 'otherDay' {
	if (!m.from) return 'new';
	if (!m.to) return 'unplaced';
	return onSameDay(m.from, m.to) ? 'sameDay' : 'otherDay';
}
