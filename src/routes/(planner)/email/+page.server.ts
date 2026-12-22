import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import { conditionsDoneMap } from '#lib/email/emailConditions.js';
import type { PageServerLoad } from './$types';

// Promises NICHT awaiten → SvelteKit streamt sie: die Seite ist sofort da,
// die Inhalte (Gating „bereits gesendet", „alle Anforderungen") laufen nach.
export const load: PageServerLoad = () => {
	const conditionsDone = backendRequest(gql`
		query {
			planningState {
				phases {
					conditions {
						key
						done
					}
				}
			}
		}
	`)
		.then((d) => conditionsDoneMap(d.planningState))
		.catch(() => ({}) as Record<string, boolean>);

	// „alle Anforderungen da": jede Aufsicht hat ihre Anforderungen eingetragen
	// → für „Fehlende Anforderungen" ist dann kein echter Versand nötig.
	const allRequirementsPresent = backendRequest(gql`
		query {
			invigilators {
				hasSubmittedRequirements
			}
		}
	`)
		.then((d) => {
			const invigilators = d.invigilators ?? [];
			return invigilators.length > 0 && invigilators.every((i: any) => i.hasSubmittedRequirements);
		})
		.catch(() => false);

	// Empfänger-Kandidaten für die Prüfungsplanungs-Info (Auswahl im UI).
	const examPlanningMailRecipients = backendRequest(gql`
		query {
			examPlanningMailRecipients {
				category
				teacher {
					id
					shortname
					fullname
					email
					fk
					isLBA
				}
				exams {
					ancode
					module
					meansHint
				}
			}
		}
	`)
		.then((d) => d.examPlanningMailRecipients ?? [])
		.catch(() => [] as any[]);

	// Vorgeschlagene Rückmeldefrist (Planentwurf, Aufsichts-Anforderungen).
	const defaultFeedbackDate = backendRequest(gql`
		query {
			defaultEmailFeedbackDate
		}
	`)
		.then((d) => (d.defaultEmailFeedbackDate as string) ?? null)
		.catch(() => null as string | null);

	return {
		conditionsDone,
		allRequirementsPresent,
		examPlanningMailRecipients,
		defaultFeedbackDate
	};
};
