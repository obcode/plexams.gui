<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import Term from '#lib/help/Term.svelte';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { plannerErrorMessage } from '#lib/errors/plannerErrors.js';
	import { refreshAll } from '$app/navigation';
	import { backendBase, postUpload } from '#lib/email/attachments.js';
	import EmailSender from '#lib/email/EmailSender.svelte';
	import WriteButton from '#lib/WriteButton.svelte';

	let { data } = $props();

	const firstProgram = () => data.primussExams[0]?.program ?? '';
	let program = $state(firstProgram());
	// The chosen tab must exist: after the first import (or a reset) the list of
	// programs changes under the page, and an empty choice showed "0 Prüfungen".
	$effect(() => {
		if (!data.primussExams.some((/** @type {any} */ p) => p.program === program)) {
			program = firstProgram();
		}
	});

	// --- Sammellisten-Import (ZIP per REST an POST /upload/primuss-zip) ---
	// inkrementell/wiederholbar; nach dem Upload aktualisiert refreshAll die
	// Anmeldedaten unten.
	let uploading = $state(false);
	let blocked = $state(false);
	let uploadError = $state('');
	/** @type {any} */
	let result = $state(null);
	/** @type {number | ''} */
	let mailAncode = $state('');

	/** @param {Event} ev */
	async function onFile(ev) {
		const input = /** @type {HTMLInputElement} */ (ev.target);
		const file = input.files?.[0];
		if (!file) return;
		uploading = true;
		uploadError = '';
		blocked = false;
		try {
			const fd = new FormData();
			fd.append('file', file);
			const r = await postUpload(`${backendBase()}/upload/primuss-zip`, fd);
			if (r.blocked) {
				blocked = true;
			} else if (!r.ok) {
				uploadError =
					r.error ||
					'Der Upload ist fehlgeschlagen, es wurde nichts importiert. Versuche es noch einmal.';
			} else {
				result = r.result;
				await refreshAll(); // Anmeldedaten unten aktualisieren
			}
		} finally {
			uploading = false;
			input.value = '';
		}
	}

	// --- Sammellisten zurücksetzen (resetPrimussData) ---
	// Destruktiv: löscht alle importierten Primuss-Sammellisten. Backend blockt
	// bei laufender Validierung/Transfer/E-Mail. Nach Erfolg neu laden — der
	// Planning-State-Punkt „Primuss-Anmeldedaten importiert" ist danach offen.
	let resetting = $state(false);
	let resetError = $state('');
	/** @type {string[] | null} */
	let resetCleared = $state(null);

	async function resetPrimussData() {
		if (resetting) return;
		if (
			!confirm(
				'Wirklich alle importierten Primuss-Sammellisten löschen? Alle Studiengänge werden geleert; die Sammellisten müssen danach neu hochgeladen werden.'
			)
		)
			return;
		resetting = true;
		resetError = '';
		resetCleared = null;
		try {
			const res = await fetch('/api/primuss/resetPrimussData', { method: 'POST' });
			const json = await res.json().catch(() => ({}));
			if (!res.ok || json?.error) {
				resetError = json?.error || httpErrorMessage(res.status);
				return;
			}
			resetCleared = json?.resetPrimussData ?? [];
			result = null;
			await refreshAll(); // Primuss-Ansichten neu laden
		} catch (e) {
			resetError = clientErrorMessage(e);
		} finally {
			resetting = false;
		}
	}

	let programs = $derived(result?.programs ?? []);
	let skipped = $derived(result?.skipped ?? []);
	let affected = $derived(result?.affectedZpaAncodes ?? []);
	let hasFirstImport = $derived(programs.some((/** @type {any} */ p) => p.firstImport));

	let exams = $derived(data.primussExams.filter((/** @type {any} */ p) => p.program == program));
	let rows = $derived(exams.length > 0 ? exams[0].exams : []);

	// Suche nach Ancode / Modul / Prüfender — bei aktiver Suche über alle
	// Studiengänge, sonst die Liste des gewählten Studiengangs.
	let q = $state('');
	// Fokus auf das Wesentliche: FK07-Prüfungen und/oder noch nicht mit einer
	// ZPA-Prüfung verbundene.
	// Ansicht-Voreinstellung (sich gegenseitig ausschließend); orthogonal dazu der
	// „nicht verbunden"-Filter (gehört zum Verbinden-Workflow).
	/** @type {'alle' | 'fk07' | 'zero' | 'nonfk07' | 'irrelevant'} */
	let view = $state('alle');
	let onlyUnconnected = $state(false);
	let ql = $derived(q.trim().toLowerCase());
	let searching = $derived(ql.length > 0);
	let allRows = $derived(data.primussExams.flatMap((/** @type {any} */ p) => p.exams));

	// Prüfung „relevant"? Art leer → ja; sonst nur schriftliche/praktische
	// Prüfungen. Wortstämme schr/prakt fangen auch Kürzel wie „schrP" ab. Alles
	// andere (Modularbeit, Präsentation, mündlich …) ist für die Planung
	// uninteressant → gedimmt.
	/** @param {string} t */
	const isRelevantType = (t) => !t || /schr|prakt/i.test(t);
	// gedimmt dargestellt: keine Anmeldungen ODER irrelevante Art.
	/** @param {any} e */
	const isDimmed = (e) => e.studentRegsCount == 0 || !isRelevantType(e.examType);

	const VIEWS = [
		{ key: 'alle', label: 'alle' },
		{ key: 'fk07', label: 'nur FK07 mit Anmeldungen' },
		{ key: 'zero', label: 'nur mit 0 Anmeldungen' },
		{ key: 'nonfk07', label: 'nur Nicht-FK07' },
		{ key: 'irrelevant', label: 'nur ≠ schriftl./prakt.' }
	];
	/** @param {any} e @param {string} v */
	const viewMatch = (e, v) => {
		if (v === 'fk07') return e.fk07 && e.studentRegsCount > 0;
		if (v === 'zero') return e.studentRegsCount == 0;
		if (v === 'nonfk07') return !e.fk07;
		if (v === 'irrelevant') return !isRelevantType(e.examType);
		return true; // alle
	};

	let baseRows = $derived(
		searching
			? allRows.filter((/** @type {any} */ e) =>
					`${e.ancode} ${e.module ?? ''} ${e.mainExamer ?? ''}`.toLowerCase().includes(ql)
				)
			: rows
	);
	// view/onlyUnconnected wörtlich referenzieren, damit Svelte die Abhängigkeit
	// erkennt und bei Auswahländerung neu filtert.
	let displayedRows = $derived(
		baseRows
			.filter((/** @type {any} */ e) => viewMatch(e, view))
			.filter((/** @type {any} */ e) => !onlyUnconnected || !e.connected)
	);
	// offene (unverbundene) FK07-Prüfungen — die eigentlich interessanten Fälle.
	let openFK07 = $derived(allRows.filter((/** @type {any} */ e) => e.fk07 && !e.connected).length);

	// Studiengänge nach Kategorie gruppieren: FK07 / gemeinsame Studiengänge / Sonstige
	const CAT_LABEL = /** @type {Record<string, string>} */ ({
		fk07: 'FK07',
		joint: 'Gemeinsame Studiengänge',
		misc: 'Sonstige'
	});
	const CAT_ORDER = ['fk07', 'joint', 'misc'];
	/** @param {string} prog */
	const catOf = (prog) => data.catByProgram?.[prog] ?? 'misc';

	let groups = $derived(
		CAT_ORDER.map((key) => ({
			key,
			label: CAT_LABEL[key],
			items: data.primussExams.filter((/** @type {any} */ p) => catOf(p.program) === key)
		})).filter((g) => g.items.length > 0)
	);

	// --- Inline mit einer ZPA-Prüfung verbinden (addPrimussAncode) ---
	// Reuse der bestehenden Mutation von /exam/connected: eine Primuss-Anmeldung
	// (program/ancode) an eine ZPA-Prüfung hängen. Ziel-Ancode vorbelegt mit dem
	// Primuss-Ancode (Normalfall), Vorschau aus data.zpaByAncode.
	// $state.raw: keine Proxy-Umhüllung, damit die Objekt-Identität aus `data`
	// erhalten bleibt — sonst schlägt der Vergleich `connectExam === exam` unten
	// immer fehl (Proxy !== rohes Objekt) und die Inline-Zeile öffnet nie.
	/** @type {any} */
	let connectExam = $state.raw(null);
	/** @type {number | string} */
	let connectTarget = $state('');
	let connectBusy = $state(false);
	let connectError = $state('');

	/** @param {any} exam */
	function startConnect(exam) {
		connectExam = exam;
		connectTarget = exam.ancode;
		connectError = '';
	}
	function cancelConnect() {
		connectExam = null;
		connectError = '';
	}
	// Preview of the target exam: ZPA exams from the page load; any other ancode (an
	// external exam, e.g. 9xxxx) is looked up on demand, because zpaExams is ZPA-only.
	/** @type {Record<number, { ancode: number, module: string, mainExamer: string } | null>} */
	let otherExams = $state({});
	let connectPreview = $derived.by(() => {
		if (connectTarget === '') return null;
		const a = Number(connectTarget);
		return data.zpaByAncode?.[a] ?? data.externalByAncode?.[a] ?? otherExams[a] ?? null;
	});
	let connectIsExternal = $derived(
		connectPreview != null && data.zpaByAncode?.[connectPreview.ancode] == null
	);
	let connectLookupBusy = $state(false);
	$effect(() => {
		if (connectTarget === '') return;
		const a = Number(connectTarget);
		if (!Number.isInteger(a) || a <= 0) return;
		if (data.zpaByAncode?.[a] || data.externalByAncode?.[a] || a in otherExams) return;
		connectLookupBusy = true;
		const timer = setTimeout(async () => {
			try {
				const res = await fetch(`/api/exam/examByAncode?ancode=${a}`);
				const result = await res.json().catch(() => ({}));
				if (res.ok && !result?.error) otherExams[a] = result?.zpaExam ?? null;
			} catch {
				// no preview; the button stays disabled
			} finally {
				connectLookupBusy = false;
			}
		}, 250);
		return () => {
			clearTimeout(timer);
			connectLookupBusy = false;
		};
	});

	async function doConnect() {
		if (connectBusy || !connectExam || connectTarget === '') return;
		connectBusy = true;
		connectError = '';
		try {
			const res = await fetch('/api/primuss/addPrimussAncode', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					zpaAncode: Number(connectTarget),
					program: connectExam.program,
					primussAncode: connectExam.ancode
				})
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				connectError = result?.error || httpErrorMessage(res.status);
				return;
			}
			connectExam = null;
			await refreshAll(); // „verbunden"-Flags neu berechnen
		} catch (e) {
			connectError = clientErrorMessage(e);
		} finally {
			connectBusy = false;
		}
	}
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<h1 class="text-2xl font-semibold">Prüfungslisten aus Primuss</h1>
		<span class="badge badge-primary badge-lg tabular-nums">{data.primussExams.length}</span>
		<span class="text-sm text-base-content/60">Studiengänge</span>
		<div class="flex-1"></div>
		<label class="btn btn-outline btn-sm" class:btn-disabled={uploading || resetting}>
			{uploading ? 'lädt hoch …' : 'Sammellisten-ZIP hochladen'}
			<input
				type="file"
				accept=".zip,application/zip"
				class="hidden"
				onchange={onFile}
				disabled={uploading || resetting}
			/>
		</label>
		<WriteButton
			class="btn btn-outline btn-error btn-sm"
			disabled={uploading || resetting}
			title="Löscht die importierten Anmeldungen aller Studiengänge. Danach muss das ZIP neu hochgeladen werden. Nur nötig, wenn ein falsches ZIP importiert wurde."
			onclick={resetPrimussData}
		>
			{resetting ? 'setzt zurück …' : 'Sammellisten zurücksetzen'}
		</WriteButton>
	</div>

	<p class="max-w-3xl text-sm text-base-content/70">
		Hier lädst du die Prüfungsanmeldungen aus <Term id="primuss" /> hoch: das ZIP mit den
		<Term id="sammelliste">Sammellisten</Term> aller Studiengänge, das das Prüfungsamt nach Ende der Anmeldefrist
		bereitstellt. Daraus entstehen Teilnehmerzahlen und <Term id="konflikt">Konflikte</Term>. Ein
		weiteres ZIP ergänzt oder ersetzt nur die Studiengänge, die es enthält; du kannst also
		nachliefern. Danach geht es mit der
		<a class="link" href="/exam/connected">Zuordnung ZPA ↔ Primuss</a> weiter.
	</p>

	{#if blocked}
		<div class="alert alert-warning py-2 text-sm">
			<span>
				{plannerErrorMessage('BUSY')}
			</span>
		</div>
	{/if}
	{#if uploadError}
		<div class="alert alert-error py-2 text-sm"><span>{uploadError}</span></div>
	{/if}
	{#if resetError}
		<div class="alert alert-error py-2 text-sm"><span>{resetError}</span></div>
	{/if}
	{#if resetCleared}
		<div class="alert alert-success py-2 text-sm">
			<span>
				{#if resetCleared.length}
					Sammellisten zurückgesetzt — geleerte Studiengänge ({resetCleared.length}):
					<span class="break-words">{resetCleared.join(', ')}</span>
				{:else}
					Sammellisten zurückgesetzt — es waren keine Daten importiert.
				{/if}
			</span>
		</div>
	{/if}

	{#if result}
		<!-- Import-Ergebnis (inkrementell/wiederholbar) -->
		<section class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-3">
			<div class="flex items-center gap-2">
				<h2 class="font-semibold">Import-Ergebnis</h2>
				<span class="text-xs text-base-content/50">
					inkrementell — Gruppen nacheinander und später erneut (geänderte Daten) hochladbar
				</span>
				<div class="flex-1"></div>
				<button class="btn btn-ghost btn-xs" onclick={() => (result = null)}>schließen</button>
			</div>

			<div class="overflow-x-auto rounded-lg border border-base-200">
				<table class="table table-sm">
					<thead>
						<tr>
							<th>Studiengang</th>
							<th class="text-right">Prüfungen</th>
							<th class="text-right">Anmeldungen</th>
							<th class="text-right">Konflikte</th>
							<th>geänderte Ancodes</th>
							<th>fehlt</th>
						</tr>
					</thead>
					<tbody>
						{#each programs as p}
							<tr class="hover">
								<td class="font-medium">
									{p.program}
									{#if p.firstImport}
										<span class="badge badge-ghost badge-sm" title="initiale Primuss-Daten">
											Erstimport
										</span>
									{/if}
								</td>
								<td class="text-right tabular-nums">{p.exams}</td>
								<td class="text-right tabular-nums">{p.studentRegs}</td>
								<td class="text-right tabular-nums">{p.conflicts}</td>
								<td class="text-sm">
									{#if (p.changedAncodes ?? []).length}
										<span class="tabular-nums" title={p.changedAncodes.join(', ')}>
											{p.changedAncodes.length} geändert
										</span>
									{:else}
										<span class="text-base-content/30">—</span>
									{/if}
								</td>
								<td>
									{#if (p.missing ?? []).length}
										<div class="flex flex-wrap gap-1">
											{#each p.missing as m}
												<span class="badge badge-warning badge-sm">{m}</span>
											{/each}
										</div>
									{:else}
										<span class="text-base-content/30">—</span>
									{/if}
								</td>
							</tr>
						{:else}
							<tr><td colspan="6" class="py-4 text-center text-sm text-base-content/50">—</td></tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if skipped.length}
				<div class="rounded-lg border border-warning/40 bg-warning/10 p-2 text-sm">
					<span class="font-medium">Übersprungen ({skipped.length}):</span>
					<span class="break-words">{skipped.join(', ')}</span>
				</div>
			{/if}

			{#if hasFirstImport}
				<div class="alert alert-info py-2 text-sm">
					<span>
						Erstimport dabei — noch keine E-Mails. Nächster Schritt ist die
						<a class="link" href="/exam/connected">Anmeldungszuordnung (ZPA ↔ Primuss)</a>.
					</span>
				</div>
			{/if}

			<!-- Update-Mails nur, wenn der Import etwas geändert hat -->
			{#if affected.length}
				<div class="flex items-center gap-2">
					<h3 class="text-sm font-semibold">Update-Mails</h3>
					<span class="badge badge-info badge-sm tabular-nums">{affected.length} betroffen</span>
				</div>
				<p class="text-xs text-base-content/60">
					Nur die durch den Import <strong>geänderten</strong> ZPA-Prüfungen — je Prüfung einzeln senden.
				</p>
				<div class="flex flex-wrap items-center gap-1">
					<span class="mr-1 text-sm text-base-content/50">betroffene Ancodes:</span>
					{#each affected as a}
						<button
							class="badge gap-1 tabular-nums {mailAncode === a ? 'badge-primary' : 'badge-ghost'}"
							onclick={() => (mailAncode = a)}
						>
							{a}
						</button>
					{/each}
				</div>
				<div class="xl:w-1/2">
					<EmailSender
						emailKey="sendEmailPrimussData"
						title="Update-Mail (gewählte Prüfung)"
						description={mailAncode
							? `Primuss-Update zu Ancode ${mailAncode} (updated).`
							: 'Oben einen betroffenen Ancode wählen.'}
						extraArgs={{
							ancode: { type: 'Int!', value: Number(mailAncode) },
							updated: { type: 'Boolean!', value: true }
						}}
						disabled={!mailAncode}
						repeatable
						confirmText={`Update-Mail zu Ancode ${mailAncode} wirklich senden?`}
					/>
				</div>
			{/if}
		</section>
	{/if}

	<!-- Studiengang-Auswahl (bei aktiver Suche ausgegraut) + Suche -->
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div class="flex flex-col gap-2 {searching ? 'pointer-events-none opacity-40' : ''}">
			{#each groups as group}
				<div class="flex flex-wrap items-center gap-2">
					<span class="w-20 text-sm font-medium text-base-content/60">{group.label}</span>
					<div class="join flex-wrap">
						{#each group.items as primussExam}
							<input
								type="radio"
								name="program"
								aria-label="{primussExam.program} ({primussExam.exams.length})"
								bind:group={program}
								value={primussExam.program}
								class="btn btn-sm join-item"
							/>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<input
			class="input input-bordered input-sm w-64"
			type="text"
			bind:value={q}
			placeholder="suchen: Prüfender, Modul, AnCode …"
		/>
	</div>

	<div class="flex flex-wrap items-center gap-3 text-sm">
		<span class="text-base-content/50">
			<span class="tabular-nums">{displayedRows.length}</span>
			{searching ? 'Treffer (alle Studiengänge)' : 'Prüfungen'}
		</span>
		<label class="flex items-center gap-1">
			<span class="text-base-content/50">Ansicht:</span>
			<select class="select select-bordered select-xs" bind:value={view}>
				{#each VIEWS as v}
					<option value={v.key}>{v.label}</option>
				{/each}
			</select>
		</label>
		<button
			class="badge gap-1 tabular-nums {onlyUnconnected ? 'badge-warning' : 'badge-ghost'}"
			title="nur noch nicht mit einer ZPA-Prüfung verbundene"
			onclick={() => (onlyUnconnected = !onlyUnconnected)}
		>
			⚠ unverbunden
		</button>
		{#if openFK07}
			<span class="text-warning">{openFK07} offen (FK07 &amp; nicht verbunden)</span>
		{/if}
		{#if searching}
			<button class="btn btn-ghost btn-xs" onclick={() => (q = '')}>✕ Suche</button>
		{/if}
	</div>

	<p class="max-w-3xl text-xs text-base-content/50">
		<span class="badge badge-info badge-xs align-middle">🎓 FK07</span> markiert Prüfungen, deren
		Prüfende:r zur <strong>Fakultät 07</strong> gehört (Quelle: Personenliste des Backends,
		<code>Teacher.fk</code>). Der Abgleich läuft über Nachname + erste Initiale, da die Namen in der
		Personenliste („Nachname, Vorname") und in Primuss („Nachname V.") unterschiedlich geschrieben
		werden — bei ungewöhnlichen Schreibweisen daher ohne Gewähr.
		<span class="badge badge-outline badge-info badge-xs align-middle">🎓 FK07?</span> heißt: Der Name
		passt nicht eindeutig, weil es ihn auch in einer anderen Fakultät gibt (oder bei FK07 nur mit anderem
		Vornamen). Diese Prüfungen zählen in den Filtern vorsichtshalber als FK07.
	</p>

	<div class="overflow-x-auto rounded-lg border border-base-300">
		<table class="table table-zebra table-sm">
			<thead>
				<tr>
					<th>Status</th>
					<th>AnCode</th>
					<th>Modul</th>
					<th>Prüfender</th>
					<th>Art</th>
					{#if searching}<th>Studiengang</th>{/if}
					<th class="text-right">Anmeldungen</th>
				</tr>
			</thead>
			<tbody>
				{#each displayedRows as exam}
					<tr
						class="{isDimmed(exam) && connectExam !== exam
							? 'text-base-content/40'
							: ''} {exam.fk07 && !exam.connected ? 'bg-warning/10' : ''}"
					>
						<td>
							{#if !exam.connected}
								<div class="flex items-center gap-1">
									<span
										class="badge badge-warning badge-sm"
										title="noch nicht mit einer ZPA-Prüfung verbunden"
									>
										unverbunden
									</span>
									<button
										class="btn btn-ghost btn-xs"
										class:btn-active={connectExam === exam}
										title="mit einer ZPA-Prüfung verbinden"
										onclick={() => (connectExam === exam ? cancelConnect() : startConnect(exam))}
									>
										＋ verbinden
									</button>
								</div>
							{:else}
								<div class="flex flex-wrap items-center gap-1">
									{#if exam.plannedZPA}
										<span
											class="badge badge-success badge-sm"
											title="verbunden mit einer geplanten ZPA-Prüfung"
										>
											✓ verbunden (geplante ZPA-Prüfung)
										</span>
									{:else}
										<span
											class="badge badge-ghost badge-sm"
											title="verbunden, aber die ZPA-Prüfung wird nicht geplant (extern/nicht zu planen)"
										>
											✓ verbunden (extern/nicht zu planen)
										</span>
									{/if}
									{#if exam.zpaAncode != null}
										<span
											class="badge badge-outline badge-sm tabular-nums"
											title={exam.zpaAncodeExternal
												? 'verbunden mit einer externen Prüfung (andere Fakultät / gemeinsamer Studiengang)'
												: 'ZPA-Ancode weicht vom Primuss-Ancode ab'}
										>
											{exam.zpaAncodeExternal ? 'extern' : 'ZPA'}
											{exam.zpaAncode}
										</span>
									{/if}
								</div>
							{/if}
						</td>
						<td class="tabular-nums">{exam.ancode}</td>
						<td>{exam.module}</td>
						<td>
							{exam.mainExamer}
							{#if exam.fk07Uncertain}
								<span
									class="badge badge-outline badge-info badge-xs"
									title="vielleicht Fakultät 07: in der Personenliste gibt es diesen Nachnamen auch in einer anderen Fakultät oder bei FK07 nur mit anderem Vornamen — bitte selbst prüfen"
								>
									🎓 FK07?
								</span>
							{:else if exam.fk07}
								<span
									class="badge badge-info badge-xs"
									title="Prüfende:r der Fakultät 07 (Quelle: Teacher.fk) — Abgleich über Nachname + Initiale"
								>
									🎓 FK07
								</span>
							{/if}
						</td>
						<td>{exam.examType}</td>
						{#if searching}<td>
								<span class="badge badge-ghost badge-sm">{exam.program}</span>
							</td>{/if}
						<td class="text-right tabular-nums">
							{exam.studentRegsCount}
						</td>
					</tr>
					{#if connectExam === exam}
						<tr class="bg-base-200/60">
							<td colspan={searching ? 7 : 6}>
								<div class="flex flex-wrap items-center gap-2 py-1">
									<span class="text-sm">
										Primuss <span class="font-mono tabular-nums">{exam.program}/{exam.ancode}</span>
										verbinden mit Ancode (ZPA oder extern):
									</span>
									<input
										type="number"
										class="input input-bordered input-xs w-24 tabular-nums"
										bind:value={connectTarget}
									/>
									{#if connectPreview}
										<span class="text-sm">
											<span class="font-bold text-success">✓</span>
											{connectPreview.module} · {connectPreview.mainExamer}
											{#if connectIsExternal}
												<span class="badge badge-ghost badge-xs">extern</span>
											{/if}
										</span>
									{:else if connectLookupBusy}
										<span class="loading loading-spinner loading-xs"></span>
									{:else}
										<span class="text-sm font-medium text-warning">
											keine Prüfung mit Ancode {connectTarget}
										</span>
									{/if}
									<WriteButton
										class="btn btn-primary btn-xs"
										disabled={connectBusy || connectTarget === '' || !connectPreview}
										onclick={doConnect}
									>
										{connectBusy ? 'verbindet …' : '✓ verbinden'}
									</WriteButton>
									<button class="btn btn-ghost btn-xs" onclick={cancelConnect}>abbrechen</button>
									{#if connectBusy}<span class="loading loading-spinner loading-xs"></span>{/if}
								</div>
								{#if connectError}
									<div class="alert alert-error mt-1 py-1.5 text-sm">
										<span>{connectError}</span>
									</div>
								{/if}
							</td>
						</tr>
					{/if}
				{:else}
					<tr>
						<td colspan={searching ? 7 : 6} class="py-6 text-center text-sm text-base-content/50">
							keine Treffer
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
