import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const query = gql`
		query {
			primussExams {
				program
				exams {
					ancode
					module
					mainExamer
					program
					examType
					presence
					studentRegsCount
					connected
					plannedZPA
				}
			}
			studyPrograms {
				shortname
				category
			}
			zpaExams {
				ancode
				module
				mainExamer
				primussAncodes {
					program
					ancode
				}
			}
			teachers {
				shortname
				fk
			}
			connectedExams {
				zpaExam {
					ancode
					module
					mainExamer
					primussAncodes {
						program
						ancode
					}
				}
			}
		}
	`;

	const data = await backendRequest(query);

	// Programm-Kürzel → Kategorie (fk07 | joint | misc); unbekannte → Sonstige
	const catByProgram: Record<string, string> = {};
	for (const sp of data.studyPrograms ?? []) {
		catByProgram[sp.shortname] = sp.category;
	}

	// ZPA-Prüfung je Ancode — Ziel-Vorschau beim Inline-Verbinden.
	const zpaByAncode: Record<number, { ancode: number; module: string; mainExamer: string }> = {};
	// verknüpfter ZPA-Ancode je Primuss-Prüfung („program/ancode" → ZPA-Ancode),
	// um bei verbundenen Prüfungen einen abweichenden ZPA-Ancode anzuzeigen.
	const zpaAncodeByPrimuss: Record<string, number> = {};
	for (const z of data.zpaExams ?? []) {
		if (z.ancode != null)
			zpaByAncode[z.ancode] = { ancode: z.ancode, module: z.module, mainExamer: z.mainExamer };
		for (const p of z.primussAncodes ?? [])
			zpaAncodeByPrimuss[`${p.program}/${p.ancode}`] = z.ancode;
	}

	// External exams (other faculties, joint programs) are not in zpaExams; they come
	// from connectedExams, whose ZPA part is skipped here (already covered above).
	// Their mappings (incl. ones added by hand) feed the same badge and the preview.
	const externalByAncode: Record<number, { ancode: number; module: string; mainExamer: string }> =
		{};
	for (const ce of data.connectedExams ?? []) {
		const z = ce?.zpaExam;
		if (z?.ancode == null || zpaByAncode[z.ancode]) continue;
		externalByAncode[z.ancode] = { ancode: z.ancode, module: z.module, mainExamer: z.mainExamer };
		for (const p of z.primussAncodes ?? [])
			if (p.ancode > 0) zpaAncodeByPrimuss[`${p.program}/${p.ancode}`] = z.ancode;
	}

	// FK07-Prüfende: alle Personen (Teacher) mit fk === „FK07". Die Namensformate
	// unterscheiden sich (Teacher „Nachname, Vorname" vs. Primuss „Nachname I."),
	// daher Abgleich über Nachname + erste Initiale; Primuss-Mehrfachnamen
	// („A B./C D.") werden gesplittet. Umlaute werden transkribiert, weil die
	// Personenliste ae/oe/ue/ss schreibt, Primuss aber ä/ö/ü/ß („Göller" vs.
	// „Goeller"). Zusätzlich ein Fallback für einteilige Primuss-Namen ohne
	// Initiale („Brockhaus"): matcht, wenn der Nachname eindeutig zu FK07 gehört
	// (kein/e Namensvetter:in in einer anderen Fakultät).
	const norm = (s: string) =>
		(s ?? '')
			.toLowerCase()
			.replace(/ö/g, 'oe')
			.replace(/ü/g, 'ue')
			.replace(/ä/g, 'ae')
			.replace(/ß/g, 'ss');

	// „nachname|i" aller FK07-Prüfenden
	const fk07Keys = new Set<string>();
	// Nachname → Menge der Fakultäten
	const surnameFks = new Map<string, Set<string>>();
	for (const t of data.teachers ?? []) {
		const raw = t.shortname ?? '';
		const ci = raw.indexOf(',');
		if (ci < 0) continue;
		const ln = norm(raw.slice(0, ci).trim());
		const fi = norm(raw.slice(ci + 1).trim())[0] ?? '';
		if (!ln) continue;
		if (!surnameFks.has(ln)) surnameFks.set(ln, new Set());
		surnameFks.get(ln)?.add(t.fk);
		if (t.fk === 'FK07' && fi) fk07Keys.add(`${ln}|${fi}`);
	}
	// Nachnamen, die eindeutig (nur) zu FK07 gehören
	const fk07Surnames = new Set<string>();
	for (const [ln, fks] of surnameFks) {
		if (fks.size === 1 && fks.has('FK07')) fk07Surnames.add(ln);
	}

	// matcht ein Primuss-Name eine:n FK07-Prüfende:n?
	const primussIsFK07 = (name: string) => {
		for (const part of (name ?? '').split('/')) {
			const toks = part.trim().split(/\s+/).filter(Boolean);
			if (!toks.length) continue;
			const last = toks[toks.length - 1];
			const isInitial = /^[a-zäöüß]\.?$/i.test(last);
			const surnameToks = isInitial && toks.length >= 2 ? toks.slice(0, -1) : toks;
			const ln = norm(surnameToks.join(' '));
			if (!ln) continue;
			// präzise: Nachname + Initiale
			if (isInitial && toks.length >= 2 && fk07Keys.has(`${ln}|${norm(last)[0]}`)) return true;
			// Fallback: eindeutiger FK07-Nachname
			if (fk07Surnames.has(ln)) return true;
		}
		return false;
	};

	// „FK07"-Flag je Primuss-Prüfung anreichern; `connected` kommt direkt vom
	// Backend (berücksichtigt auch externe/MUC.DAI-Verknüpfungen). `zpaAncode`
	// nur setzen, wenn er vom Primuss-Ancode abweicht (sonst nichts anzeigen).
	const primussExams = (data.primussExams ?? []).map((pe: any) => ({
		...pe,
		exams: (pe.exams ?? []).map((x: any) => {
			const za = zpaAncodeByPrimuss[`${x.program}/${x.ancode}`];
			return {
				...x,
				fk07: primussIsFK07(x.mainExamer),
				zpaAncode: za != null && za !== x.ancode ? za : null,
				zpaAncodeExternal: za != null && externalByAncode[za] != null
			};
		})
	}));

	return {
		primussExams,
		catByProgram,
		zpaByAncode,
		externalByAncode
	};
};
