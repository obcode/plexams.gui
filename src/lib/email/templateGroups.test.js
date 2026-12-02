import { describe, expect, it } from 'vitest';
import { groupTemplates, templateGroups, templateInfo } from './templateGroups.js';

describe('templateGroups', () => {
	it('maps every known template to an existing group', () => {
		const ids = new Set(templateGroups.map((g) => g.id));
		for (const [name, info] of Object.entries(templateInfo)) {
			expect(ids.has(info.group), name).toBe(true);
			expect(info.usedBy, name).not.toBe('');
		}
	});

	it('groups in workflow order and puts unknown templates under „Sonstige"', () => {
		const grouped = groupTemplates([
			{ name: 'coverPageEmail.md.tmpl' },
			{ name: 'brandNew.md.tmpl' },
			{ name: 'exahmEmail.md.tmpl' },
			{ name: 'draftEmailZPA.md.tmpl' }
		]);
		expect(grouped.map((g) => g.group.id)).toEqual([
			'previousSemester',
			'planning',
			'coverpages',
			'other'
		]);
		expect(grouped[0].templates[0].usedBy).toContain('EXaHM');
		expect(grouped[3].templates[0].usedBy).toBeUndefined();
	});
});
