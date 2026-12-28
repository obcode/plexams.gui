// Time windows of the invigilation constraints. The backend stores one window per
// calendar day; the editor also offers whole weeks and the whole exam period. A
// range is expanded to its days on save and folded back when it is shown again.
import { dateObj, ddmm, mondayOf } from '#lib/date/calendar.js';

/** `key`: "all", "week:<monday>" or the day itself ("yyyy-mm-dd"). */
export type WindowRange = { key: string; label: string; days: string[] };
/** `date` holds the key of a range or a single day; from/until are "hh:mm" or "". */
export type EditWindow = { date: string; from: string; until: string };

const span = (days: string[]) => {
	const first = dateObj(days[0]);
	const last = dateObj(days[days.length - 1]);
	return first && last ? `${ddmm(first)}–${ddmm(last)}` : '';
};

/**
 * The selectable ranges, widest first: the whole period, then its weeks. Ranges
 * that would only repeat another option (a one-day week, a one-week period) are
 * left out.
 */
export function windowRanges(days: string[]): WindowRange[] {
	const sorted = [...new Set(days)].sort();
	if (sorted.length < 2) return [];
	const weeks = new Map<string, string[]>();
	for (const day of sorted) {
		const dt = dateObj(day);
		if (!dt) continue;
		const monday = mondayOf(dt).toISOString().slice(0, 10);
		weeks.set(monday, [...(weeks.get(monday) ?? []), day]);
	}
	const ranges = [
		{ key: 'all', label: `gesamter Prüfungszeitraum (${span(sorted)})`, days: sorted }
	];
	if (weeks.size > 1) {
		[...weeks].forEach(([monday, weekDays], i) => {
			if (weekDays.length < 2) return;
			ranges.push({
				key: `week:${monday}`,
				label: `${i + 1}. Woche (${span(weekDays)})`,
				days: weekDays
			});
		});
	}
	return ranges;
}

/**
 * One window per day, sorted by date. Where entries overlap the narrower one wins:
 * a day beats its week, a week beats the whole period.
 */
export function expandWindows(windows: EditWindow[], ranges: WindowRange[]): EditWindow[] {
	const byDay = new Map<string, EditWindow>();
	const entries = windows
		.map((w) => ({ w, days: ranges.find((r) => r.key === w.date)?.days ?? [w.date] }))
		.sort((a, b) => b.days.length - a.days.length);
	// A single day and a range never have the same length; the period contains every week.
	for (const { w, days } of entries) {
		for (const date of days) byDay.set(date, { date, from: w.from, until: w.until });
	}
	return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Folds day windows back into ranges whose days all carry the same times. */
export function collapseWindows(windows: EditWindow[], ranges: WindowRange[]): EditWindow[] {
	const byDay = new Map(windows.map((w) => [w.date, w]));
	const result: { first: string; window: EditWindow }[] = [];
	for (const range of ranges) {
		const first = byDay.get(range.days[0]);
		if (!first) continue;
		const same = range.days.every((d) => {
			const w = byDay.get(d);
			return w && w.from === first.from && w.until === first.until;
		});
		if (!same) continue;
		result.push({ first: range.days[0], window: { ...first, date: range.key } });
		range.days.forEach((d) => byDay.delete(d));
	}
	for (const w of byDay.values()) result.push({ first: w.date, window: w });
	return result.sort((a, b) => a.first.localeCompare(b.first)).map((r) => r.window);
}
