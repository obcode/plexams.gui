// Groups the editable email templates (/email/templates) by workflow phase, in the
// same order and with the same titles as the send page /email (emailGroups). Each
// entry also says which send action uses the template, because a template name
// like „assembledExamEmail" does not tell a planner which email it is.
//
// The backend owns the list of templates; this file only arranges it. A template
// missing here still shows up, under „Sonstige" — add it here when the backend
// gains a new one.

import { emailGroups } from './emails.js';

/**
 * @typedef {{ group: string, usedBy: string }} TemplateInfo
 * @typedef {{ id: string, title: string, note?: string }} TemplateGroup
 */

/** @type {Record<string, TemplateInfo>} */
export const templateInfo = {
	'exahmEmail.md.tmpl': {
		group: 'previousSemester',
		usedBy: 'E-Mails versenden → „EXaHM / SEB“, solange keine Abfrage im Portal offen ist'
	},
	'exahmPortalEmail.md.tmpl': {
		group: 'previousSemester',
		usedBy: 'E-Mails versenden → „EXaHM / SEB“, solange die Abfrage im Portal offen ist'
	},
	'examPlanningInfoEmail.md.tmpl': {
		group: 'constraints',
		usedBy: 'E-Mails versenden → „Prüfungsplanungs-Info“'
	},
	'assembledExamEmail.md.tmpl': {
		group: 'primuss',
		usedBy:
			'E-Mails versenden → „Primuss-Daten (alle)“ und Einzelversand „Primuss-Daten (eine Prüfung)“; nur für Prüfungen, die wir planen'
	},
	'unplannedExamEmail.md.tmpl': {
		group: 'primuss',
		usedBy:
			'E-Mails versenden → Einzelversand „Primuss-Daten (nicht geplant)“, an eine Adresse, die du selbst einträgst'
	},
	'handicapEmailRoomAlone.md.tmpl': {
		group: 'primuss',
		usedBy: 'E-Mails versenden → „NTA: eigener Raum“ (alle oder eine Person)'
	},
	'newNTAEmail.md.tmpl': {
		group: 'primuss',
		usedBy: 'NTA im Semester bzw. E-Mails versenden → Einzelversand „Neuer NTA“ an Prüfende'
	},
	'draftEmailZPA.md.tmpl': {
		group: 'planning',
		usedBy: 'E-Mails versenden → „Planentwurf“ (Text an die Prüfenden)'
	},
	'draftEmailFS.md.tmpl': {
		group: 'planning',
		usedBy: 'E-Mails versenden → „Planentwurf“ (eigene E-Mail an die Fachschaft)'
	},
	'publishedEmailExams.md.tmpl': {
		group: 'planning',
		usedBy: 'E-Mails versenden → „Veröffentlichte Termine“'
	},
	'roomRequestEmail.md.tmpl': {
		group: 'rooms',
		usedBy: 'Raum-Anfragen (Gebäudemanagement) → Versand der Anfrage'
	},
	'roomRequestChangesEmail.md.tmpl': {
		group: 'rooms',
		usedBy: 'Raum-Anfragen (Gebäudemanagement) → Versand der Änderungen'
	},
	'roomsSecretariatEmail.md.tmpl': {
		group: 'rooms',
		usedBy: 'E-Mails versenden → „Räume ans Sekretariat“'
	},
	'publishedRoomsPersonalEmail.md.tmpl': {
		group: 'rooms',
		usedBy: 'E-Mails versenden → „Veröffentlichte Räume“'
	},
	'kdpExahmEmail.md.tmpl': {
		group: 'rooms',
		usedBy: 'E-Mails versenden → „KDP / EXaHM“'
	},
	'invigilationEmail.md.tmpl': {
		group: 'invigilation',
		usedBy: 'E-Mails versenden → „Anforderungen für Aufsichten“'
	},
	'invigilationMissingEmail.md.tmpl': {
		group: 'invigilation',
		usedBy: 'E-Mails versenden → „Fehlende Anforderungen für Aufsichten“'
	},
	'publishedInvigilationPersonalEmail.md.tmpl': {
		group: 'invigilation',
		usedBy: 'E-Mails versenden → „Veröffentlichte Aufsichten“'
	},
	'invigilationsSecretariatEmail.md.tmpl': {
		group: 'invigilation',
		usedBy: 'E-Mails versenden → „Aufsichten ans Sekretariat“'
	},
	'lbaRepeaterEmail.md.tmpl': {
		group: 'invigilation',
		usedBy: 'E-Mails versenden → „LBA-Wiederholungsprüfungen“'
	},
	'handicapEmailPlanned.md.tmpl': {
		group: 'nta',
		usedBy: 'E-Mails versenden → „NTA: Räume mitteilen“'
	},
	'coverPageEmail.md.tmpl': {
		group: 'coverpages',
		usedBy: 'E-Mails versenden → „Deckblätter (alle)“ und E-Mail-Anhänge → Einzelversand'
	},
	'portalActivityEmail.md.tmpl': {
		group: 'automatic',
		usedBy: 'automatisch, an dich als Planer:in (Einstellung unter „Mein Account“)'
	},
	'autoSyncReport.md.tmpl': {
		group: 'automatic',
		usedBy: 'automatisch nach dem nächtlichen Abgleich mit ZPA und Anny'
	},
	'adminDigest.md.tmpl': {
		group: 'automatic',
		usedBy: 'automatisch, täglich an alle Admin-Accounts'
	}
};

/** @type {TemplateGroup[]} */
export const templateGroups = [
	...emailGroups.map((g) => ({ id: g.id, title: g.title })),
	{
		id: 'automatic',
		title: 'Automatisch',
		note: 'Diese E-Mails verschickt Plexams selbst, ohne dass du etwas anklickst.'
	},
	{ id: 'other', title: 'Sonstige' }
];

/**
 * Splits the templates into the phase groups, keeping the backend order inside a
 * group. Empty groups are dropped; unknown templates land in „Sonstige".
 * @template {{ name: string }} T
 * @param {T[]} templates
 * @returns {{ group: TemplateGroup, templates: (T & { usedBy?: string })[] }[]}
 */
export function groupTemplates(templates) {
	/** @type {Map<string, (T & { usedBy?: string })[]>} */
	const byGroup = new Map();
	for (const t of templates) {
		const info = templateInfo[t.name];
		const id = info?.group ?? 'other';
		if (!byGroup.has(id)) byGroup.set(id, []);
		byGroup.get(id)?.push({ ...t, usedBy: info?.usedBy });
	}
	return templateGroups
		.filter((g) => byGroup.has(g.id))
		.map((g) => ({ group: g, templates: byGroup.get(g.id) ?? [] }));
}
