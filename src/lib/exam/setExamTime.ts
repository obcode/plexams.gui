// Manuelle Platzierung im Terminplan (Mutation setExamTime): das Backend speichert
// die absolute Startzeit und leitet Tag/Slot ab. Es akzeptiert jede Zeit — der Hinweis
// „keine Standard-Anfangszeit" ist rein client-seitig: hier geprüft gegen die
// Standard-Anfangszeiten des Semesters (semesterConfig.starttimes[].start bzw. die
// startTimes der Config).
import { dateObj, ddmm, hhmm, isoWeekday, minutesOfDay } from '#lib/date/calendar.ts';

/** Uhrzeit „HH:MM" (Ortszeit laut ISO-Offset) einer absoluten Startzeit; '' wenn unparsbar. */
export function starttimeHHMM(iso: string | null | undefined): string {
	const min = minutesOfDay(iso);
	return min == null ? '' : hhmm(min);
}

/**
 * Baut eine absolute Startzeit (Time-String) aus Datum („yyyy-mm-dd" oder Time) und
 * Uhrzeit „HH:MM", in der Zeitzone von `tzRef` (einem Backend-Time-String, aus dem der
 * Offset übernommen wird; 'Z' als Fallback). So bekommt das Backend die Zeit in genau
 * der Zeitzone seiner eigenen Tagesangaben.
 */
export function combineStarttime(
	date: string | null | undefined,
	hhmm: string | null | undefined,
	tzRef?: string | null
): string {
	const datePart = String(date ?? '').slice(0, 10);
	const ref = String(tzRef ?? '');
	const tz = ref.length > 19 ? ref.slice(19) : 'Z';
	return `${datePart}T${(hhmm ?? '').slice(0, 5)}:00${tz}`;
}

/**
 * Ist die absolute Startzeit `iso` eine der Standard-Anfangszeiten des Semesters?
 * Vergleich rein über die Uhrzeit (HH:MM). `standardStartTimes` sind die
 * Standard-Anfangszeiten als „HH:MM" (oder Time-Strings, aus denen HH:MM gelesen wird).
 */
export function isStandardStarttime(
	iso: string | null | undefined,
	standardStartTimes: readonly string[] | null | undefined
): boolean {
	const hm = starttimeHHMM(iso);
	if (!hm) return false;
	return (standardStartTimes ?? []).some(
		(s) => starttimeHHMM(s) === hm || (s ?? '').slice(0, 5) === hm
	);
}

const WEEKDAYS_DE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/** Tag eines Datums oder Time-Strings: „Mo 25.01."; leerer String, wenn unparsbar. */
export function dayLabel(iso: string | null | undefined): string {
	const dt = dateObj(iso);
	return dt ? `${WEEKDAYS_DE[isoWeekday(dt) - 1]} ${ddmm(dt)}` : '';
}

/**
 * Absolute Startzeit so, wie Planende sie lesen: „Mo 25.01. 10:30". Datum und Uhrzeit
 * sind die Wanduhr-Ziffern des Time-Strings, also in der Zeitzone des Backends.
 * Leerer String bei fehlender oder unparsbarer Zeit.
 */
export function starttimeLabel(iso: string | null | undefined): string {
	const day = dayLabel(iso);
	const time = starttimeHHMM(iso);
	return day && time ? `${day} ${time}` : '';
}
