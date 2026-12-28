import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { dayNumberForTime, slotNumberForTime } from '#lib/slot/derive.ts';
import { ZPA_EXAM_FIELDS as ZPA_FIELDS } from '#lib/gql/fragments.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const query = gql`
		query {
			toPlan: zpaExamsToPlanWithConstraints {
				zpaExam {
					${ZPA_FIELDS}
				}
				constraints {
					ancode
					notPlannedByMe
					notPlannedByMeInFK
					location
					doNotPublish
					online
					excludeDays
					possibleDays
					fixedDay
					fixedTime
					sameSlot
					planWithoutRegs
					ignoreJointSlots
					requiredInvigilators
					sameTimeAndRoomAs
					roomConstraints {
						allowedRooms
						placesWithSocket
						lab
						exahm
						seb
						kdpJiraURL
						maxStudents
						additionalSeats
						comments
						preExamMinutes
						postExamMinutes
					}
				}
				planEntry {
					starttime
					locked
					phaseFixed
				}
			}
			notToPlan: zpaExamsNotToPlan {
				${ZPA_FIELDS}
			}
			unknown: zpaExamsPlaningStatusUnknown {
				ancode
				module
				mainExamer
				mainExamerID
				examType
				examTypeFull
				duration
				isRepeaterExam
				groups
			}
			semesterConfig {
				days {
					date
				}
				starttimes {
					start
				}
			}
			rooms {
				name
			}
			teachers(fromZPA: false) {
				id
				fk
				fullname
				shortname
			}
			invigilatorsWithReq {
				teacher {
					id
				}
			}
			plannedExams {
				ancode
				planEntry {
					starttime
				}
			}
			preplanExams {
				ancode
				isFixed
				plannedStarttime
			}
			examDurationOverrides {
				ancode
				duration
			}
		}
	`;

	const data = await backendRequest(query);

	// Prüfer-ID → Fakultät (z. B. „FK07"), für den „nicht-FK07"-Filter.
	const fkById: Record<number, string> = {};
	for (const t of data.teachers ?? []) fkById[t.id] = t.fk ?? '';

	// Everyone by id (names of required invigilators), and who may be chosen as one: only
	// people who invigilate this semester, the backend refuses the others.
	const teacherNames: Record<number, { fullname: string; shortname: string }> = {};
	for (const t of data.teachers ?? [])
		teacherNames[t.id] = { fullname: t.fullname, shortname: t.shortname };
	const invigilators: { id: number; shortname: string }[] = (data.invigilatorsWithReq ?? [])
		.map((i: any) => ({
			id: i.teacher.id,
			shortname: teacherNames[i.teacher.id]?.shortname ?? `Nr. ${i.teacher.id}`
		}))
		.sort((a: { shortname: string }, b: { shortname: string }) =>
			a.shortname.localeCompare(b.shortname, 'de')
		);

	// Ancode → manuell gesetzte Dauer (nur bei ZPA-Dauer 0 relevant)
	const durOverride: Record<number, number> = {};
	for (const o of data.examDurationOverrides ?? []) durOverride[o.ancode] = o.duration;

	// „vorgeplant": es gibt einen echten planEntry (Slot im Plan) ODER die
	// verknüpfte Pre-Exam ist FIXIERT. Ein bloß vorläufiger (nicht-fixierter)
	// Pre-Plan-Slot zählt NICHT — der kann beim „Automatisch verteilen" umziehen.
	const planned: Record<
		number,
		{ slot: { dayNumber: number; slotNumber: number } | null; preplanned: boolean }
	> = {};
	for (const pe of data.plannedExams ?? []) {
		if (pe.planEntry?.starttime) {
			// Zeitbasiert: Tag/Slot aus starttime ableiten (day/slot gibt es nicht mehr).
			const slot = {
				dayNumber: dayNumberForTime(pe.planEntry.starttime, data.semesterConfig.days),
				slotNumber: slotNumberForTime(pe.planEntry.starttime, data.semesterConfig.starttimes)
			};
			planned[pe.ancode] = { slot, preplanned: true };
		}
	}
	for (const pp of data.preplanExams ?? []) {
		if (pp.ancode == null || !pp.isFixed) continue;
		const slot = pp.plannedStarttime
			? {
					dayNumber: dayNumberForTime(pp.plannedStarttime, data.semesterConfig.days),
					slotNumber: slotNumberForTime(pp.plannedStarttime, data.semesterConfig.starttimes)
				}
			: null;
		planned[pp.ancode] = planned[pp.ancode] ?? { slot, preplanned: true };
		planned[pp.ancode].preplanned = true;
		if (!planned[pp.ancode].slot && slot) planned[pp.ancode].slot = slot;
	}

	const items: any[] = [
		...(data.toPlan ?? []).map((x: any) => ({
			...x.zpaExam,
			status: 'toPlan',
			constraints: x.constraints ?? null,
			// The plan entry itself, not the planned exam: an exam whose time was fixed
			// before the exams are assembled has an entry but is no planned exam yet.
			planEntry: x.planEntry?.starttime ? x.planEntry : null,
			examerFk: fkById[x.zpaExam.mainExamerID] ?? '',
			slot: planned[x.zpaExam.ancode]?.slot ?? null,
			preplanned: !!planned[x.zpaExam.ancode]?.preplanned,
			durationOverride: durOverride[x.zpaExam.ancode] ?? null
		})),
		...(data.notToPlan ?? []).map((e: any) => ({
			...e,
			status: 'notToPlan',
			constraints: null,
			examerFk: fkById[e.mainExamerID] ?? '',
			slot: planned[e.ancode]?.slot ?? null,
			preplanned: !!planned[e.ancode]?.preplanned,
			durationOverride: durOverride[e.ancode] ?? null
		})),
		...(data.unknown ?? []).map((e: any) => ({
			...e,
			status: 'unknown',
			constraints: null,
			examerFk: fkById[e.mainExamerID] ?? '',
			primussAncodes: [],
			slot: planned[e.ancode]?.slot ?? null,
			preplanned: !!planned[e.ancode]?.preplanned
		}))
	].sort((a, b) => a.ancode - b.ancode);

	// Die 1-basierte Tag-/Slot-Nummer entspricht der Position (Index+1) in den
	// geordneten Arrays; dieselbe Positionslogik nutzen dayNumberForTime/
	// slotNumberForTime. Für die Maps im Svelte (Lookup per dayNumber/slotNumber)
	// die Nummer hier wieder anlegen.
	return {
		items,
		days: (data.semesterConfig?.days ?? []).map((d: any, i: number) => ({ ...d, number: i + 1 })),
		starttimes: (data.semesterConfig?.starttimes ?? []).map((s: any, i: number) => ({
			...s,
			number: i + 1
		})),
		rooms: (data.rooms ?? []).map((r: any) => r.name),
		teacherNames,
		invigilators
	};
};
