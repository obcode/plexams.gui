// The EXaHM/SEB phase page shows the same report twice over: live at the end of a
// run (subscription) and again when the page is opened later (the backend keeps the
// last run). Both ask for the same fields, so the selection lives here once.

/** Selection set on ExamScheduleReport for the EXaHM/SEB phase page. */
export const EXAM_ROOMS_PHASE_REPORT_FIELDS = `
	units
	fixed
	placed
	unplaced
	unplacedAncodes
	exahmNtaAncodes
	unplacedReasons {
		ancode
		reason
		module
		mainExamer
	}
	hardViolations
	cost
	iterations
	seed
	stoppedEarly
	written
	roomsPhase {
		reductionPercent
		rbauSebSeats
		borrowSeats
		roomsSaved
		assumptions
		warnings
		slots {
			starttime
			tbauUsable
			tbauUsed
			exahmUsed
			sebTbauUsed
			rbauUsed
			reserveUsed
			rooms {
				name
				seats
				usableSeats
				exahm
				seb
				used
				reserveUsed
				exams {
					ancode
					seats
				}
			}
			exams {
				ancode
				module
				mainExamer
				kind
				seats
				fixed
				carriedOver
				roomsFrom
				roomsUntil
				rbauSeats
				reserveSeats
				rooms {
					room
					seats
				}
			}
		}
	}
`;

/**
 * When and by whom a kept run was started, as it is shown above its report:
 * "Mo., 7.12.2026, 09:12 von Erika Musterfrau". The name is left out when the
 * backend does not know it.
 *
 * @param {{ finishedAt: string, startedBy?: string | null }} run
 */
export function keptRunLabel(run) {
	const when = new Date(run.finishedAt).toLocaleString('de-DE', {
		weekday: 'short',
		day: 'numeric',
		month: 'numeric',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
	return run.startedBy ? `${when} von ${run.startedBy}` : when;
}
