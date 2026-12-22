import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// „Passt so": accept a deviation between aids and EXaHM/SEB marking, with a note.
export const POST: RequestHandler = async ({ request }) => {
	const { ancode, note } = await request.json();
	return gqlProxy(
		gql`
			mutation ($ancode: Int!, $note: String!) {
				acceptExamMeansCheck(ancode: $ancode, note: $note) {
					ancode
				}
			}
		`,
		{ ancode: Number(ancode), note: String(note ?? '') }
	);
};
