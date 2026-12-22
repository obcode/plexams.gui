import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { gqlErrorMessage } from '#lib/gqlError.js';
import type { PageServerLoad } from './$types';

// „Hilfsmittel ↔ EXaHM/SEB": the backend compares the aids of every ZPA exam with
// our EXaHM/SEB marking; the page shows the result and offers the decisions.
export const load: PageServerLoad = async () => {
	try {
		const data = await backendRequest<{ examMeansCheck: any; planningState: any }>(gql`
			query {
				examMeansCheck {
					examsWithMeans
					examsTotal
					open
					items {
						ancode
						planned
						detected
						hits
						marked
						exahm
						seb
						preplanKind
						preplanDiffers
						status
						message
						deviation
						open
						acceptance {
							note
							by
							at
							stale
						}
						inquirySentAt
						inquirySentBy
						zpaExam {
							module
							mainExamer
							mainExamerID
							examTypeFull
							examMeans {
								id
								shortName
								name
							}
							extraExamMeans
						}
					}
				}
			}
		`);
		return { overview: data.examMeansCheck, loadError: null };
	} catch (e) {
		return { overview: null, loadError: gqlErrorMessage(e) };
	}
};
