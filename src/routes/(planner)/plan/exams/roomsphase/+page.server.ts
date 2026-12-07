import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { gqlErrorMessage } from '#lib/gqlError.js';
import { GENERATION_CONFIG_FIELDS } from '#lib/semester/generationConfig.ts';
import { EXAM_ROOMS_PHASE_REPORT_FIELDS } from '#lib/exam/roomsPhaseRun.js';
import type { PageServerLoad } from './$types';

// Phase A (EXaHM/SEB in den T-Bau planen + fixieren). Gate wie Phase B: steht
// EXAMS in blockedAreas (Entwurf/Plan veröffentlicht), sind die schreibenden
// Aktionen gesperrt, der Probelauf bleibt erlaubt. generationConfig für die
// T-Bau-Gewichtung (Phase-A-Parameter examTbauFill). lastExamRoomsPhaseRun is the
// report of the last run, kept by the backend so it survives closing the tab.
export const load: PageServerLoad = async () => {
	try {
		const data = await backendRequest(gql`
				query {
					planningState {
						blockedAreas
					}
					generationConfig {
						${GENERATION_CONFIG_FIELDS}
					}
					examRoomsPhaseState {
						planned
						fixed
						allFixed
					}
					lastExamRoomsPhaseRun {
						finishedAt
						startedBy
						report {
							${EXAM_ROOMS_PHASE_REPORT_FIELDS}
						}
					}
				}
			`);
		return {
			blockedAreas: data.planningState?.blockedAreas ?? [],
			generationConfig: data.generationConfig ?? null,
			examRoomsPhaseState: data.examRoomsPhaseState ?? null,
			lastExamRoomsPhaseRun: data.lastExamRoomsPhaseRun ?? null,
			loadError: ''
		};
	} catch (e) {
		return {
			blockedAreas: [] as string[],
			generationConfig: null as any,
			examRoomsPhaseState: null as any,
			lastExamRoomsPhaseRun: null as any,
			loadError: gqlErrorMessage(e)
		};
	}
};
