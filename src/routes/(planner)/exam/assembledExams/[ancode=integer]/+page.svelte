<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { refreshAll } from '$app/navigation';
	import { checkStudentRegs } from '#lib/studentRegs/store.js';
	import LinkedTodos from '#lib/todo/LinkedTodos.svelte';
	import { formatPlanTime, onSameDay } from '#lib/exam/planTime.ts';

	let { data } = $props();

	let exam = $derived(data.assembledExam);
	/** @type {Record<number, { ancode: number, module: string, mainExamer: string }>} */
	let conflictExams = $derived(data.conflictExams ?? {});
	/** @type {Record<number, { starttime: string, external: boolean, locked: boolean }>} */
	let planTimes = $derived(data.planTimes ?? {});
	let ownTime = $derived(exam ? planTimes[exam.ancode] : undefined);
	/** @param {number} ancode */
	const sameDayAsOwn = (ancode) => onSameDay(ownTime?.starttime, planTimes[ancode]?.starttime);
	let sameDayCount = $derived(
		(exam?.conflicts ?? []).filter((/** @type {any} */ cf) => sameDayAsOwn(cf.ancode)).length
	);

	// Einzelne Primuss-Anmeldungen korrigieren (add/removeStudentReg).
	let busy = $state(false);
	let error = $state('');
	/** @type {Record<string, string>} Eingabe „neue mtknr" je Primuss-Prüfung */
	let addMtknr = $state({});

	/**
	 * @param {string} path
	 * @param {Record<string, unknown>} body
	 * @returns {Promise<boolean>}
	 */
	async function postReg(path, body) {
		busy = true;
		error = '';
		try {
			const res = await fetch(path, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				error = d?.error || httpErrorMessage(res.status);
				return false;
			}
			await refreshAll();
			checkStudentRegs();
			return true;
		} catch (e) {
			error = clientErrorMessage(e);
			return false;
		} finally {
			busy = false;
		}
	}

	/** @param {any} pe */
	async function addReg(pe) {
		const key = `${pe.exam.program}/${pe.exam.ancode}`;
		const mtknr = (addMtknr[key] ?? '').trim();
		if (!mtknr) return;
		const ok = await postReg('/api/primuss/addStudentReg', {
			program: pe.exam.program,
			ancode: pe.exam.ancode,
			mtknr
		});
		if (ok) addMtknr[key] = '';
	}

	/** @param {any} s */
	async function removeReg(s) {
		if (!confirm(`Anmeldung ${s.mtknr} (${s.name}) aus ${s.program} entfernen?`)) return;
		await postReg('/api/primuss/removeStudentReg', {
			program: s.program,
			ancode: s.primussAncode,
			mtknr: s.mtknr
		});
	}
	/** @type {{ mtknr: string, name: string, keptIn: string, removedFrom: string[] }[]} */
	let duplicates = $derived(exam?.duplicateRegs ?? []);
	// summed over the Primuss lists, for caches without studentRegsCount
	let listedCount = $derived(
		exam
			? exam.primussExams.reduce(
					(/** @type {number} */ sum, /** @type {any} */ pe) => sum + pe.studentRegs.length,
					0
				)
			: 0
	);
	// each student once (backend studentRegsCount); older caches lack it
	let studentCount = $derived(exam?.studentRegsCount ?? listedCount);
	let c = $derived(exam?.constraints);

	const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	/** @param {string} iso → „Mo, 06.07." */
	const day = (iso) => {
		const p = (iso ?? '').slice(0, 10);
		const [y, m, d] = p.split('-').map(Number);
		if (!y) return p;
		const dt = new Date(Date.UTC(y, m - 1, d));
		return `${WD[dt.getUTCDay()]}, ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.`;
	};
</script>

