---
name: required-invigilators
description: "GUI side of the constraint requiredInvigilators: modal box 'Feste Aufsichten', list badges, 'Vorgabe' badge in the invigilation plan (2026-12-28)"
metadata:
  type: project
---

Backend: [[go/required-invigilators]]. GUI since 2026-12-28:

- `ConstraintsModal.svelte`: box "Feste Aufsichten". The options come from
  `invigilatorsWithReq` (only people who invigilate this semester, the backend refuses the
  others), the names from `teachers`, so someone who dropped out still shows with a name and
  can be removed. Sent with every save, because `addConstraints` replaces the whole record.
- Badge "👁 name" in the examsToPlan list; counts for the "mit Constraints" filter.
- Invigilation plan: badge "👁 Vorgabe" (`RoomWithInvigilator.required`) where an assigned
  person is required by an exam in that room. Not the same as "🔒 fixiert": there is no
  pre-planned record behind it, so there is nothing to remove on that page.

The queries fail as a whole against a backend without the fields: deploy the backend first,
as with [[ignore-joint-slots]].
