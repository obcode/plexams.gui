import { error } from '@sveltejs/kit';
import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { NTA_FIELDS } from '#lib/gql/fragments.js';
import { conflictExamsByAncode, conflictExamsQuery } from '#lib/exam/conflictExams.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const query = gql`
			query {
			assembledExam(ancode: ${params.ancode}) {
				ancode
				zpaExam {
					zpaID
					semester

					ancode
					module
					mainExamer
					mainExamerID
					examType
					examTypeFull
					duration
					isRepeaterExam
					groups
					primussAncodes {
						program
						ancode
					}
				}
				studentRegsCount
				duplicateRegs {
					mtknr
					name
					keptIn
					removedFrom
				}
				primussExams {
					withoutPrimussList
					exam {
						ancode
						module
						mainExamer
						program
						examType
						presence
					}
					studentRegs {
						mtknr
						primussAncode
						program
						group
						name
						presence
						zpaStudent {
							email
							gender
						}
					}
					conflicts {
						ancode
						numberOfStuds
					}
					ntas {
						${NTA_FIELDS}
					}
				}
				constraints {
					ancode
					notPlannedByMe
					excludeDays
					possibleDays
					fixedDay
					fixedTime
					sameSlot
					online
					roomConstraints {
						placesWithSocket
						lab
						exahm
						seb
						preExamMinutes
						postExamMinutes
					}
				}
				conflicts {
					ancode
					numberOfStuds
					primussAncodes {
						ancode
						program
						numberOfStuds
					}
				}
			}
		}
	`;

	const data = await backendRequest(query);
	if (data.assembledExam) {
		const conflicts: { ancode: number }[] = data.assembledExam.conflicts ?? [];
		return {
			assembledExam: data.assembledExam,
			conflictExams: await conflictExams(conflicts),
			planTimes: await planTimes([Number(params.ancode), ...conflicts.map((c) => c.ancode)]),
			notAssembled: false
		};
	}

	// Before the exams are assembled (e.g. during the Vorplanung) there is no
	// assembled exam yet — todo links point here all the same. Show what is known
	// without registrations: the ZPA exam and its constraints.
	const fallback = await backendRequest(gql`
		query {
			zpaExam(ancode: ${params.ancode}) {
				ancode
				module
				mainExamer
				examTypeFull
				duration
				isRepeaterExam
				groups
				primussAncodes {
					program
					ancode
				}
			}
			constraintForAncode(ancode: ${params.ancode}) {
				notPlannedByMe
				excludeDays
				possibleDays
				sameSlot
				online
				roomConstraints {
					placesWithSocket
					lab
					exahm
					seb
					preExamMinutes
					postExamMinutes
				}
			}
		}
	`);
	if (!fallback.zpaExam) {
		error(404, `Prüfung ${params.ancode} gibt es in diesem Semester nicht.`);
	}
	return {
		assembledExam: {
			ancode: fallback.zpaExam.ancode,
			zpaExam: fallback.zpaExam,
			constraints: fallback.constraintForAncode,
			primussExams: [],
			conflicts: []
		},
		conflictExams: {},
		planTimes: await planTimes([Number(params.ancode)]),
		notAssembled: true
	};
};

/**
 * Module and examiner of the conflicting exams. The names only decorate the
 * list: if they cannot be fetched, the page still shows the conflicts by ancode.
 */
async function conflictExams(conflicts: { ancode: number }[]) {
	const namesQuery = conflictExamsQuery(conflicts.map((c) => c.ancode));
	if (!namesQuery) return {};
	try {
		return conflictExamsByAncode(await backendRequest(namesQuery));
	} catch (e) {
		console.error('cannot fetch the names of the conflicting exams', e);
		return {};
	}
}

export type PlanTime = { starttime: string; external: boolean; locked: boolean };

/**
 * The planned times of the exam and its conflicting exams, by ancode. For an exam of
 * another faculty it is the time entered for it. Exams without a time are missing. Only
 * decoration: if the plan cannot be read, the page shows no times rather than failing.
 */
async function planTimes(ancodes: number[]): Promise<Record<number, PlanTime>> {
	const valid = [...new Set(ancodes.filter((a) => Number.isInteger(a) && a > 0))];
	if (!valid.length) return {};
	try {
		const data = await backendRequest(gql`
			query {
				planEntries(ancodes: [${valid.join(', ')}]) {
					ancode
					starttime
					external
					locked
				}
			}
		`);
		const byAncode: Record<number, PlanTime> = {};
		for (const e of data.planEntries ?? []) {
			byAncode[e.ancode] = { starttime: e.starttime, external: e.external, locked: e.locked };
		}
		return byAncode;
	} catch (e) {
		console.error('cannot fetch the planned times', e);
		return {};
	}
}
