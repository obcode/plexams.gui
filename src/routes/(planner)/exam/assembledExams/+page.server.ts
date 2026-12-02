import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { conditionsDoneMap } from '#lib/email/emailConditions.js';
import { NTA_FIELDS } from '#lib/gql/fragments.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const query = gql`
		query {
			planningState {
				phases {
					conditions {
						key
						done
					}
				}
			}
			plannedExams {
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
				mainExamer {
					fullname
					shortname
					isProf
					isLBA
					isProfHC
					isStaff
					lastSemester
					fk
					id
					email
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
				studentRegsCount
				duplicateRegs {
					mtknr
					name
					keptIn
					removedFrom
				}
				ntas {
					${NTA_FIELDS}
				}
				maxDuration
				planEntry {
					ancode
					locked
					starttime
				}
			}
		}
	`;

	let data;
	try {
		data = await backendRequest(query);
	} catch (e) {
		// Einzelne planEntry.starttime werfen für externe Zeiten außerhalb des
		// Prüfungszeitraums (Slot 0/0). GraphQL nullt dadurch nur den betroffenen
		// planEntry und liefert die übrigen Daten trotzdem — die nutzen wir, statt
		// die ganze Seite mit 500 abzubrechen (diese Prüfungen zeigen dann keinen
		// Slot-Termin).
		const resp = (e as any)?.response;
		if (resp?.data?.plannedExams) data = resp.data;
		else throw e;
	}

	return {
		plannedExams: data.plannedExams,
		// Vorbedingungen fürs Generieren (Gate des „Generieren"-Buttons)
		conditions: conditionsDoneMap(data.planningState)
	};
};
