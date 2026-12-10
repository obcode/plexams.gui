---
name: exam-schedule-generation
description: Where the automatic exam-schedule generator lives (/plan/exams/generate) and how its subscription/report/gate map to the backend
metadata:
  node_type: memory
  type: project
  originSessionId: c5f57170-c127-4286-8376-33501b96ade2
---

Zweistufig (beide unter Terminplanung, Phase 1):

**Phase A — /plan/exams/roomsphase** (Nav „🏗️ EXaHM/SEB in T-Bau (Phase A)"): Subscription `generateExamRoomsPhase(dryRun, seed, iterations)` (gleiche LogLine/ExamScheduleReport-Mechanik; examReport.unplacedAncodes = SEB-Prüfungen, die nicht in den T-Bau passten). Danach fixieren: `fixExamRoomsPhase` (Int! = Anzahl) / `unfixExamRoomsPhase` (Boolean!, lässt manuelles Locked unangetastet) via /api-Proxies. Setzt Planning-State `exahmSebPlanned`/`exahmSebFixed` (Phase 1). `PlanEntry.phaseFixed` (Boolean!) unterscheidet in der Plan-Ansicht die Raumphasen-Fixierung (🏗️) vom manuellen Locked (🔒) — beide unabhängig in `SlotExam.svelte`; Grid-Datenquelle ist `/api/slot/examsInSlot` (dort + im /plan/exams-Load abgefragt).

**Phase B — /plan/exams/generate** (Nav „✨ Terminplan generieren"): der eigentliche Terminplan; respektiert PhaseFixed automatisch.

- **Subscription** `generateExamSchedule(dryRun: Boolean!, seed: Int, iterations: Int): LogLine!` — gleiche WS-/LogLine-Mechanik wie `assignInvigilations` (siehe `/plan/invigilation/generate`), aber PROGRESS kommt als **Text** (kein `progress`-Objekt) und die RESULT-Zeile trägt **`examReport`** (statt `report`). Zwei Aktionen: „Probelauf" = `dryRun:true` (schreibt nichts, liefert trotzdem `examReport`), „Generieren & schreiben" = `dryRun:false`.
- **Gate**: Steht `EXAMS` in `planningState.blockedAreas` (gesetzt, sobald `draftSent`/`examPlanPublished` gehakt sind, PlanningGate-Enum EXAMS), ist der Schreib-Button gesperrt, Probelauf bleibt erlaubt. Startseiten-Label in `AREA_LABEL` (src/routes/+page.svelte).
- **`examReport` (ExamScheduleReport)**: Qualitäts-Panel — units/placed/fixed/unplaced/unplacedAncodes, hardViolations (soll 0), cost + costByConstraint, iterations/stoppedEarly/written, diagnostics (adjacent/sameDay/nextDay/… inkl. studentsWithAdjacent/studentsWithSameDay, Slot-Auslastung).
- **Read-only Constraints**: Query `examScheduleConstraints { name title description kind weight tier }`, nach `tier` sortiert, nur Anzeige.
- **Konflikt-Loop** (Komponente `src/lib/exam/ExamConflictsPanel.svelte`): Quelle nach einem Lauf `examReport.conflicts` (auch Probelauf), sonst `examScheduleConflicts` aus dem Load. Konflikt-Felder: `ancode/module/mainExamer/groups/isRepeaterExam` je Prüfung, `slot1/slot2 { dayNumber slotNumber starttime }`, `studentCount`, `proximity` (nur SAME_SLOT/ADJACENT/SAME_DAY — kein NEXT_DAY; Folgetag nur im Qualitäts-Panel), `canShareSlot`, `infoOnly` (beide extern → eigener Info-Abschnitt, nichts änderbar), `affectedStudents { mtknr name program group autoAccepted decision accepted }`. **Bewertung ist per-Studierendem** (kein Pair-Rating mehr): `setStudentConflictDecision(a,b,mtknr, decision: ACCEPT|VETO)` / `removeStudentConflictDecision`; Enum `ConflictDecision {ACCEPT,VETO}`. `autoAccepted` (Wiederholer) = automatisch akzeptiert, per VETO aufhebbar; `accepted` = effektiv (ACCEPT oder auto-ohne-Veto). Alle: `studentConflictDecisions { ancode1 ancode2 mtknr decision }`. canShareSlot (Parallelsektionen, nur bei Fehlanmeldung sinnvoll) via `canShareSlotSuggestions`→`setExamsCanShareSlot`, Liste `examsCanShareSlot`, `removeExamsCanShareSlot`. API-Proxies unter /api/. Diff (weg/geblieben/neu) vergleicht die Konfliktliste vor/nach dem Schreiblauf im Client (optimistischer Patch, da examReport-Snapshot).
- Planning-State-Punkt `examScheduleGenerated` (Phase 1) wird beim Schreiben automatisch gesetzt und erscheint backend-getrieben auf der Startseite.

**Update 2026-12-04 — Phase A shows what it decided.** `/plan/exams/roomsphase` now selects
`examReport.roomsPhase` and renders it with `src/lib/exam/ExamRoomsPhaseDetail.svelte`: the
run's assumptions, then one card per start time (exams with kind, seats, T-Bau rooms and
R-Bau overflow; room chips "used of usable (seats)"), plus booked-but-unused start times.
`unplaced` no longer means "SEB that did not fit the T-Bau" — since the backend's shared
T-Bau pool any exam can be unplaced and SEB overflow is reported per start time instead.
The T-Bau reduction (`tbauReductionPercent`, `TBAU_CAPACITY_FIELDS`) sits in ONE
`GenerationConfigFields` instance together with `examTbauFill`: two instances on a page
each write back the other's value as it was when the page loaded. The input field is
optional in `GenerationConfigInput`; `toGenerationConfigInput` sends `null` when the loaded
config has no value, so the backend keeps what is stored.
Fixed on both generate pages: `hardViolations` is a list — `r.hardViolations > 0` was never
true, so the alert never showed.
Browser check against a local backend: open the page as `http://localhost:5173`, not
`127.0.0.1` — the backend's websocket origin check only allows `localhost`, and the
subscription otherwise fails with a 400 that looks like a dropped connection.

**Update 2026-12-07 — the phase A result survives closing the tab.** The backend keeps the
report of the last run (dry or saved) and the load of `/plan/exams/roomsphase` asks for it:
`lastExamRoomsPhaseRun { finishedAt startedBy report { … } }`. The page starts with that
report and a note saying when and by whom the run was started (`keptRunLabel`), and that
hand-made changes since then are not in it; starting a run clears both. Subscription and
load share one selection set, `EXAM_ROOMS_PHASE_REPORT_FIELDS` in
`src/lib/exam/roomsPhaseRun.js` — add a report field there, not in the page. The kept report
never has `conflicts`/`resolvedConflicts` (the backend drops them), so do not ask for them
here. The fade-out keeps the old report in the DOM for ~400 ms after a new run starts; a
Playwright check that looks sooner still sees it. Phase B and the room run keep nothing yet.

**Update 2026-12-07 — a small SEB rest stays in the T-building.** New generation setting
`tbauBorrowSeats` ("Kleiner Überlauf bleibt im T-Bau (Plätze)", in `TBAU_CAPACITY_FIELDS`,
nullable in the input like `tbauReductionPercent`). The report says where it was used:
slot and room `reserveUsed`, exam `reserveSeats`. **`tbauUsed` and a room's `used` include
those seats**, so they may exceed `tbauUsable`/`usableSeats` without anything being wrong —
`ExamRoomsPhaseDetail` subtracts the reserve before it decides whether a badge or bar turns
red, and shows it as an info badge "+ n aus der Reserve" and "31/31 +1" under the room. A
report kept by an older backend has none of these fields in its data; the backend then
answers 0. The settings box on the page explains its fields by position ("zweites Feld",
"drittes Feld") — adding a field there means rewording that paragraph.

**Update 2026-12-08 — parallel sections.** New generation-config weight `examParallelSections`
(Feld „Parallelzüge zusammen" in `GENERATION_CONFIG` fields, `generationConfig.ts`); it is
optional in `GenerationConfigInput` (0/omitted = backend default 400). `examAttract` is now
only „Kleine Prüfungen zusammen". The solver lists a separate constraint `parallel-sections`
in `examScheduleConstraints`; the log line „Parallelzüge: x von n Paaren zur selben Zeit"
arrives as plain text. **`schema.graphql` was edited by hand** for this (backend not
reachable in that session) — reconcile with `pnpm run update-schema.graphql` next time the
backend runs.

**Update 2026-12-10 — moves and times.** `/plan/exams/generate` selects `examReport.moves`
and renders `src/lib/exam/ExamScheduleMoves.svelte` ("Terminänderungen gegenüber dem Plan
vor diesem Lauf", badges anderer Tag / gleicher Tag / neu eingeplant / nicht mehr
eingeplant), on dry runs too — Michael's wish: see the consequences of a new constraint
before saving. The detail page `/exam/assembledExams/[ancode]` loads `planEntries` for the
exam and its conflicts: time badge next to the title (with "(andere FK)" and 🔒), each
conflict with its time, red "selber Tag" when on the same Berlin day, count in the header.
Time helpers in `src/lib/exam/planTime.ts` (`formatPlanTime`, `onSameDay`, `moveKind`).
Browser check: click only after hydration (`waitUntil: 'networkidle'` + a short wait),
otherwise the Probelauf click is lost silently.

**Update 2026-12-10 — "Studiengänge festhalten".** Box `src/lib/exam/ProgramPinsBox.svelte`
on `/exam/external` (one toggle per joint program, count of our exams, "welche?" list),
data from `#lib/server/programPins.ts` (`loadProgramPins`, loaded separately so a failure
only hides the box), mutation via `/api/exam/setProgramPinned`. `/plan/exams/generate`
shows "Festgehalten: GS (8 Prüfungen)" under "nur verbessern" (`data.heldPrograms`).
Backend: [[terminplan-generator-design]] in plexams.go. Playwright: `uncheck()` on the toggle
reports "did not change its state" because it is disabled while the request runs — use
`click()` and wait.
