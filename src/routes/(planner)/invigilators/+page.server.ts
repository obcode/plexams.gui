import { gql } from 'graphql-request';
import { backendRequest } from '#lib/server/backend.js';
import type { PageServerLoad } from './$types';

type PermanentNonInvigilator = {
	teacherID: number;
	name: string;
	reason: string;
	validFrom: string | null;
	validUntil: string | null;
};
type InvigilatorCandidate = { id: number; shortname: string; fullname: string };
type Teacher = InvigilatorCandidate & { fk: string };
type Semester = { id: string };

// A "real" semester like 2026-SS / 2025-WS, so the validity dropdowns only offer
// meaningful ones. The backend enforces the same shape; this also sorts them.
const SEM_RE = /^(\d{4})-(SS|WS)$/;
const semKey = (id: string) => {
	const m = SEM_RE.exec(id);
	if (!m) return -1;
	return Number(m[1]) * 10 + (m[2] === 'SS' ? 1 : 2);
};

export const load: PageServerLoad = async () => {
	const data = await backendRequest<{
		permanentNonInvigilators: PermanentNonInvigilator[];
		invigilatorCandidates: InvigilatorCandidate[];
		teachers: Teacher[];
		allSemesterNames: Semester[];
	}>(gql`
		query {
			permanentNonInvigilators {
				teacherID
				name
				reason
				validFrom
				validUntil
			}
			invigilatorCandidates {
				id
				shortname
				fullname
			}
			teachers(fromZPA: false) {
				id
				shortname
				fullname
				fk
			}
			allSemesterNames {
				id
			}
		}
	`);

	const candidates = (data.invigilatorCandidates ?? [])
		.slice()
		.sort((a, b) => a.shortname.localeCompare(b.shortname));
	// Everyone else, too: the ZPA may move a person out of FK07 (and thus out of the pool)
	// for a while, and the exemption has to hold when it moves them back.
	const candidateIds = new Set(candidates.map((t) => t.id));
	const others = (data.teachers ?? [])
		.filter((t) => !candidateIds.has(t.id))
		.sort((a, b) => a.shortname.localeCompare(b.shortname));
	const permanent = (data.permanentNonInvigilators ?? [])
		.slice()
		.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
	const semesters = (data.allSemesterNames ?? [])
		.map((s) => s.id)
		.filter((id) => SEM_RE.test(id))
		.sort((a, b) => semKey(b) - semKey(a)); // neuestes zuerst

	return { permanent, candidates, others, semesters };
};
