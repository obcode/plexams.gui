import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Looks up one exam of any source (ZPA or external) by ancode. `zpaExam` answers for
// external exams too (backend: ExamByAncode), unlike the `zpaExams` list, which is
// ZPA-only. Used as a fallback preview when connecting a Primuss exam to an exam that
// is not a ZPA exam, e.g. an external exam (9xxxx). Unknown ancode → { zpaExam: null }.
export const GET: RequestHandler = ({ url }) => {
	const ancode = Number(url.searchParams.get('ancode'));
	if (!Number.isInteger(ancode) || ancode <= 0) return Response.json({ zpaExam: null });
	return gqlProxy(
		gql`
			query ($ancode: Int!) {
				zpaExam(ancode: $ancode) {
					ancode
					module
					mainExamer
				}
			}
		`,
		{ ancode }
	);
};
