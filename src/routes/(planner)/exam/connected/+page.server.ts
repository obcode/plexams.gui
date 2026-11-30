import { clientErrorMessage } from '#lib/errors/clientErrors.js';
import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { CONNECTED_EXAM_FIELDS } from '#lib/exam/connectedFields.js';
import { PRIMUSS_BY_PROGRAM_FIELDS, toPrimussByProgram } from '#lib/exam/connected.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const query = gql`
		query {
			connectedExams {
				${CONNECTED_EXAM_FIELDS}
			}
			${PRIMUSS_BY_PROGRAM_FIELDS}
		}
	`;

	try {
		const data = await backendRequest(query);

		// Studiengang → Primuss-Prüfungen (für „anderes Primuss-Exam hinzufügen")
		const primussByProgram = toPrimussByProgram(data.primussExams);

		return { connectedExams: data.connectedExams ?? [], primussByProgram, loadError: null };
	} catch (e) {
		// z. B. wenn das Backend einen ungültigen Eintrag liefert — lieber eine
		// Meldung zeigen als die ganze Seite mit 500 abstürzen lassen.
		return {
			connectedExams: null,
			primussByProgram: toPrimussByProgram(null),
			loadError: clientErrorMessage(e)
		};
	}
};
