---
name: exam-means-page
description: /exam/examMeans „Hilfsmittel ↔ EXaHM/SEB" (2026-12-22) -- phase-0 page over the backend's examMeansCheck; mark/accept/inquiry; hints in the planning-info recipient list
metadata:
  type: project
---

Page `src/routes/(planner)/exam/examMeans` (nav „Vorbereitung", after ZPA-Import),
linked from checklist step `examMeansChecked`. Labels, badge colours and the filter live
in `#lib/exam/examMeans.ts` (tested); the comparison itself is the backend's.

- Actions per row: EXaHM / SEB / Papier → `/api/exam/setExamMeansMarking`; „Passt so …"
  with a required note → `/api/exam/acceptExamMeansCheck` (withdraw:
  `removeExamMeansCheckAcceptance`); „Nachfrage …" opens an `EmailSender` with
  `extraArgs { ancode }`, `repeatable`.
- An acceptance turns `stale` when aids or marking change; the row is open again and shows
  the old note in warning colour.
- `ExamPlanningInfoSender` shows „Hilfsmittel prüfen" per exam with `meansHint` and a
  warning above the list.
- Needs backend ≥ the release with `examMeansCheck`/`meansHint` -- the /email page query
  asks for `meansHint`, so deploy the backend first.
