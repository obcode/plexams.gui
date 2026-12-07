---
name: ignore-joint-slots
description: "GUI side of the constraint ignoreJointSlots: modal box 'Gemeinsame Studiengänge', list and plan badges (2026-12-07)"
metadata:
  type: project
---

Backend: [[go/ignore-joint-slots]]. GUI since 2026-12-07:

- `ConstraintsModal.svelte`: box "Gemeinsame Studiengänge" with checkbox "reservierte
  Zeiten ignorieren". Shown for every exam, the modal does not know whether joint-program
  students are registered. Like the follower fields it is sent with every modal save,
  because `addConstraints` replaces the whole record; the inline toggles on examsToPlan
  ("nicht von mir", Ort/FK) drop it on purpose.
- Badge "ohne reserv. Zeiten" in the examsToPlan list (counts for the "mit Constraints"
  filter) and in the plan grid (`SlotExam.svelte`, with "Details").
- Queries selecting the field: examsToPlan, plan/exams, api/slot/examsAt.
- Glossary: explained inside the entry `gemeinsame-studiengaenge`.

Release order mattered: the three queries fail as a whole against a backend without the
field, so the backend release has to be deployed before the GUI is pushed.
