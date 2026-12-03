import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const data = await backendRequest(gql`
		query {
			zpaRegRejections {
				ancode
				exam {
					examTypeFull
					duration
					isRepeaterExam
					groups
					faculty
				}
				module
				mainExamer
				examInZPA
				examToPlan
				examExternal
				primussPrograms
				mtknr
				name
				program
				zpaProgram
				kind
				reason
				zpaMessage
			}
			zpaRegsNotSent {
				kind
				program
				primussAncode
				ancode
				module
				mainExamer
				students
			}
		}
	`);
	return { rejections: data.zpaRegRejections ?? [], notSent: data.zpaRegsNotSent ?? [] };
};
