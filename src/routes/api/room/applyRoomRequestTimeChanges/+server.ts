import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Verlängert die Zeiten der bestehenden Anfragen; genehmigte verlieren dabei ihre Genehmigung.
export const POST: RequestHandler = async () => {
	return gqlProxy(gql`
		mutation {
			applyRoomRequestTimeChanges
		}
	`);
};
