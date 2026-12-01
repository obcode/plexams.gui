import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import { CONNECTED_EXAM_FIELDS } from '#lib/exam/connectedFields.js';
import type { RequestHandler } from './$types';

// Gives an orphaned exam of a joint program its row of the joint import back
// (and removes the duplicate the re-import generated for that row).
export const POST: RequestHandler = async ({ request }) => {
	const { zpaAncode, program, primussAncode } = await request.json();

	const mutation = gql`
		mutation ($ancode: Int!, $program: String!, $primussAncode: Int!) {
			adoptJointExam(ancode: $ancode, program: $program, primussAncode: $primussAncode) {
				${CONNECTED_EXAM_FIELDS}
			}
		}
	`;

	return gqlProxy(mutation, {
		ancode: Number(zpaAncode),
		program,
		primussAncode: Number(primussAncode)
	});
};
