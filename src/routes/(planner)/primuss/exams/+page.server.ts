import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { fk07Matcher } from '#lib/exam/fk07Match.js';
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

	// FK07 badge: surname + first initial against the person list; a namesake in
	// another faculty makes it "FK07?" (see fk07Matcher).
	const fk07Match = fk07Matcher(data.teachers ?? []);

	// „FK07"-Flag je Primuss-Prüfung anreichern; `connected` kommt direkt vom
	// Backend (berücksichtigt auch externe/MUC.DAI-Verknüpfungen). `zpaAncode`
	// nur setzen, wenn er vom Primuss-Ancode abweicht (sonst nichts anzeigen).
	const primussExams = (data.primussExams ?? []).map((pe: any) => ({
		...pe,
		exams: (pe.exams ?? []).map((x: any) => {
			const za = zpaAncodeByPrimuss[`${x.program}/${x.ancode}`];
			const fk07 = fk07Match(x.mainExamer);
			return {
				...x,
				fk07: fk07 != null,
				fk07Uncertain: fk07 === 'maybe',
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
