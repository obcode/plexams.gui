<script>
	import { goto, refreshAll } from '$app/navigation';
	import { page } from '$app/state';
	import { csvDownloadUrl } from '#lib/download/downloads.js';
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import WriteButton from '#lib/WriteButton.svelte';
	import {
		CHANGE_KINDS,
		countByKind,
		dayShift,
		dayShiftLabel,
		filterChanges,
		formatWhen,
		scopeLabel
	} from '#lib/zpa/planChanges.js';

	let { data } = $props();

	/** @typedef {import('#lib/zpa/planChanges.js').ChangeKind} ChangeKind */
	/** @typedef {import('#lib/zpa/planChanges.js').PlanChange} PlanChange */

	/** @type {any[]} */
	let uploads = $derived(data.uploads ?? []);
	/** @type {any} */
	let result = $derived(data.result);
	/** @type {PlanChange[]} */
	let changes = $derived(result?.changes ?? []);
	let counts = $derived(countByKind(changes));

	/** @type {ChangeKind[]} */
	const KIND_ORDER = ['MOVED', 'ADDED', 'REMOVED', 'ROOMS'];
	let kinds = $state(/** @type {Set<ChangeKind>} */ (new Set()));
	let search = $state('');
	let shown = $derived(filterChanges(changes, kinds, search));

	/** @param {ChangeKind} kind */
	function toggleKind(kind) {
		const next = new Set(kinds);
		if (next.has(kind)) next.delete(kind);
		else next.add(kind);
		kinds = next;
	}

	/** @param {any} u */
	function uploadLabel(u) {
		return `${formatWhen(u.uploadedAt)} · ${scopeLabel(u.scope)} · ${u.exams} Prüfungen${u.user ? ` · ${u.user}` : ''}`;
	}

	/** @param {Event} e */
	function chooseBase(e) {
		const id = /** @type {HTMLSelectElement} */ (e.currentTarget).value;
		const url = new URL(page.url.href);
		url.searchParams.set('upload', id);
		goto(url, { reset: false });
	}

	let csvHref = $derived(
		result ? `${csvDownloadUrl('zpa-plan-changes')}?upload=${result.base.id}` : ''
	);

	let recordBusy = $state(false);
	let recordError = $state('');
	async function recordFromZPA() {
		recordBusy = true;
		recordError = '';
		try {
			const res = await fetch('/api/zpaexams/recordPlanFromZPA', { method: 'POST' });
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				recordError = d?.error || httpErrorMessage(res.status);
				return;
			}
			const url = new URL(page.url.href);
			url.searchParams.set('upload', String(d.recordZPAPlanFromZPA.id));
			await goto(url, { reset: false });
			await refreshAll();
		} catch (e) {
			recordError = clientErrorMessage(e);
		} finally {
			recordBusy = false;
		}
	}
</script>

