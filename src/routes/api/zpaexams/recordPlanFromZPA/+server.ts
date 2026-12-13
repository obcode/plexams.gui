import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Take the plan as it stands in the ZPA now as the comparison base of „Änderungen seit
// ZPA-Upload" -- for an upload made before plexams recorded uploads.
export const POST: RequestHandler = async () => {
	const mutation = gql`
		mutation {
			recordZPAPlanFromZPA {
				id
				exams
			}
		}
	`;
	return gqlProxy(mutation, {});
};
