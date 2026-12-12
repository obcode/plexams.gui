import { gql } from 'graphql-request';
import { gqlProxy } from '#lib/server/gqlProxy.js';
import type { RequestHandler } from './$types';

// Expected layout of every CSV upload (columns, a made-up example row, delimiter).
// Feeds CsvFormatHint next to the uploads -- see #lib/backup/csvFormats.js.
export const GET: RequestHandler = () =>
	gqlProxy(gql`
		query {
			csvFormats {
				name
				title
				columns
				example
				delimiter
				note
			}
		}
	`);