<div class="mx-auto flex max-w-6xl flex-col gap-6">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<h1 class="text-2xl font-bold">Änderungen seit ZPA-Upload</h1>
			<p class="mt-1 max-w-3xl text-sm text-base-content/60">
				Was sich im Terminplan geändert hat, seit er ins ZPA hochgeladen wurde: verschobene
				Prüfungen, neu eingeplante und aus dem Plan genommene. Verglichen wird mit dem Stand, den
				ein Upload jetzt senden würde. Die Liste hilft bei der Abstimmung mit den
				Prüfungsplaner:innen der anderen Fakultäten; als CSV lässt sie sich weitergeben.
			</p>
		</div>
		{#if result}
			<a class="btn btn-sm btn-outline" href={csvHref}>⬇️ Als CSV</a>
		{/if}
	</div>

	{#if data.loadError}
		<div class="alert alert-error">
			<span>Die Änderungen konnten nicht geladen werden: {data.loadError}</span>
		</div>
	{:else if !result}
		<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-6">
			<p>
				Es ist noch kein ZPA-Upload gespeichert, gegen den verglichen werden könnte. Ab jetzt merkt
				sich plexams bei jedem Upload unter „ZPA-Import &amp; Veröffentlichung“ den hochgeladenen
				Stand.
			</p>
			<p class="text-sm text-base-content/70">
				Wurde der vorläufige Plan schon vorher hochgeladen, lässt sich der Stand, der jetzt im ZPA
				steht, als Vergleichsbasis übernehmen. Das sollte geschehen, bevor erneut hochgeladen wird —
				danach steht im ZPA ja der neue Stand.
			</p>
			<div>
				<WriteButton class="btn btn-sm btn-primary" disabled={recordBusy} onclick={recordFromZPA}>
					{#if recordBusy}<span class="loading loading-xs loading-spinner"></span>{/if}
					Stand aus dem ZPA als Vergleichsbasis übernehmen
				</WriteButton>
			</div>
			{#if recordError}
				<div class="alert alert-error"><span>{recordError}</span></div>
			{/if}
		</div>
	{:else}
		<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-4">
			<label class="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-2">
				<span class="font-medium">Verglichen mit dem Upload vom</span>
				<select class="select w-full select-sm sm:w-auto" onchange={chooseBase}>
					{#each uploads as u (u.id)}
						<option value={u.id} selected={u.id === result.base.id}>{uploadLabel(u)}</option>
					{/each}
				</select>
			</label>
			{#if result.base.scope === 'zpa'}
				<p class="text-xs text-base-content/60">
					Diese Vergleichsbasis wurde nachträglich aus dem ZPA übernommen, nicht beim Upload
					gespeichert.
				</p>
			{/if}
			{#if !result.base.withRooms}
				<p class="text-xs text-base-content/60">
					Dieser Upload enthielt keine Räume, deshalb werden nur Termine verglichen.
				</p>
			{/if}
		</div>

		<div class="flex flex-wrap items-center gap-2">
			{#each KIND_ORDER as kind (kind)}
				{#if counts[kind] > 0 || kind !== 'ROOMS'}
					<button
						type="button"
						class="btn btn-sm {kinds.has(kind) ? 'btn-active' : 'btn-ghost'}"
						aria-pressed={kinds.has(kind)}
						onclick={() => toggleKind(kind)}
					>
						<span class="badge badge-sm {CHANGE_KINDS[kind].badge}">{counts[kind]}</span>
						{CHANGE_KINDS[kind].label}
					</button>
				{/if}
			{/each}
			<input
				class="input input-sm w-full sm:ml-auto sm:w-72"
				type="search"
				placeholder="Ancode, Modul, Prüfende, Studiengang …"
				bind:value={search}
			/>
		</div>

		{#if changes.length === 0}
			<div
				class="rounded-lg border border-base-300 bg-base-100 p-6 text-center text-base-content/60"
			>
				Seit diesem Upload hat sich nichts geändert.
			</div>
		{:else if shown.length === 0}
			<div
				class="rounded-lg border border-base-300 bg-base-100 p-6 text-center text-base-content/60"
			>
				Keine Änderung passt zum Filter.
			</div>
		{:else}
			<div class="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
				<table class="table table-sm">
					<thead>
						<tr>
							<th>Änderung</th>
							<th>Prüfung</th>
							<th>Studiengänge</th>
							<th>im Upload</th>
							<th>jetzt</th>
							{#if result.base.withRooms}<th>Räume</th>{/if}
						</tr>
					</thead>
					<tbody>
						{#each shown as c (c.ancode)}
							{@const shift = dayShift(c.before, c.after)}
							<tr>
								<td>
									<span class="badge badge-sm whitespace-nowrap {CHANGE_KINDS[c.kind].badge}">
										{CHANGE_KINDS[c.kind].label}
									</span>
								</td>
								<td>
									<span class="font-medium">{c.ancode}. {c.module || '–'}</span>
									<div class="text-xs text-base-content/60">{c.mainExamer}</div>
								</td>
								<td class="text-xs">{c.programs.join(', ')}</td>
								<td class="whitespace-nowrap tabular-nums" class:line-through={c.kind === 'MOVED'}>
									{formatWhen(c.before)}
								</td>
								<td class="whitespace-nowrap tabular-nums">
									{formatWhen(c.after)}
									{#if c.kind === 'MOVED'}
										<div class="text-xs text-base-content/60">{dayShiftLabel(shift)}</div>
									{/if}
								</td>
								{#if result.base.withRooms}
									<td class="text-xs">
										{#if c.kind === 'ROOMS' || c.kind === 'MOVED'}
											<span class="line-through">{c.roomsBefore.join(', ')}</span>
											→ {c.roomsAfter.join(', ')}
										{:else}
											{(c.after ? c.roomsAfter : c.roomsBefore).join(', ')}
										{/if}
									</td>
								{/if}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}
</div>
