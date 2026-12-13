import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { gqlErrorMessage } from '#lib/gqlError.js';
import type { PageServerLoad } from './$types';

// Änderungen seit ZPA-Upload: the recorded plan uploads (the comparison bases) and the
// changes since the chosen one (?upload=<id>; default: the first upload, which is the
// preliminary plan). The comparison happens in the backend (zpaPlanChanges).
export const load: PageServerLoad = async ({ url }) => {
	const param = url.searchParams.get('upload');
	const uploadId = param && /^\d+$/.test(param) ? Number(param) : null;
	try {
		const data = await backendRequest(
			gql`
				query ($uploadId: Int) {
					zpaPlanUploads {
						id
						uploadedAt
						user
						scope
						exams
						withRooms
					}
					zpaPlanChanges(uploadId: $uploadId) {
						base {
							id
							uploadedAt
							user
							scope
							exams
							withRooms
						}
						changes {
							kind
							ancode
							module
							mainExamer
							programs
							before
							after
							roomsBefore
							roomsAfter
						}
					}
				}
			`,
			{ uploadId }
		);
		return {
			uploads: data.zpaPlanUploads ?? [],
			result: data.zpaPlanChanges ?? null,
			loadError: ''
		};
	} catch (e) {
		return { uploads: [], result: null, loadError: gqlErrorMessage(e) };
	}
};
