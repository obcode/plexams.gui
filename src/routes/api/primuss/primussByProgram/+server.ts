import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import { PRIMUSS_BY_PROGRAM_FIELDS } from '#lib/exam/connected.js';
import type { RequestHandler } from './$types';

// The Primuss exams per program, reloaded on /exam/connected after every action so
// the "add" selection never shows a state that has changed since the page loaded.
export const GET: RequestHandler = () =>
	gqlProxy(gql`
		query {
			${PRIMUSS_BY_PROGRAM_FIELDS}
		}
	`);
