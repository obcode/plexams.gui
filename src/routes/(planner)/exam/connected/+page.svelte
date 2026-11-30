<script>
	import PageIntro from '#lib/help/PageIntro.svelte';
	import Term from '#lib/help/Term.svelte';
	import {
		levelOf,
		zpaPrograms,
		primussPrograms,
		toPrimussByProgram
	} from '#lib/exam/connected.js';
	import ConnectedRow from '#lib/exam/ConnectedRow.svelte';
	import { refreshAll } from '$app/navigation';

	let { data } = $props();

	// Auswahl „anderes Primuss-Exam hinzufügen": folgt den Load-Daten und wird nach
	// jeder Aktion neu geholt, damit sie nie einen veralteten Stand anbietet.
	let primussByProgram = $derived(data.primussByProgram);

	async function reloadPrimussByProgram() {
		try {
			const res = await fetch('/api/primuss/primussByProgram');
			const result = await res.json();
			if (res.ok && !result?.error) primussByProgram = toPrimussByProgram(result.primussExams);
		} catch {
			// best effort: the list stays as it is
		}
	}

	// Writable derived: folgt den Load-Daten, Mutationen ersetzen optimistisch nur
	// den betroffenen Eintrag (kein Voll-Reload); Reset beim nächsten Load.
	/** @type {any[]} */
	let exams = $derived([...(data.connectedExams ?? [])]);

	/**
	 * @param {any} updated → aktualisiertes ConnectedExam einsetzen
	 * @param {{ renumbered?: boolean }} [opts]
	 */
	function onUpdated(updated, opts = {}) {
		// Umnummerieren ändert die Primuss-Daten selbst — davon können auch andere
		// Zeilen betroffen sein, also alles neu laden.
		if (opts.renumbered) {
			refreshAll();
			return;
		}
		reloadPrimussByProgram();
		if (!updated) return;
		const i = exams.findIndex(
			(/** @type {any} */ e) => e.zpaExam.ancode === updated.zpaExam.ancode
		);
		exams = i >= 0 ? exams.map((e, idx) => (idx === i ? updated : e)) : [...exams, updated];
	}

	let rows = $derived(exams.map((/** @type {any} */ e) => ({ ...e, level: levelOf(e) })));

	/** @param {(e: any) => Set<string>} fn */
	const sortedPrograms = (fn) =>
		[...new Set(rows.flatMap((/** @type {any} */ r) => [...fn(r)]))].sort((a, b) =>
			a.localeCompare(b)
		);
	// Studiengänge je Seite (eigene Optionslisten)
	let zpaProgramOptions = $derived(sortedPrograms(zpaPrograms));
	let primussProgramOptions = $derived(sortedPrograms(primussPrograms));

	let counts = $derived({
		total: rows.length,
		error: rows.filter((/** @type {any} */ r) => r.level === 'error').length,
		warning: rows.filter((/** @type {any} */ r) => r.level === 'warning').length,
		info: rows.filter((/** @type {any} */ r) => r.level === 'info').length,
		ok: rows.filter((/** @type {any} */ r) => r.level === 'ok').length
	});

	// Filter: null = alle, 'attention' = Warnungen+Fehler, sonst genau eine Stufe.
	/** @type {string | null} */
	let filter = $state(null);
	let zpaProgram = $state(''); // '' = alle (ZPA-Seite)
	let primussProgram = $state(''); // '' = alle (Primuss-Seite)
	let q = $state('');

	/** @param {string} f */
	const toggle = (f) => (filter = filter === f ? null : f);

	// `filter`, `zpaProgram`, `primussProgram` und `q` werden hier direkt
	// referenziert, damit Svelte die Reaktivität erkennt.
	let filtered = $derived(
		rows.filter((/** @type {any} */ r) => {
			if (filter === 'attention') {
				if (r.level !== 'warning' && r.level !== 'error') return false;
			} else if (filter && r.level !== filter) {
				return false;
			}
			if (zpaProgram && !zpaPrograms(r).has(zpaProgram)) return false;
			if (primussProgram && !primussPrograms(r).has(primussProgram)) return false;
			if (q.trim()) {
				const n = q.trim().toLowerCase();
				const hay =
					`${r.zpaExam.ancode} ${r.zpaExam.module} ${r.zpaExam.mainExamer} ` +
					(r.primussExams ?? [])
						.map((/** @type {any} */ p) => `${p.program} ${p.mainExamer}`)
						.join(' ');
				if (!hay.toLowerCase().includes(n)) return false;
			}
			return true;
		})
	);

	/** Badge ausgegraut, wenn ein anderer Filter aktiv ist.
	 * @param {string | null} active @param {string} f */
	const dim = (active, f) => (active && active !== f ? 'opacity-40' : '');
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<PageIntro
		title="Zuordnung ZPA ↔ Primuss"
		count={counts.total}
		subtitle="zu planende ZPA-Prüfungen"
		help="schritt-zpaPrimussConnected"
	>
		Die Prüfung kommt aus dem <Term id="zpa" />, die Anmeldungen kommen aus <Term id="primuss" />.
		Plexams führt beide über den <Term id="ancode" /> zusammen und zeigt hier je Prüfung, welche Anmeldungen
		es gefunden hat. Stimmt die Zuordnung nicht, stimmen später weder Teilnehmerzahlen noch
		<Term id="konflikt">Konflikte</Term>.
		{#snippet howto()}
			<ol>
				<li>
					Schalte „nur Auffälligkeiten" ein oder klicke auf „Warnungen" und „Fehler", um nur die
					Prüfungen zu sehen, bei denen etwas nicht passt.
				</li>
				<li>
					Sieh dir jede an: Fehlen Anmeldungen eines Studiengangs, oder gehören gefundene
					Anmeldungen zu einer anderen Prüfung? Das passiert vor allem bei gemeinsamen
					Studiengängen, weil dieselbe Prüfung in Primuss einen anderen Ancode haben kann als im
					ZPA.
				</li>
				<li>Korrigiere die Zuordnung direkt an der Prüfung.</li>
				<li>
					Wenn nichts Auffälliges mehr übrig ist oder du den Rest bewusst so lässt: auf der
					<a href="/">Startseite</a> „ZPA- &amp; Primuss-Prüfungen verknüpft" abhaken. Weiter geht
					es mit <a href="/exam/assembledExams">Aufbereitete Prüfungen</a>.
				</li>
			</ol>
		{/snippet}
	</PageIntro>

	{#if data.loadError}
		<div class="alert alert-error">
			<span>
				Die Zuordnung konnte nicht geladen werden. {data.loadError}
			</span>
		</div>
	{:else}
		<!-- Übersicht: Badges sind Filter (anklicken = nur diese Stufe) -->
		<div
			class="flex flex-wrap items-center gap-2 rounded-lg border border-base-300 bg-base-100 p-3"
		>
			<div class="flex flex-wrap items-center gap-1.5">
				<button
					class="badge badge-success gap-1 tabular-nums {dim(filter, 'ok')}"
					onclick={() => toggle('ok')}
				>
					✓ {counts.ok} passt
				</button>
				<button
					class="badge badge-ghost gap-1 tabular-nums {dim(filter, 'info')}"
					onclick={() => toggle('info')}
				>
					ℹ {counts.info} Hinweise
				</button>
				<button
					class="badge badge-warning gap-1 tabular-nums {dim(filter, 'warning')}"
					onclick={() => toggle('warning')}
				>
					⚠ {counts.warning} Warnungen
				</button>
				<button
					class="badge badge-error gap-1 tabular-nums {dim(filter, 'error')}"
					onclick={() => toggle('error')}
				>
					✕ {counts.error} Fehler
				</button>
			</div>
			<div class="flex-1"></div>
			<label class="flex cursor-pointer items-center gap-2 text-sm">
				<input
					type="checkbox"
					class="toggle toggle-sm"
					checked={filter === 'attention'}
					onchange={() => toggle('attention')}
				/>
				<span>nur Auffälligkeiten</span>
			</label>
			<label class="flex items-center gap-1 text-sm">
				<span class="text-base-content/50">ZPA</span>
				<select class="select select-bordered select-sm w-32" bind:value={zpaProgram}>
					<option value="">alle</option>
					{#each zpaProgramOptions as p}
						<option value={p}>{p}</option>
					{/each}
				</select>
			</label>
			<label class="flex items-center gap-1 text-sm">
				<span class="text-base-content/50">Primuss</span>
				<select class="select select-bordered select-sm w-32" bind:value={primussProgram}>
					<option value="">alle</option>
					{#each primussProgramOptions as p}
						<option value={p}>{p}</option>
					{/each}
				</select>
			</label>
			<input
				class="input input-bordered input-sm w-56"
				type="text"
				bind:value={q}
				placeholder="Ancode, Modul, Prüfender …"
			/>
		</div>

		<div class="flex flex-col gap-1.5">
			{#each filtered as exam (exam.zpaExam.ancode)}
				<ConnectedRow {exam} {primussByProgram} onupdated={onUpdated} />
			{:else}
				<div class="p-6 text-center text-sm text-base-content/50">
					Keine Prüfungen entsprechen dem Filter.
				</div>
			{/each}
		</div>
	{/if}
</div>
