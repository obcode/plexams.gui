---
name: exam-follower-constraint
description: "GUI side of planWithoutRegs / sameTimeAndRoomAs: modal section, list badges, plan badge 'folgt X' (2026-11-30)"
metadata:
  type: project
---

Backend: [[go/exam-follower-constraint]]. GUI since 2026-11-30:

- `ConstraintsModal.svelte`: box "Prüfung ohne Anmeldungen" with checkbox
  "trotz 0 Anmeldungen planen" (disabled while a host is chosen) and a select
  "gleicher Termin und Raum wie" (only to-plan exams, not notPlannedByMe, not
  themselves followers). Both fields are sent with every modal save — the backend's
  `addConstraints` replaces the whole record, so a save without them would clear them.
  The inline toggles on examsToPlan ("nicht von mir", Ort/FK) replace the record on
  purpose and drop both fields; that is intended (notPlannedByMe excludes everything).
- examsToPlan list: badges `⇉ <host>` (click opens the host) and "trotz 0 Anm.";
  both count for the "mit Constraints" filter.
- Plan grid (`SlotExam.svelte`, visible with "Details"): badge "folgt <host>". Moving a
  follower is refused by the backend with a German message; no client-side guard.
- Queries selecting the fields: examsToPlan, plan/exams, api/slot/examsAt.
- Glossary entry `gleicher-termin-und-raum`.

## "Termin fixieren" in the same modal (2026-12-07)

`src/lib/exam/ExamFixTime.svelte` sits in `ConstraintsModal` above the constraints form and
sets or releases a fixed time for the exam (`/api/exam/fixExamTime`, `/api/exam/setExamLocked`).
It is NOT part of the form: every action saves at once, the modal stays open, and the page
patches `item.planEntry` through `onfixed`. A fix is a locked plan entry, not a constraint.

- The list badge reads `item.planEntry` (🔒 locked, 📌 time without lock) — taken from
  `zpaExamsToPlanWithConstraints.planEntry`, because an exam fixed before the exams are
  assembled is in no `plannedExams` yet. The old `slot`/`preplanned` pair only remains for a
  fixed pre-planned exam without a plan entry.
- The box is blocked (hint, no buttons) for what the backend refuses: `notPlannedByMe` and a
  follower (`sameTimeAndRoomAs`) — judged on the SAVED constraints, not the unsaved form.
- `fixedDay`/`fixedTime` have no input, but the modal now loads them and sends them back on
  save. They only arrive through the constraints CSV; before, any save erased them.
- `starttimeLabel` / `dayLabel` in `src/lib/exam/setExamTime.ts` format "Mo 25.01. 10:30".

