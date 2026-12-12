import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { gqlErrorMessage } from '#lib/gqlError.js';
import type { PageServerLoad } from './$types';

// Prüfungsverteilung / Statistik: aggregierte Qualitätskennzahlen des aktuellen
// (gespeicherten) Terminplans aus examSpreadStatistics. Reine Lese-Query; die
// Aufbereitung/Darstellung passiert in der Seite bzw. in #lib/statistics.
//
// Die Kennzahlen beziehen sich auf den „normalen Studienverlauf": Studierende mit
// höchstens maxRegularNonRepeatExams Nicht-Wiederholungsprüfungen. Wiederholungs-
// lastige Ausreißer (excludedStudentCount) sind ausgeblendet; allFreeDayShare gibt
// den freeDayShare über alle Studierenden für einen „kaum abweichend"-Hinweis an.
// registrationCounts (the headline tiles: how many exams and registrations the
// semester has) does not depend on a generated plan, so it is loaded on its own and
// still shows when the spread statistics fail or are empty.
async function loadCounts() {
	try {
		const data = await backendRequest(gql`
			query {
				registrationCounts {
					ownExams
					otherFkExams
					ownRegistrations
					otherFkRegistrations
					totalRegistrations
					students
					ownStudents
				}
			}
		`);
		return { counts: data.registrationCounts ?? null, countsError: '' };
	} catch (e) {
		return { counts: null, countsError: gqlErrorMessage(e) };
	}
}

export const load: PageServerLoad = async () => {
	const counts = await loadCounts();
	try {
		const data = await backendRequest(gql`
			query {
				examSpreadStatistics {
					studentCount
					multiExamStudentCount
					totalPlannedExams
					studentsWithUnplannedExams
					avgExamsPerStudent
					maxExamsPerStudent
					freeDayShare
					sameDayShare
					adjacentDayShare
					conflictShare
					threeExamsOneDayCount
					avgMinFreeDays
					medianMinFreeDays
					avgProximityCost
					maxRegularNonRepeatExams
					excludedStudentCount
					allFreeDayShare
					examGapMinutes
					notTooCloseMinutes
					studentBuckets {
						key
						label
						count
						share
					}
					pairBuckets {
						key
						label
						count
						share
					}
					examCountBuckets {
						examCount
						label
						students
						share
					}
					byProgram {
						program
						studentCount
						multiExamStudentCount
						avgExamsPerStudent
						freeDayShare
						sameDayShare
						avgMinFreeDays
						lowSampleSize
					}
					worstStudents {
						mtknr
						name
						program
						group
						examCount
						minFreeDays
						worstLabel
						exams {
							ancode
							module
							starttime
							durationMinutes
						}
					}
				}
			}
		`);
		return { stats: data.examSpreadStatistics ?? null, loadError: '', ...counts };
	} catch (e) {
		return { stats: null, loadError: gqlErrorMessage(e), ...counts };
	}
};
