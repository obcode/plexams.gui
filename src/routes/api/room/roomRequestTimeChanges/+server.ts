import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Probelauf: welche bestehenden Anfragen die aktuelle Zeitregel (Slot-Ende, NTAs)
// verlängern würde. Ändert nichts.
export const GET: RequestHandler = async () => {
	return gqlProxy(gql`
		query {
			roomRequestTimeChanges {
				room
				starttime
				from
				until
				newFrom
				newUntil
				approved
				exceedsSlot
				ancode
			}
		}
	`);
};
