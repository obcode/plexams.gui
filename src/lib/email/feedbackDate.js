// Rückmeldefrist einer E-Mail (Planentwurf, Aufsichts-Anforderungen): das Backend
// schlägt einen Default vor (defaultEmailFeedbackDate), das Datumsfeld zeigt ihn als
// YYYY-MM-DD in Ortszeit, und zurück geht der gewählte Tag als Zeitpunkt um 12 Uhr
// Ortszeit — mittags, damit keine Zeitzonen-Umrechnung den Tag verschiebt.

/** @param {number} n */
const pad = (n) => String(n).padStart(2, '0');

/**
 * Zeitpunkt (ISO-String vom Backend) → Wert für <input type="date">.
 * @param {string | null | undefined} iso
 * @returns {string}
 */
export function toDateInput(iso) {
	if (!iso) return '';
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return '';
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Wert aus <input type="date"> → ISO-Zeitpunkt (12 Uhr Ortszeit) für das Backend;
 * leer → null, dann nimmt das Backend seinen Default.
 * @param {string | null | undefined} value
 * @returns {string | null}
 */
export function fromDateInput(value) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
	if (!m) return null;
	return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).toISOString();
}

/**
 * Anzeige als TT.MM.JJJJ.
 * @param {string | null | undefined} value - YYYY-MM-DD
 * @returns {string}
 */
export function formatDateInput(value) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
	return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}
