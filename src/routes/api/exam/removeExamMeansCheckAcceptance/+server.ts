import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Withdraw a „Passt so" on the page „Hilfsmittel ↔ EXaHM/SEB".
export const POST: RequestHandler = async ({ request }) => {
	const { ancode } = await request.json();
	return gqlProxy(
		gql`
			mutation ($ancode: Int!) {
				removeExamMeansCheckAcceptance(ancode: $ancode) {
					ancode
				}
			}
		`,
		{ ancode: Number(ancode) }
	);
};
