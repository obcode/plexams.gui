<script lang="ts">
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	// Eine ZPA↔Primuss-Zuordnung als Zeile. `exam` trägt zusätzlich `.level`.
	// Aktionen (add/remove) liefern das aktualisierte ConnectedExam,
	// das per onupdated-Callback nach oben gereicht und im State ersetzt wird.
	import { LEVEL, warningsOf } from '#lib/exam/connected.js';
	import WriteButton from '#lib/WriteButton.svelte';

	let {
		exam,
		primussByProgram = {},
		onupdated
	}: {
		exam: any;
		primussByProgram?: Record<string, { ancode: number; module: string; mainExamer: string }[]>;
		onupdated?: (updated: any) => void;
	} = $props();

	const programOptions = $derived(Object.keys(primussByProgram).sort((a, b) => a.localeCompare(b)));
	let addProgram = $state('');
	let addAncode: number | string = $state('');

	const lvl = $derived(LEVEL[exam.level]);
	const errs = $derived(warningsOf(exam, 'error'));
	const warns = $derived(warningsOf(exam, 'warning'));
	const infos = $derived(warningsOf(exam, 'info'));
	const connectedProgs = $derived(new Set((exam.primussExams ?? []).map((p: any) => p.program)));
	// Manually added mappings are removed (✕); ZPA ones are switched off ("trennen"),
	// as the next ZPA import would bring them back. A switched-off program can be
	// restored, which deletes the manual override.
	const addedProgs = $derived(new Set<string>(exam.addedPrograms ?? []));
	const disconnectedProgs: string[] = $derived(exam.disconnectedPrograms ?? []);

	// Orphaned exam of a joint program: the import rows it can be given back.
	const orphanCandidates = $derived(exam.jointOrphanCandidates ?? null);
	let adoptKey = $state('');
	$effect(() => {
		if (orphanCandidates?.length && !adoptKey) {
			const c = orphanCandidates[0];
			adoptKey = `${c.program}/${c.primussAncode}`;
		}
	});
	const adoptChoice = $derived(
		orphanCandidates?.find((c: any) => `${c.program}/${c.primussAncode}` === adoptKey) ?? null
	);
	function adopt() {
		if (!adoptChoice) return;
		call('adoptJointExam', {
			program: adoptChoice.program,
			primussAncode: adoptChoice.primussAncode
		});
	}

	let editing = $state(false);
	let busy = $state(false);
	let actionError = $state('');

	function startEdit() {
		actionError = '';
		editing = true;
	}

	async function call(path: string, body: any) {
		if (busy) return;
		busy = true;
		actionError = '';
		try {
			const res = await fetch(`/api/primuss/${path}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ zpaAncode: exam.zpaExam.ancode, ...body })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				actionError = result?.error || httpErrorMessage(res.status);
				return;
			}
			onupdated?.(result[path]);
		} catch (e) {
			actionError = clientErrorMessage(e);
		} finally {
			busy = false;
		}
	}

	const add = (program: string, primussAncode: number) =>
		call('addPrimussAncode', { program, primussAncode });
	const remove = (program: string) => call('removePrimussAncode', { program });
	const disconnect = (program: string) => call('disconnectPrimussAncode', { program });
	async function manualAdd() {
		if (!addProgram || !addAncode) return;
		await add(addProgram, Number(addAncode));
		if (!actionError) {
			addProgram = '';
			addAncode = '';
		}
	}
</script>

<div
	class="grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg border border-l-4 border-base-200 {lvl.border} {lvl.tint} p-3 md:grid-cols-2"
>
	<!-- ZPA (Grundlage) -->
	<div class="flex gap-2">
		<span class="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full {lvl.dot}" title={exam.level}
		></span>
		<div class="min-w-0">
			<div class="flex flex-wrap items-baseline gap-x-2">
				<span
					class="font-mono text-lg font-semibold tabular-nums"
					class:text-warning={exam.zpaExam.ancode >= 1000}
					title={exam.zpaExam.ancode >= 1000 ? 'Ancode ≥ 1000' : ''}
				>
					{exam.zpaExam.ancode}
				</span>
				<span class="font-medium">{exam.zpaExam.module}</span>
			</div>
			<div class="text-sm text-base-content/70">{exam.zpaExam.mainExamer}</div>
			{#if (exam.zpaExam.groups ?? []).length}
				<div class="mt-1 flex flex-wrap gap-1">
					{#each exam.zpaExam.groups as group}
						<span class="badge badge-ghost badge-xs">{group}</span>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Primuss (Anmeldedaten, vom Server zugeordnet) -->
	<div class="flex min-w-0 flex-col gap-1">
		<div class="flex items-start justify-between gap-2">
			<div class="flex min-w-0 flex-col gap-1">
				{#each exam.primussExams ?? [] as p}
					<div class="flex flex-wrap items-center gap-x-2 text-sm">
						<span class="badge badge-neutral badge-sm">{p.program}</span>
						<span class="font-mono tabular-nums text-base-content/50">{p.ancode}</span>
						{#if editing}
							{#if addedProgs.has(p.program)}
								<WriteButton
									class="btn btn-ghost btn-xs text-error"
									disabled={busy}
									title="Zuordnung {p.program}/{p.ancode} entfernen"
									onclick={() => remove(p.program)}
								>
									✕
								</WriteButton>
							{:else}
								<WriteButton
									class="btn btn-ghost btn-xs text-error"
									disabled={busy}
									title="Zuordnung {p.program}/{p.ancode} trennen. Sie kommt aus dem ZPA und wird deshalb nicht gelöscht, sondern hier abgeschaltet — auch nach dem nächsten ZPA-Import. Mit „↺ wiederherstellen“ rückgängig zu machen."
									onclick={() => disconnect(p.program)}
								>
									✕
								</WriteButton>
								<span
									class="badge badge-ghost badge-xs"
									title="Diese Zuordnung kommt aus dem ZPA. ✕ trennt sie; mit „＋ hinzufügen“ eine andere {p.program}-Prüfung zuordnen — die ersetzt sie."
								>
									aus ZPA
								</span>
							{/if}
						{/if}
						<span>{p.module}</span>
						<span class="text-base-content/50">· {p.mainExamer}</span>
					</div>
				{:else}
					<div class="text-sm font-medium text-error">— keine Primuss-Prüfung zugeordnet</div>
				{/each}
				{#each disconnectedProgs as program}
					<div class="flex flex-wrap items-center gap-x-2 text-sm text-base-content/50">
						<span class="badge badge-ghost badge-sm">{program}</span>
						<span
							title="Die Zuordnung aus dem ZPA ist für {program} abgeschaltet; Anmeldungen aus {program} zählen nicht für diese Prüfung."
						>
							getrennt
						</span>
						{#if editing}
							<WriteButton
								class="btn btn-ghost btn-xs"
								disabled={busy}
								title="Die Zuordnung aus dem ZPA für {program} wieder einschalten"
								onclick={() => remove(program)}
							>
								↺ wiederherstellen
							</WriteButton>
						{/if}
					</div>
				{/each}
			</div>

			<!-- Zeilen-Aktionen -->
			<div class="flex shrink-0 items-center gap-1">
				{#if busy}<span class="loading loading-spinner loading-xs"></span>{/if}
				<button
					class="btn btn-ghost btn-xs"
					class:btn-active={editing}
					onclick={() => (editing ? (editing = false) : startEdit())}
				>
					{editing ? 'fertig' : '✎ bearbeiten'}
				</button>
			</div>
		</div>

		{#if (exam.otherPrimussExams ?? []).length}
			<div class="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-base-content/50">
				<span>gleiche Nummer auch in:</span>
				{#each exam.otherPrimussExams as o}
					<span class="badge badge-outline badge-xs">{o.program}/{o.ancode}</span>
					{#if editing && !connectedProgs.has(o.program)}
						<WriteButton
							class="btn btn-ghost btn-xs"
							disabled={busy}
							title="{o.program}/{o.ancode} hinzufügen"
							onclick={() => add(o.program, o.ancode)}
						>
							＋
						</WriteButton>
					{/if}
				{/each}
			</div>
		{/if}

		{#if editing}
			<!-- beliebiges Primuss-Exam zuordnen (Auswahl aus den Primuss-Daten) -->
			<div class="mt-1 flex flex-wrap items-center gap-1">
				<select
					class="select select-bordered select-xs w-24"
					bind:value={addProgram}
					onchange={() => (addAncode = '')}
				>
					<option value="">Studiengang</option>
					{#each programOptions as p}
						<option value={p}>{p}</option>
					{/each}
				</select>
				<select
					class="select select-bordered select-xs w-72"
					bind:value={addAncode}
					disabled={!addProgram}
				>
					<option value="">Ancode wählen …</option>
					{#each primussByProgram[addProgram] ?? [] as e}
						<option value={e.ancode}>{e.ancode} — {e.module} ({e.mainExamer})</option>
					{/each}
				</select>
				<WriteButton
					class="btn btn-xs"
					disabled={busy || !addProgram || !addAncode}
					onclick={manualAdd}
				>
					＋ hinzufügen
				</WriteButton>
			</div>
		{/if}
	</div>

	{#if orphanCandidates}
		<!-- verwaiste Prüfung eines gemeinsamen Studiengangs wieder an ihre Import-Zeile hängen -->
		<div class="flex flex-wrap items-center gap-2 text-sm md:col-span-2">
			{#if orphanCandidates.length}
				<span>Gehört zu Zeile:</span>
				<select class="select select-bordered select-xs w-full sm:w-[30rem]" bind:value={adoptKey}>
					{#each orphanCandidates as c}
						<option value="{c.program}/{c.primussAncode}">
							{c.program} Nr {c.primussAncode} — {c.module} ({c.mainExamer}){c.ancode != null &&
							c.ancode !== exam.zpaExam.ancode
								? ` · derzeit ${c.ancode}`
								: ''}
						</option>
					{/each}
				</select>
				<WriteButton class="btn btn-xs" disabled={busy || !adoptChoice} onclick={adopt}>
					Mit Import-Zeile verbinden
				</WriteButton>
				{#if adoptChoice?.ancode != null && adoptChoice.ancode !== exam.zpaExam.ancode}
					<span class="text-xs text-base-content/60">
						{adoptChoice.ancode} wird dabei gelöscht; {exam.zpaExam.ancode} behält Ancode und Termin und
						übernimmt Modul und Prüfende aus dem Import.
					</span>
				{/if}
			{:else}
				<span class="text-base-content/60">
					Im Import der gemeinsamen Studiengänge gibt es keine passende Zeile. Erst die Datei des
					Studiengangs importieren.
				</span>
			{/if}
		</div>
	{/if}

	{#if actionError}
		<div class="alert alert-error py-1.5 text-sm md:col-span-2"><span>{actionError}</span></div>
	{/if}

	<!-- echte Probleme prominent, über die volle Breite -->
	{#if errs.length || warns.length}
		<div class="flex flex-col gap-1 md:col-span-2">
			{#each [...errs, ...warns] as w}
				<div
					class="alert {w.level === 'error'
						? 'alert-error'
						: 'alert-warning'} flex-wrap gap-2 py-1.5 text-sm"
				>
					<span>{w.message}</span>
					{#if w.program && w.ancode != null && !connectedProgs.has(w.program)}
						<WriteButton
							class="btn btn-xs"
							disabled={busy}
							onclick={() => add(w.program, w.ancode)}
						>
							＋ {w.program}/{w.ancode} hinzufügen
						</WriteButton>
					{/if}
				</div>
			{/each}
		</div>
	{/if}

	<!-- Hinweise (Schreibweise etc.) dezent & ausklappbar -->
	{#if infos.length}
		<details class="md:col-span-2">
			<summary
				class="cursor-pointer list-none text-xs text-base-content/50 hover:text-base-content/70"
			>
				ℹ {infos.length} Hinweis{infos.length === 1 ? '' : 'e'} (Schreibweise, nicht gefunden …)
			</summary>
			<ul
				class="mt-1 ml-1 flex list-inside list-disc flex-col gap-0.5 text-xs text-base-content/50"
			>
				{#each infos as w}
					<li class="flex flex-wrap items-center gap-2">
						<span>{w.message}</span>
						{#if w.program && w.ancode != null && !connectedProgs.has(w.program)}
							<WriteButton
								class="btn btn-ghost btn-xs"
								disabled={busy}
								title="{w.program}/{w.ancode} hinzufügen"
								onclick={() => add(w.program, w.ancode)}
							>
								＋ hinzufügen
							</WriteButton>
						{/if}
					</li>
				{/each}
			</ul>
		</details>
	{/if}
</div>
