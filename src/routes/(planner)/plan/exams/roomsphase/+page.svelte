<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import {
		CLIENT_LOAD_MESSAGE,
		streamErrorMessage,
		streamFailureMessage
	} from '#lib/errors/streamErrors.js';
	import { onDestroy, tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import * as env from '$app/env/public';
	import WriteButton from '#lib/WriteButton.svelte';
	import GenerationConfigFields from '#lib/semester/GenerationConfigFields.svelte';
	import {
		ROOM_PHASE_A_WEIGHT_FIELDS,
		TBAU_CAPACITY_FIELDS
	} from '#lib/semester/generationConfig.ts';
	import ExamRoomsPhaseDetail from '#lib/exam/ExamRoomsPhaseDetail.svelte';
	import { EXAM_ROOMS_PHASE_REPORT_FIELDS, keptRunLabel } from '#lib/exam/roomsPhaseRun.js';
	import ExamScheduleReportExtras from '#lib/exam/ExamScheduleReportExtras.svelte';
	import ExamRoomsPhaseBadge from '#lib/exam/ExamRoomsPhaseBadge.svelte';
	import PageIntro from '#lib/help/PageIntro.svelte';
	import Term from '#lib/help/Term.svelte';

	let { data } = $props();

	// Fixierungs-Stand (EXaHM/SEB). Initial aus dem Load, danach nach jeder Aktion
	// (Phase-A-Schreiblauf, Fixieren, Aufheben) client-seitig nachladen.
	/** @type {{ planned: number, fixed: number, allFixed: boolean } | null} */
	let phaseState = $state(data.examRoomsPhaseState ?? null);
	async function refreshPhaseState() {
		try {
			const res = await fetch('/api/room/examRoomsPhaseState');
			const d = await res.json().catch(() => ({}));
			if (res.ok && d?.examRoomsPhaseState) phaseState = d.examRoomsPhaseState;
		} catch {
			// Statusanzeige ist unkritisch — bei Fehler alten Stand behalten.
		}
	}

	// EXAMS gesperrt → nur Probelauf; Schreiben/Fixieren deaktiviert.
	let examsBlocked = $derived((data.blockedAreas ?? []).includes('EXAMS'));

	// --- Eingaben (wie normale Generierung) ---
	/** @type {number | ''} */
	let seed = $state(1);
	let iterations = $state(1_000_000);
	const ITER_MIN = 100_000;
	const ITER_MAX = 2_000_000;
	const ITER_STEP = 100_000;

	// --- Laufzeit-Status ---
	let running = $state(false);
	let writeRun = $state(false);
	/** @type {string | null} */
	let errorMsg = $state(null);
	let done = $state(false);

	/** @type {{ level: string, html: string }[]} */
	let lines = $state([]);
	/** @type {{ html: string } | null} */
	let current = $state(null);
	// The backend keeps the report of the last run (dry or saved), so the result is
	// still here after the tab was closed. It stays until the next run starts.
	/** @type {any} */
	let examReport = $state(data.lastExamRoomsPhaseRun?.report ?? null);
	// Set while the report on screen is that kept one rather than this visit's run.
	/** @type {{ finishedAt: string, startedBy?: string | null } | null} */
	let keptRun = $state(data.lastExamRoomsPhaseRun ?? null);

	/** @type {HTMLDivElement | undefined} */
	let termEl = $state();
	/** @type {any} */
	let convert = null;
	/** @type {any} */
	let wsClient = null;
	/** @type {(() => void) | null} */
	let unsubscribe = null;

	const SUBSCRIPTION = `
		subscription Phase($dryRun: Boolean!, $seed: Int, $iterations: Int) {
			generateExamRoomsPhase(dryRun: $dryRun, seed: $seed, iterations: $iterations) {
				level
				text
				code
				examReport {
					${EXAM_ROOMS_PHASE_REPORT_FIELDS}
				}
			}
		}
	`;

	function wsUrl() {
		const http = env.PUBLIC_PLEXAMS_SERVER || 'http://localhost:8080/query';
		return http.replace(/^http/, 'ws');
	}
	async function scrollToBottom() {
		await tick();
		if (termEl) termEl.scrollTop = termEl.scrollHeight;
	}

	/** @param {boolean} dryRun */
	async function start(dryRun) {
		if (running) return;
		if (!dryRun && examsBlocked) return;
		lines = [];
		current = null;
		examReport = null;
		keptRun = null;
		errorMsg = null;
		done = false;
		running = true;
		writeRun = !dryRun;

		try {
			if (!convert) {
				const Convert = (await import('ansi-to-html')).default;
				convert = new Convert({
					fg: '#d4d4d4',
					bg: '#1e1e2e',
					newline: false,
					escapeXML: true,
					colors: {
						0: '#1e1e2e',
						1: '#f38ba8',
						2: '#a6e3a1',
						3: '#f9e2af',
						4: '#89b4fa',
						5: '#cba6f7',
						6: '#94e2d5',
						7: '#bac2de'
					}
				});
			}
			if (!wsClient) {
				const { createClient } = await import('graphql-ws');
				wsClient = createClient({ url: wsUrl(), lazy: true, retryAttempts: 0 });
			}
		} catch {
			errorMsg = CLIENT_LOAD_MESSAGE;
			running = false;
			return;
		}

		unsubscribe = wsClient.subscribe(
			{
				query: SUBSCRIPTION,
				variables: {
					dryRun,
					seed: seed === '' || seed == null ? 1 : Number(seed),
					iterations: Number(iterations)
				}
			},
			{
				/** @param {any} msg */
				next: (msg) => {
					if (msg.errors && msg.errors.length) {
						errorMsg = streamFailureMessage(msg.errors);
						return;
					}
					const line = msg.data && msg.data.generateExamRoomsPhase;
					if (!line) return;
					const html = convert.toHtml(line.text ?? '');
					if (line.level === 'PROGRESS') {
						current = { html };
					} else {
						if (current) {
							lines = [...lines, { level: 'PROGRESS', html: current.html }];
							current = null;
						}
						lines = [...lines, { level: line.level, html }];
						if (line.examReport) examReport = line.examReport;
						if (line.level === 'ERROR') {
							// A failed run must not end in a green "fertig": show the
							// reason above the terminal as well.
							const message = streamErrorMessage(line);
							errorMsg = errorMsg ? `${errorMsg}\n${message}` : message;
						}
						if (line.level === 'DONE') done = true;
					}
					scrollToBottom();
				},
				/** @param {any} err */
				error: (err) => {
					errorMsg = streamFailureMessage(err);
					running = false;
				},
				complete: () => {
					if (current) {
						lines = [...lines, { level: 'PROGRESS', html: current.html }];
						current = null;
					}
					running = false;
					done = true;
					// Schreiblauf ändert die Platzierung → Fixierungs-Stand nachladen.
					if (writeRun) refreshPhaseState();
				}
			}
		);
	}

	function stop() {
		if (unsubscribe) {
			unsubscribe();
			unsubscribe = null;
		}
		running = false;
	}

	onDestroy(() => {
		if (unsubscribe) unsubscribe();
		if (wsClient) wsClient.dispose();
	});

	/** @param {number} n */
	const fmt = (n) => (n ?? 0).toLocaleString('de-DE');

	// --- Fixieren / Aufheben ---
	let fixBusy = $state(false);
	let fixError = $state('');
	/** @type {string} */
	let fixInfo = $state('');
	/** @param {string} path @param {(d:any)=>string} msg */
	async function fixAction(path, msg) {
		if (fixBusy) return;
		fixBusy = true;
		fixError = '';
		fixInfo = '';
		try {
			const res = await fetch(`/api/room/${path}`, { method: 'POST' });
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				fixError = d?.error || httpErrorMessage(res.status);
				return;
			}
			fixInfo = msg(d);
			await refreshPhaseState();
		} catch (e) {
			fixError = clientErrorMessage(e);
		} finally {
			fixBusy = false;
		}
	}
	const doFix = () =>
		fixAction(
			'fixExamRoomsPhase',
			(d) => `${fmt(d.fixExamRoomsPhase)} Prüfung(en) fixiert (überleben Phase B).`
		);
	const doUnfix = () => fixAction('unfixExamRoomsPhase', () => 'Fixierung aufgehoben.');
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<PageIntro title="EXaHM/SEB in T-Bau planen" help="schritt-exahmSebPlanned">
		{#snippet actions()}
			{#if running}
				<span class="badge badge-info gap-2">
					<span class="loading loading-spinner loading-xs"></span> läuft …
				</span>
				{#if writeRun}
					<span class="badge badge-warning">speichert</span>
				{:else}
					<span class="badge badge-ghost">Probelauf (speichert nichts)</span>
				{/if}
			{:else if done && !errorMsg}
				<span class="badge badge-success">fertig</span>
			{/if}
		{/snippet}
		Der erste Schritt der Terminplanung: Die Rechnerprüfungen (<Term id="exahm" /> und
		<Term id="seb" />) bekommen ihren Termin zuerst, weil sie nur in die Zeiten passen, für die in
		<Term id="anny" /> Räume im <Term id="t-bau" /> gebucht sind. Plexams verteilt sie so, dass die gebuchten
		Plätze möglichst gut genutzt werden. Passt das Ergebnis, hältst du es mit „EXaHM/SEB fixieren“ fest;
		danach geht es weiter mit „Terminplan generieren“.
		{#snippet howto()}
			<ol>
				<li>
					„Probelauf“ starten und den Bericht unten lesen: Sind alle Rechnerprüfungen untergebracht?
				</li>
				<li>Passt es, „Planen &amp; speichern“.</li>
				<li>
					Ganz unten „EXaHM/SEB fixieren“. Erst dann lässt „Terminplan generieren“ diese Prüfungen
					an ihrem Platz.
				</li>
			</ol>
		{/snippet}
	</PageIntro>

	{#if data.loadError}
		<div class="alert alert-error flex-col items-start py-2 text-sm">
			<span class="font-medium">Die Daten der Seite konnten nicht geladen werden.</span>
			<span class="font-mono text-xs break-words opacity-80">{data.loadError}</span>
		</div>
	{/if}

	{#if examsBlocked}
		<div class="alert alert-warning py-2 text-sm">
			<span>
				🔒 Gesperrt: Der Entwurf ist verschickt oder der Prüfungsplan veröffentlicht. Speichern und
				Fixieren sind deshalb ausgeschaltet, der Probelauf geht weiter. Soll wirklich neu geplant
				werden, zuerst auf der Startseite das Häkchen beim jeweiligen Schritt zurücknehmen.
			</span>
		</div>
	{/if}

	<!-- Eingaben -->
	<div class="flex flex-wrap items-end gap-6 rounded-lg border border-base-300 bg-base-100 p-4">
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">Startwert (Seed)</span>
			<input
				type="number"
				class="input input-bordered input-sm w-24"
				bind:value={seed}
				min="0"
				disabled={running}
			/>
		</label>
		<div class="flex flex-col gap-1">
			<div class="flex items-baseline justify-between gap-3">
				<span class="text-xs font-medium text-base-content/60">Durchläufe</span>
				<span class="text-sm font-semibold tabular-nums">{fmt(iterations)}</span>
			</div>
			<input
				type="range"
				class="range range-primary range-sm w-72"
				min={ITER_MIN}
				max={ITER_MAX}
				step={ITER_STEP}
				bind:value={iterations}
				disabled={running}
			/>
			<div class="flex justify-between text-[10px] text-base-content/50">
				<span>{fmt(ITER_MIN)}</span>
				<span>{fmt(ITER_MAX)}</span>
			</div>
		</div>
	</div>

	<div class="flex flex-wrap items-center gap-3">
		{#if running}
			<button class="btn btn-error btn-sm gap-2" onclick={stop}>
				<span class="loading loading-spinner loading-xs"></span> Abbrechen
			</button>
		{:else}
			<button class="btn btn-outline btn-sm" onclick={() => start(true)}>▷ Probelauf</button>
			<button
				class="btn btn-primary btn-sm"
				disabled={examsBlocked}
				onclick={() => start(false)}
				title={examsBlocked ? 'gesperrt — siehe Hinweis oben' : ''}
			>
				▶ Planen &amp; speichern
			</button>
		{/if}
		<span class="max-w-xl text-xs text-base-content/50">
			Der Probelauf speichert nichts. „Planen &amp; speichern“ überschreibt die Termine aller
			EXaHM/SEB-Prüfungen außer denen mit im Prüfungsplan fixiertem Termin; andere Prüfungen bleiben
			unberührt. Gespeichert wird auch der Raumvorschlag (als vorgeplante Räume für die
			Raumplanung); er ersetzt den Vorschlag des letzten Laufs, von Hand vorgeplante Räume bleiben.
			Mehr Durchläufe dauern länger und finden oft eine bessere Verteilung; derselbe Startwert
			ergibt bei unveränderten Daten dasselbe Ergebnis.
		</span>
	</div>

	<!-- T-Bau-Abzug, kleiner Überlauf + Phase-A-Solver-Gewicht (Teil der globalen generationConfig).
	     Bewusst EIN Formular: zwei getrennte würden beim Speichern jeweils den
	     beim Laden gelesenen Wert des anderen zurückschreiben. -->
	<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-4">
		<div class="text-sm font-medium">
			T-Bau-Kapazität
			<span class="font-normal text-base-content/50">
				· gilt für alle Semester · wirkt ab dem nächsten Lauf, auch in der Raumplanung
			</span>
		</div>
		<div class="max-w-3xl text-xs text-base-content/50">
			Im T-Bau funktionieren nicht alle Rechner. Deshalb plant Plexams jeden Raum nur bis zum
			eingestellten Anteil; der Rest bleibt als Reserve frei. Ausnahme ist ein kleiner Überlauf
			(zweites Feld): Bevor wegen ein, zwei SEB-Plätzen ein Raum im R-Bau samt Aufsicht gebraucht
			wird, nimmt Plexams sie aus der Reserve. Erst speichern, dann den Lauf starten. Das dritte
			Feld ist eine Feineinstellung: je höher, desto stärker füllt Plexams die gebuchten
			T-Bau-Plätze – die Voreinstellung passt in der Regel.
		</div>
		<GenerationConfigFields
			config={data.generationConfig}
			sections={[
				{
					cols: 'sm:grid-cols-2 xl:grid-cols-3',
					fields: [...TBAU_CAPACITY_FIELDS, ...ROOM_PHASE_A_WEIGHT_FIELDS]
				}
			]}
		/>
	</div>

	{#if errorMsg}
		<div class="alert alert-error" transition:fade>
			<span class="whitespace-pre-line">{errorMsg}</span>
		</div>
	{/if}

	<!-- Terminal -->
	<div
		bind:this={termEl}
		class="h-96 overflow-auto rounded-lg border border-base-300 p-3 font-mono text-xs leading-relaxed"
		style="background:#1e1e2e; color:#d4d4d4"
	>
		{#if !lines.length && !current && !running}
			<div style="color:#6c7086">
				Bereit. „Probelauf“ oder „Planen &amp; speichern“ starten; hier erscheint dann der Verlauf.
			</div>
		{/if}
		{#each lines as line}
			<div class="whitespace-pre-wrap break-words">{@html line.html}</div>
		{/each}
		{#if current}
			<div class="flex items-start gap-2 whitespace-pre-wrap break-words" style="color:#f9e2af">
				<span class="loading loading-spinner loading-xs mt-0.5"></span>
				<span>{@html current.html}</span>
			</div>
		{/if}
	</div>

	<!-- Ergebnis-Report -->
	{#if examReport}
		{@const r = examReport}
		{@const hardViolations = Array.isArray(r.hardViolations) ? r.hardViolations : []}
		{@const infoByAncode = Object.fromEntries(
			(r.roomsPhase?.slots ?? []).flatMap((/** @type {any} */ s) =>
				s.exams.map((/** @type {any} */ e) => [
					e.ancode,
					{ module: e.module, mainExamer: e.mainExamer }
				])
			)
		)}
		<div class="flex flex-col gap-4" transition:fade>
			<div class="flex flex-wrap items-center gap-3">
				<h2 class="text-xl font-semibold">Ergebnis-Report</h2>
				<span class="badge badge-outline gap-1 tabular-nums" title="verwendeter Seed">
					Seed {r.seed}
				</span>
				{#if r.written}
					<span class="badge badge-success">gespeichert</span>
				{:else}
					<span class="badge badge-ghost">Probelauf — nichts gespeichert</span>
				{/if}
				{#if r.stoppedEarly}<span class="badge badge-ghost">früh gestoppt</span>{/if}
			</div>

			{#if keptRun}
				<div class="max-w-5xl rounded-lg border border-info/40 bg-info/10 px-3 py-2 text-sm">
					Das ist das Ergebnis des letzten Laufs ({keptRunLabel(keptRun)}). Es bleibt hier stehen,
					bis du einen neuen Lauf startest. Termine, die danach im Prüfungsplan von Hand geändert
					wurden, zeigt es nicht.
				</div>
			{/if}

			<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
				{#each [{ label: 'Prüfungen', value: fmt(r.units) }, { label: 'eingeplant', value: fmt(r.placed) }, { label: 'fester Termin', value: fmt(r.fixed) }, { label: 'nicht eingeplant', value: fmt(r.unplaced) }, { label: 'Strafpunkte', value: fmt(r.cost) }, { label: 'Durchläufe', value: fmt(r.iterations) }] as stat}
					<div class="rounded-lg border border-base-300 bg-base-100 px-3 py-2">
						<div class="text-xs leading-tight text-base-content/60">{stat.label}</div>
						<div class="text-lg font-semibold tabular-nums">{stat.value}</div>
					</div>
				{/each}
			</div>

			{#if hardViolations.length}
				<div class="alert alert-error py-2 text-sm">
					<div class="flex flex-col gap-1">
						<span>
							<strong>{fmt(hardViolations.length)}</strong> harte Regel(n) verletzt – mit einem solchen
							Ergebnis wird nichts gespeichert:
						</span>
						<ul class="ml-4 list-disc">
							{#each hardViolations as v}
								<li>{v}</li>
							{/each}
						</ul>
					</div>
				</div>
			{/if}

			<!-- NTA-Raum-Hinweis + Gründe für nicht geplante Prüfungen -->
			<ExamScheduleReportExtras
				exahmNtaAncodes={r.exahmNtaAncodes ?? []}
				unplacedReasons={r.unplacedReasons ?? []}
				{infoByAncode}
			/>

			{#if (r.unplacedReasons ?? []).length}
				<!-- Gründe deckt die Liste bereits ab -->
			{:else if (r.unplacedAncodes ?? []).length}
				<div class="flex flex-col gap-1 rounded-lg border border-warning/40 bg-warning/10 p-3">
					<span class="text-sm font-medium">
						Nicht eingeplant ({r.unplacedAncodes.length})
					</span>
					<div class="flex flex-wrap gap-1">
						{#each r.unplacedAncodes as a}
							<span class="badge badge-warning badge-sm tabular-nums">{a}</span>
						{/each}
					</div>
				</div>
			{:else}
				<div class="alert alert-success py-2 text-sm">
					<span>Alle EXaHM/SEB-Prüfungen haben einen Termin.</span>
				</div>
			{/if}

			{#if r.roomsPhase}
				<ExamRoomsPhaseDetail detail={r.roomsPhase} />
			{/if}
		</div>
	{/if}

	<!-- Fixieren -->
	<div class="flex flex-col gap-2 rounded-lg border border-base-300 bg-base-100 p-3">
		<div class="flex flex-wrap items-center gap-3">
			<span class="font-medium">Fixieren</span>
			<WriteButton
				class="btn btn-primary btn-sm"
				disabled={examsBlocked || fixBusy}
				title={examsBlocked ? 'gesperrt — siehe Hinweis oben' : ''}
				onclick={doFix}
			>
				EXaHM/SEB fixieren
			</WriteButton>
			<WriteButton
				class="btn btn-ghost btn-sm"
				disabled={examsBlocked || fixBusy}
				onclick={doUnfix}
			>
				Fixierung aufheben
			</WriteButton>
			{#if fixBusy}<span class="loading loading-spinner loading-xs"></span>{/if}
			<ExamRoomsPhaseBadge state={phaseState} />
		</div>
		<span class="text-xs text-base-content/50">
			Fixieren hält die Termine aller EXaHM/SEB-Prüfungen fest: „Terminplan generieren“ verschiebt
			sie dann nicht mehr. „Fixierung aufheben“ gibt sie wieder frei; Prüfungen, deren Termin im
			Prüfungsplan fixiert ist (🔒), bleiben fixiert.
		</span>
		{#if fixInfo}
			<div class="alert alert-success py-2 text-sm"><span>{fixInfo}</span></div>
		{/if}
		{#if fixError}
			<div class="alert alert-error py-2 text-sm"><span>{fixError}</span></div>
		{/if}
	</div>
</div>
