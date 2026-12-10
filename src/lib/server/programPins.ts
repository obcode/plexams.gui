import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';

// Joint study programs and whether they are held ("festgehalten") for the
// exam-schedule generation. Loaded on its own: if it fails, the page still works and
// only the box is missing.

export type ProgramPin = {
	program: string;
	jointFaculty: string | null;
	pinned: boolean;
	ancodes: number[];
	withTime: number;
};

export const PROGRAM_PIN_FIELDS = `
	program
	jointFaculty
	pinned
	ancodes
	withTime
`;

export async function loadProgramPins(): Promise<{ pins: ProgramPin[]; pinsError: string }> {
	try {
		const data = await backendRequest<{ programPins: ProgramPin[] }>(gql`
			query {
				programPins {
					${PROGRAM_PIN_FIELDS}
				}
			}
		`);
		return { pins: data.programPins ?? [], pinsError: '' };
	} catch (e) {
		console.error('cannot load the program pins', e);
		return { pins: [], pinsError: 'Die festgehaltenen Studiengänge konnten nicht geladen werden.' };
	}
}
