import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// EXaHM, SEB or paper (NONE) for one exam, from the page „Hilfsmittel ↔ EXaHM/SEB".
export const POST: RequestHandler = async ({ request }) => {
	const { ancode, kind } = await request.json();
	return gqlProxy(
		gql`
			mutation ($ancode: Int!, $kind: ExamMeansKind!) {
				setExamMeansMarking(ancode: $ancode, kind: $kind) {
					ancode
				}
			}
		`,
		{ ancode: Number(ancode), kind }
	);
};
