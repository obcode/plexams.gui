import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Set an exam's time and lock it there in one step. Unlike setExamTime the backend
// needs no assembled exam for this, only an exam that is to be planned.
export const POST: RequestHandler = async ({ request }) => {
	const { ancode, starttime } = await request.json();
	const mutation = gql`
		mutation ($ancode: Int!, $starttime: Time!) {
			fixExamTime(ancode: $ancode, starttime: $starttime) {
				ancode
				starttime
				locked
				phaseFixed
			}
		}
	`;
	return gqlProxy(mutation, { ancode: Number(ancode), starttime });
};
