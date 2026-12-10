import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import { PROGRAM_PIN_FIELDS } from '#lib/server/programPins.ts';
import type { RequestHandler } from './$types';

// Einen gemeinsamen Studiengang festhalten bzw. lösen: Solange er festgehalten ist,
// lässt „Terminplan generieren“ alle unsere Prüfungen, die seine Studierenden schreiben,
// an ihrem Termin. Antwortet mit allen Studiengängen.
export const POST: RequestHandler = async ({ request }) => {
	const { program, pinned } = await request.json();
	const mutation = gql`
		mutation ($program: String!, $pinned: Boolean!) {
			setProgramPinned(program: $program, pinned: $pinned) {
				${PROGRAM_PIN_FIELDS}
			}
		}
	`;
	return gqlProxy(mutation, { program: String(program), pinned: Boolean(pinned) });
};
