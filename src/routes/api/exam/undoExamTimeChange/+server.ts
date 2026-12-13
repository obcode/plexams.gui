import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Undo a recorded manual change to an exam time: the exam goes back to its old time
// with its old lock. The backend refuses when the exam has been moved since.
export const POST: RequestHandler = async ({ request }) => {
	const { id } = await request.json();
	const mutation = gql`
		mutation ($id: Int!) {
			undoExamTimeChange(id: $id) {
				id
				ancode
				newStarttime
			}
		}
	`;
	return gqlProxy(mutation, { id: Number(id) });
};
