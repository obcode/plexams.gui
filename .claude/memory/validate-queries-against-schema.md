---
name: validate-queries-against-schema
description: Before pushing a changed gql query, validate it against the backend schema; svelte-check does not, and a wrong field breaks the whole page (2026-12-02)
metadata:
  type: feedback
---

`pnpm check` does not look inside the `gql\`…\`` strings. On 2026-12-02 the list
page `/exam/assembledExams` asked `plannedExams` for `duplicateRegs` (a field that
only existed on `AssembledExam`); the backend rejected the whole query and the page
showed "Da ist etwas schiefgegangen" in production.

**Why:** the page's query is on `plannedExams`, not `assembledExams`, although the
route is called assembledExams; and with a hand-edited `schema.graphql` nothing
compares the query to the real schema.

**How to apply:** after changing a query, parse it and run graphql-js `validate`
against the backend's `graph/*.graphqls` (buildASTSchema with `assumeValidSDL`,
prepend `scalar Time`/`Upload`/`Any`/`Map`; replace `${…FIELDS}` interpolations by a
field and other `${…}` by `1`). The same check against all of `src/routes` found
four pre-existing invalid queries: `plan/exams/+page.server.ts`
(`ZPAExamWithConstraints.studentRegsCount`), `api/plan/examsAt`, `api/plan/roomsAt`,
`api/plan/slotWithNTAs` — not yet looked at.