{#if exam}
	<div class="mx-2 mt-4 flex flex-col gap-4">
		<a href="/exam/assembledExams" class="link link-hover text-sm text-base-content/50">
			← alle aufbereiteten Prüfungen
		</a>

		{#if error}
			<div class="alert alert-error alert-sm">
				<span class="text-sm">{error}</span>
				<button class="btn btn-ghost btn-xs" onclick={() => (error = '')}>✕</button>
			</div>
		{/if}

		<!-- Kopf -->
		<div class="flex flex-col gap-2 rounded-lg border border-base-300 bg-base-100 p-4">
			<div class="flex flex-wrap items-baseline gap-x-3">
				<span class="font-mono text-2xl font-bold tabular-nums">{exam.ancode}</span>
				<span class="text-xl font-semibold">{exam.zpaExam.module}</span>
				{#if exam.zpaExam.isRepeaterExam}<span title="Wiederholungsprüfung">🔁</span>{/if}
				{#if ownTime}
					<span
						class="badge badge-lg badge-primary badge-outline gap-1 self-center tabular-nums"
						title={ownTime.external
							? 'Termin, den die andere Fakultät festgelegt hat'
							: 'Termin im aktuellen Prüfungsplan'}
					>
						📅 {formatPlanTime(ownTime.starttime)}
						{#if ownTime.external}<span class="text-xs font-normal">(andere FK)</span>{/if}
						{#if ownTime.locked}<span title="Termin fixiert">🔒</span>{/if}
					</span>
				{:else}
					<span class="badge badge-ghost self-center">noch kein Termin</span>
				{/if}
			</div>
			<div class="text-base-content/70">
				{exam.zpaExam.mainExamer} ·
				<span class="text-base-content/50">{exam.zpaExam.examTypeFull}</span>
				· <span class="tabular-nums">{exam.zpaExam.duration} min</span>
			</div>

			<div class="flex flex-wrap items-center gap-1">
				{#each exam.zpaExam.groups ?? [] as g}
					<span class="badge badge-ghost badge-xs">{g}</span>
				{/each}
				{#each exam.zpaExam.primussAncodes ?? [] as p}
					<span class="badge badge-outline badge-xs tabular-nums">{p.program}/{p.ancode}</span>
				{/each}
			</div>

			<div class="mt-1 flex flex-wrap items-center gap-1.5">
				{#if !data.notAssembled}
					<span class="badge badge-primary tabular-nums">{studentCount} Anmeldungen</span>
				{/if}
				{#if c?.notPlannedByMe}<span class="badge badge-neutral badge-sm">
						nicht von mir geplant
					</span>{/if}
				{#if c?.online}<span class="badge badge-info badge-sm">Online</span>{/if}
				{#if c?.roomConstraints?.exahm}<span class="badge badge-error badge-sm">EXaHM</span>{/if}
				{#if c?.roomConstraints?.seb}<span class="badge badge-warning badge-sm">SEB</span>{/if}
				{#if c?.roomConstraints?.lab}<span class="badge badge-neutral badge-sm">Labor</span>{/if}
				{#if c?.roomConstraints?.placesWithSocket}<span class="badge badge-sm">
						Steckdosen
					</span>{/if}
				{#if c?.roomConstraints?.preExamMinutes}<span
						class="badge badge-ghost badge-sm"
						title="verlängerter Vorlauf (ersetzt Standard 15 Min)"
					>
						Vorlauf {c.roomConstraints.preExamMinutes} Min
					</span>{/if}
				{#if c?.roomConstraints?.postExamMinutes}<span
						class="badge badge-ghost badge-sm"
						title="verlängerter Nachlauf (ersetzt Standard 15 Min)"
					>
						Nachlauf {c.roomConstraints.postExamMinutes} Min
					</span>{/if}
				{#if (c?.excludeDays ?? []).length}<span class="badge badge-ghost badge-sm">
						🚫 {c.excludeDays.map(day).join(', ')}
					</span>{/if}
				{#if (c?.possibleDays ?? []).length}<span class="badge badge-ghost badge-sm">
						nur {c.possibleDays.map(day).join(', ')}
					</span>{/if}
				{#if (c?.sameSlot ?? []).length}<span class="badge badge-ghost badge-sm">
						=Slot {c.sameSlot.join(', ')}
					</span>{/if}
			</div>
		</div>

		{#if data.notAssembled}
			<div class="alert alert-info">
				<span class="text-sm">
					Diese Prüfung ist noch nicht zusammengestellt — Anmeldungen, Konflikte und NTAs erscheinen
					nach „Prüfungen zusammenstellen".
				</span>
			</div>
		{/if}

		<LinkedTodos
			kind="EXAM"
			key={String(exam.ancode)}
			label="{exam.ancode}. {exam.zpaExam.module} ({exam.zpaExam.mainExamer})"
		/>

		<!-- Konflikte -->
		{#if (exam.conflicts ?? []).length}
			<div class="flex flex-col gap-1 rounded-lg border border-warning/40 bg-warning/5 p-3">
				<div class="flex flex-wrap items-center gap-2 text-sm font-medium">
					Konflikte ({exam.conflicts.length})
					{#if sameDayCount}
						<span class="badge badge-error badge-sm">{sameDayCount} am selben Tag</span>
					{/if}
				</div>
				<p class="text-xs text-base-content/60">
					Prüfungen, die Studierende dieser Prüfung ebenfalls schreiben, mit ihrem Termin im
					aktuellen Plan. Rot markiert sind die am selben Tag wie diese Prüfung.
				</p>
				{#each exam.conflicts as cf (cf.ancode)}
					{@const other = conflictExams[cf.ancode]}
					<div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
						<a
							href="/exam/assembledExams/{cf.ancode}"
							class="link link-hover flex min-w-0 items-baseline gap-2"
							title="zur Übersicht dieser Prüfung"
						>
							<span class="font-mono tabular-nums">{cf.ancode}</span>
							{#if other}<span class="font-medium">{other.module}</span>{/if}
						</a>
						{#if other?.mainExamer}
							<span class="text-base-content/60">{other.mainExamer}</span>
						{/if}
						{#if planTimes[cf.ancode]}
							<span
								class="badge badge-sm gap-1 tabular-nums {sameDayAsOwn(cf.ancode)
									? 'badge-error'
									: 'badge-ghost'}"
								title={sameDayAsOwn(cf.ancode)
									? 'am selben Tag wie diese Prüfung'
									: planTimes[cf.ancode].external
										? 'Termin, den die andere Fakultät festgelegt hat'
										: 'Termin im aktuellen Prüfungsplan'}
							>
								{formatPlanTime(planTimes[cf.ancode].starttime)}
								{#if planTimes[cf.ancode].external}(andere FK){/if}
								{#if sameDayAsOwn(cf.ancode)}· selber Tag{/if}
							</span>
						{:else}
							<span class="badge badge-ghost badge-sm text-base-content/50">kein Termin</span>
						{/if}
						<span class="badge badge-warning badge-sm tabular-nums">
							{cf.numberOfStuds} gemeinsam
						</span>
						{#each cf.primussAncodes ?? [] as p}
							<span class="badge badge-ghost badge-xs tabular-nums">
								{p.program}/{p.ancode} ({p.numberOfStuds})
							</span>
						{/each}
					</div>
				{/each}
			</div>
		{/if}

		{#if duplicates.length}
			<div class="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
				<div class="font-medium">
					{duplicates.length}
					{duplicates.length === 1 ? 'Person steht' : 'Personen stehen'} in mehreren Sammellisten
				</div>
				<p class="text-base-content/70">
					Sie zählen für diese Prüfung nur einmal und stehen unten nur in der Liste des
					Studiengangs, in dem sie eingeschrieben sind (sonst in der ersten). Ins ZPA gehen sie
					ebenfalls nur einmal.
				</p>
				<ul class="mt-1 flex flex-col gap-0.5">
					{#each duplicates as d (d.mtknr)}
						<li>
							{d.name}
							<span class="text-base-content/60">
								— steht bei {d.keptIn}, entfernt aus {d.removedFrom.join(', ')}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<!-- Anmeldungen je Studiengang -->
		<div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
			{#each exam.primussExams as pe}
				{@const ntaSet = new Set((pe.ntas ?? []).map((/** @type {any} */ n) => n.mtknr))}
				<div class="overflow-hidden rounded-lg border border-base-300 bg-base-100">
					<div class="flex items-center gap-2 border-b border-base-300 bg-base-200/50 px-3 py-2">
						<span class="badge badge-neutral badge-sm">{pe.exam.program}</span>
						{#if pe.withoutPrimussList}
							<span
								class="badge badge-outline badge-sm border-dashed"
								title="In diesem Studiengang eingeschrieben, angemeldet über die Sammelliste eines anderen Studiengangs. Plexams hat sie hierher verschoben; Primuss hat keine eigene Liste dafür."
							>
								ohne Primuss-Liste
							</span>
						{:else}
							<span class="truncate text-sm text-base-content/60" title={pe.exam.module}>
								{pe.exam.module}
							</span>
						{/if}
						<div class="flex-1"></div>
						{#if (pe.ntas ?? []).length}
							<span class="badge badge-info badge-sm tabular-nums">{pe.ntas.length} NTA</span>
						{/if}
						<span class="badge badge-ghost badge-sm tabular-nums">{pe.studentRegs.length}</span>
					</div>
					{#if pe.studentRegs.length}
						<ol class="flex flex-col">
							{#each pe.studentRegs as s, i}
								<li
									class="flex items-baseline gap-2 px-3 py-1 text-sm {i % 2
										? 'bg-base-200/30'
										: ''}"
								>
									<span class="w-6 shrink-0 text-right tabular-nums text-base-content/30">
										{i + 1}
									</span>
									<span class="min-w-0 flex-1">
										<span>{s.name}</span>
										{#if ntaSet.has(s.mtknr)}<span class="badge badge-info badge-xs ml-1">
												NTA
											</span>{/if}
										{#if s.zpaStudent?.email}
											<span class="text-xs text-base-content/40">· {s.zpaStudent.email}</span>
										{/if}
									</span>
									{#if !pe.withoutPrimussList}<button
											class="btn btn-ghost btn-xs shrink-0 text-error"
											title="Anmeldung entfernen"
											disabled={busy}
											onclick={() => removeReg(s)}
										>
											✕
										</button>{/if}
								</li>
							{/each}
						</ol>
					{:else}
						<div class="px-3 py-3 text-sm text-base-content/40">keine Anmeldungen</div>
					{/if}
					{#if pe.withoutPrimussList}
						<div class="border-t border-base-300 px-3 py-2 text-xs text-base-content/50">
							Änderungen an diesen Anmeldungen in der Sammelliste, aus der sie kommen.
						</div>
					{:else}<div class="flex items-center gap-1.5 border-t border-base-300 px-3 py-2">
							<input
								class="input input-bordered input-xs w-28 font-mono tabular-nums"
								placeholder="mtknr"
								disabled={busy}
								bind:value={addMtknr[`${pe.exam.program}/${pe.exam.ancode}`]}
								onkeydown={(e) => e.key === 'Enter' && addReg(pe)}
							/>
							<button class="btn btn-outline btn-xs" disabled={busy} onclick={() => addReg(pe)}>
								+ Anmeldung
							</button>
						</div>{/if}
				</div>
			{/each}
		</div>
	</div>
{:else}
	<div class="mx-2 mt-10 flex justify-center">
		<div class="alert alert-error max-w-md">
			<span>❌ Prüfung nicht in Planung.</span>
		</div>
	</div>
{/if}
