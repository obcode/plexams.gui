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
