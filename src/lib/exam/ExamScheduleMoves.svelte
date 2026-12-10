<script lang="ts">
	// Which exams a generation run moves compared to the plan saved before the run
	// (examReport.moves). Shown for dry runs too: that is the point — see what a change
	// does to the rest of the plan before anything is written.
	import { formatPlanTime, moveKind, type ScheduleMove } from './planTime';

	let { moves = [], written = false }: { moves?: ScheduleMove[]; written?: boolean } = $props();

	const kinds = $derived(moves.map(moveKind));
	const otherDay = $derived(kinds.filter((k) => k === 'otherDay').length);
	const sameDay = $derived(kinds.filter((k) => k === 'sameDay').length);
	const added = $derived(kinds.filter((k) => k === 'new').length);
	const unplaced = $derived(kinds.filter((k) => k === 'unplaced').length);

	const LABEL = {
		new: { text: 'neu eingeplant', cls: 'badge-info' },
		unplaced: { text: 'nicht mehr eingeplant', cls: 'badge-error' },
		sameDay: { text: 'gleicher Tag', cls: 'badge-ghost' },
		otherDay: { text: 'anderer Tag', cls: 'badge-warning' }
	} as const;
</script>

<div class="flex flex-col gap-2">
	<h3 class="font-semibold">
		Terminänderungen gegenüber dem Plan vor diesem Lauf ({moves.length})
	</h3>
	<p class="text-xs text-base-content/60">
		{#if written}
			Diese Prüfungen haben durch das Speichern einen anderen Termin bekommen.
		{:else}
			Würde dieser Probelauf gespeichert, bekämen diese Prüfungen einen anderen Termin. Noch ist
			nichts geändert.
		{/if}
		Prüfungen mit festem Termin bleiben immer, wo sie sind.
	</p>
	{#if moves.length === 0}
		<div class="alert py-2 text-sm">
			<span>Kein Termin ändert sich.</span>
		</div>
	{:else}
		<div class="flex flex-wrap gap-2 text-sm">
			{#if otherDay}<span class="badge badge-warning">{otherDay} an einem anderen Tag</span>{/if}
			{#if sameDay}<span class="badge badge-ghost">{sameDay} am selben Tag verschoben</span>{/if}
			{#if added}<span class="badge badge-info">{added} neu eingeplant</span>{/if}
			{#if unplaced}<span class="badge badge-error">{unplaced} nicht mehr eingeplant</span>{/if}
		</div>
		<div class="overflow-x-auto rounded-lg border border-base-300">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Ancode</th>
						<th>Modul / Prüfer:in</th>
						<th>bisher</th>
						<th>neu</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each moves as m, i (m.ancode)}
						<tr>
							<td class="tabular-nums">
								<a href="/exam/assembledExams/{m.ancode}" class="link link-hover font-medium">
									{m.ancode}
								</a>
							</td>
							<td class="text-base-content/70">
								{[m.module, m.mainExamer].filter(Boolean).join(' — ')}
							</td>
							<td class="whitespace-nowrap tabular-nums text-base-content/60">
								{formatPlanTime(m.from) || '–'}
							</td>
							<td class="whitespace-nowrap font-medium tabular-nums">
								{formatPlanTime(m.to) || '–'}
							</td>
							<td>
								<span class="badge badge-sm whitespace-nowrap {LABEL[kinds[i]].cls}">
									{LABEL[kinds[i]].text}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
