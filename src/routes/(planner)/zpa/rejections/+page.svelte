<script>
	import PageIntro from '#lib/help/PageIntro.svelte';
	import Term from '#lib/help/Term.svelte';
	import { groupRejections, KINDS } from '#lib/zpa/rejections.js';

	let { data } = $props();

	/** @type {import('#lib/zpa/rejections.js').Rejection[]} */
	let rejections = $derived(data.rejections);

	/** 'ALL' or one of the KINDS ids */
	let kind = $state(/** @type {string} */ ('ALL'));
	let onlyToPlan = $state(false);
	let search = $state('');

	let counts = $derived(
		Object.fromEntries(KINDS.map((k) => [k.id, rejections.filter((r) => r.kind === k.id).length]))
	);

	let groups = $derived(groupRejections(rejections, { kind, onlyToPlan, search }));
	let planned = $derived(groups.filter((g) => g.examToPlan));
	let notPlanned = $derived(groups.filter((g) => !g.examToPlan));

	/** @typedef {ReturnType<typeof groupRejections>[number]} Group */

	/** which exams are expanded, by ancode; all start collapsed */
	/** @type {Record<string, boolean>} */
	let open = $state({});
	/** @param {boolean} value */
	const setAll = (value) => {
		for (const g of groups) open[g.key] = value;
	};
	/** @type {{ kind: string, program: string, primussAncode: number, ancode?: number | null, module?: string | null, mainExamer?: string | null, students: string[] }[]} */
	let notSent = $derived(data.notSent);
	let notSentCount = $derived(notSent.reduce((n, x) => n + x.students.length, 0));
	const NOT_SENT_KINDS = [
		{
			id: 'OTHER_FACULTY',
			label: 'Sammellisten anderer Fakultäten',
			hint: 'Diese Studierenden (z. B. MUC.DAI) sind nicht im ZPA; ihre Anmeldungen gehen deshalb nicht dorthin.'
		},
		{
			id: 'DUPLICATE',
			label: 'Doppelt angemeldet',
			hint: 'Dieselbe Person steht für dieselbe Prüfung in zwei Sammellisten; ins ZPA geht sie nur einmal. Angezeigt ist die zweite Liste.'
		}
	];
	let shown = $derived(groups.reduce((n, g) => n + g.rows.length, 0));
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<PageIntro title="Abgelehnte Anmeldungen" count={data.rejections.length} help="glossar-zpa">
		Hier stehen die Anmeldungen, die beim letzten Übertragen nicht im <Term id="zpa" /> angekommen sind,
		nach Prüfung geordnet: vom ZPA abgelehnt oder von Plexams gar nicht gesendet, weil die Primuss-Prüfung
		keiner ZPA-Prüfung zugeordnet ist. Alle anderen Anmeldungen sind im ZPA angekommen. Übertragen werden
		nur die Sammellisten der FK07-Studiengänge: Studierende anderer Fakultäten (z. B. MUC.DAI) sind nicht
		im ZPA, ihre Anmeldungen gehen nicht dorthin; sie stehen unten unter „Nicht übertragen“. Die Liste
		ersetzt sich bei jedem neuen Übertragen auf
		<a class="link" href="/zpa/publish">ZPA-Import &amp; Veröffentlichung</a>.
		{#snippet howto()}
			<ol>
				<li>
					<strong>Studiengang passt nicht:</strong> Primuss meldet die Anmeldung in einem anderen Studiengang,
					als im ZPA für die Person eingetragen ist, oft nach einem Studiengangwechsel. Das ZPA nimmt
					sie erst an, wenn beide übereinstimmen; das klärt das Prüfungsamt.
				</li>
				<li>
					<strong>Prüfung im ZPA nicht bekannt:</strong> Der <Term id="ancode" /> aus Primuss steht nicht
					in der Prüfungsliste des ZPA für dieses Semester. Prüfe unter
					<a class="link" href="/exam/connected">Zuordnung ZPA ↔ Primuss</a>, ob die Primuss-Prüfung
					einer ZPA-Prüfung zugeordnet werden muss, oder ob die Prüfung gar nicht über das ZPA
					läuft.
				</li>
				<li>
					<strong>Keiner ZPA-Prüfung zugeordnet:</strong> Die Primuss-Prüfung hängt an keiner
					ZPA-Prüfung. Plexams schickt solche Anmeldungen gar nicht ab, damit sie nicht bei einer
					falschen Prüfung mit derselben Nummer landen. Unter
					<a class="link" href="/exam/connected">Zuordnung ZPA ↔ Primuss</a> zuordnen.
				</li>
				<li>
					Nach einer Korrektur die Anmeldungen erneut übertragen; die Liste hier wird dabei neu
					erstellt.
				</li>
			</ol>
		{/snippet}
	</PageIntro>

	{#if data.rejections.length === 0}
		<div class="alert alert-success py-2 text-sm">
			<span>Beim letzten Übertragen hat das ZPA alle Anmeldungen angenommen.</span>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each KINDS as k}
				<button
					class="flex flex-col items-start gap-1 rounded-lg border bg-base-100 p-3 text-left transition {kind ===
					k.id
						? 'border-primary ring-1 ring-primary'
						: 'border-base-300 hover:border-base-content/30'}"
					onclick={() => (kind = kind === k.id ? 'ALL' : k.id)}
					disabled={counts[k.id] === 0}
				>
					<span class="flex w-full items-center justify-between gap-2">
						<span class="font-medium">{k.label}</span>
						<span class="badge {counts[k.id] ? k.badge : 'badge-ghost'} badge-sm tabular-nums">
							{counts[k.id]}
						</span>
					</span>
					<span class="text-xs text-base-content/60">{k.hint}</span>
				</button>
			{/each}
		</div>

		<div
			class="flex flex-wrap items-center gap-3 rounded-lg border border-base-300 bg-base-100 px-3 py-2"
		>
			<input
				class="input input-sm w-full sm:w-72"
				type="search"
				placeholder="Ancode, Modul, Prüfer:in oder Name"
				bind:value={search}
			/>
			<label class="flex cursor-pointer items-center gap-2 text-sm">
				<input type="checkbox" class="toggle toggle-sm" bind:checked={onlyToPlan} />
				nur von uns geplante Prüfungen
			</label>
			{#if kind !== 'ALL'}
				<button class="btn btn-ghost btn-xs" onclick={() => (kind = 'ALL')}>
					alle Gründe zeigen
				</button>
			{/if}
			<span class="ml-auto text-sm text-base-content/60 tabular-nums">
				{shown} Anmeldungen in {groups.length} Prüfungen
			</span>
		</div>

		{#if groups.length === 0}
			<p class="text-sm text-base-content/60">Keine Anmeldungen passen zum Filter.</p>
		{:else}
			<div class="flex flex-wrap gap-2">
				<button class="btn btn-ghost btn-xs" onclick={() => setAll(true)}>alle aufklappen</button>
				<button class="btn btn-ghost btn-xs" onclick={() => setAll(false)}>alle zuklappen</button>
			</div>
		{/if}

		{#if planned.length}
			<h2 class="text-xl font-semibold">
				Von uns geplante Prüfungen
				<span class="badge badge-success badge-sm align-middle tabular-nums">{planned.length}</span>
			</h2>
			<div class="flex flex-col gap-2">
				{#each planned as g (g.key)}
					{@render exam(g)}
				{/each}
			</div>
		{/if}

		{#if notPlanned.length}
			<h2 class="mt-2 text-xl font-semibold text-base-content/60">
				Nicht von uns geplante Prüfungen
				<span class="badge badge-ghost badge-sm align-middle tabular-nums">
					{notPlanned.length}
				</span>
			</h2>
			<p class="-mt-2 text-sm text-base-content/60">
				Prüfungen, die nicht unter „Prüfungen auswählen &amp; Vorgaben“ zum Planen ausgewählt sind
				oder die das ZPA gar nicht kennt.
			</p>
			<div class="flex flex-col gap-2 opacity-70">
				{#each notPlanned as g (g.key)}
					{@render exam(g)}
				{/each}
			</div>
		{/if}
	{/if}

	{#if notSent.length}
		<section class="mt-2 flex flex-col gap-2">
			<h2 class="text-xl font-semibold">
				Nicht übertragen
				<span class="badge badge-info badge-sm align-middle tabular-nums">{notSentCount}</span>
			</h2>
			<p class="text-sm text-base-content/60">
				Hinweise, keine Fehler: Diese Anmeldungen lässt Plexams beim Übertragen bewusst weg. Die
				Liste entsteht aus dem aktuellen Stand, nicht aus dem letzten Übertragen.
			</p>
			{#each NOT_SENT_KINDS as k}
				{@const items = notSent.filter((n) => n.kind === k.id)}
				{#if items.length}
					<div class="flex flex-col gap-1 rounded-lg border border-info/40 bg-info/5 p-3">
						<div class="font-medium">
							{k.label}
							<span class="text-sm font-normal text-base-content/60">
								— {items.reduce((sum, n) => sum + n.students.length, 0)} Anmeldungen
							</span>
						</div>
						<p class="text-sm text-base-content/70">{k.hint}</p>
						<ul class="mt-1 flex flex-col gap-1 text-sm">
							{#each items as n (n.kind + n.program + n.primussAncode)}
								<li>
									<details>
										<summary class="cursor-pointer">
											<span class="font-mono">{n.program}/{n.primussAncode}</span>
											{n.module ?? 'Modul unbekannt'}
											{#if n.mainExamer}<span class="text-base-content/60">
													· {n.mainExamer}
												</span>{/if}
											{#if n.ancode}
												<span class="text-base-content/60">· in Plexams Prüfung {n.ancode}</span>
											{/if}
											<span class="badge badge-ghost badge-sm tabular-nums">
												{n.students.length}
											</span>
										</summary>
										<p class="mt-1 pl-4 text-base-content/70">{n.students.join(', ')}</p>
									</details>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			{/each}
		</section>
	{/if}
</div>

{#snippet exam(/** @type {Group} */ g)}
	<details class="group rounded-lg border border-base-300 bg-base-100" bind:open={open[g.key]}>
		<summary
			class="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 hover:bg-base-200/50"
		>
			<svg
				class="h-4 w-4 shrink-0 text-base-content/40 transition group-open:rotate-90"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
			</svg>
			<span class="font-mono font-semibold">{g.label}</span>
			{#if g.kind === 'NOT_CONNECTED'}
				<span
					class="badge badge-neutral badge-xs"
					title="Primuss-Nummer, keiner ZPA-Prüfung zugeordnet"
				>
					Primuss
				</span>
			{/if}
			<span class="font-medium">{g.module ?? 'Modul unbekannt'}</span>
			{#if g.mainExamer}
				<span class="text-sm text-base-content/60">{g.mainExamer}</span>
			{/if}
			{#if !g.examInZPA && g.kind !== 'NOT_CONNECTED'}
				<span class="badge {g.examExternal ? 'badge-info' : 'badge-warning'} badge-xs">
					{g.examExternal ? 'andere Fakultät' : 'nicht im ZPA'}
				</span>
			{/if}
			<span class="ml-auto flex items-center gap-1.5">
				{#each KINDS as k}
					{@const n = g.rows.filter((r) => r.kind === k.id).length}
					{#if n}
						<span class="badge {k.badge} badge-sm tabular-nums" title={k.label}>{n}</span>
					{/if}
				{/each}
			</span>
		</summary>
		<div class="flex flex-col gap-2 border-t border-base-300 px-4 pt-2 pb-4">
			{#if g.examInZPA}
				<a class="link text-sm" href="/exam/examsToPlan?ancode={g.ancode}">
					in „Prüfungen auswählen &amp; Vorgaben“ öffnen
				</a>
			{/if}
			{#if g.exam}
				<div class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-base-content/70">
					{#if g.exam.examTypeFull}<span>{g.exam.examTypeFull}</span>{/if}
					{#if g.exam.duration}<span>{g.exam.duration} Minuten</span>{/if}
					{#if g.exam.isRepeaterExam}<span>Wiederholungsprüfung</span>{/if}
					{#if g.exam.faculty}<span>{g.exam.faculty}</span>{/if}
					{#if g.exam.groups?.length}<span>Gruppen: {g.exam.groups.join(', ')}</span>{/if}
				</div>
			{/if}
			<div class="flex flex-wrap gap-1.5">
				{#if g.kind === 'NOT_CONNECTED'}
					<span class="badge badge-neutral badge-sm">keiner ZPA-Prüfung zugeordnet</span>
				{:else if g.examInZPA}
					<span class="badge badge-outline badge-sm">im ZPA</span>
				{:else if g.examExternal}
					<span class="badge badge-info badge-sm">Prüfung einer anderen Fakultät</span>
				{:else}
					<span class="badge badge-warning badge-sm">nicht im ZPA</span>
				{/if}
				{#if g.examToPlan}
					<span class="badge badge-success badge-sm">von uns geplant</span>
				{:else}
					<span class="badge badge-ghost badge-sm">nicht von uns geplant</span>
				{/if}
				{#if g.primussPrograms.length}
					<span class="badge badge-ghost badge-sm">
						in Primuss bei {g.primussPrograms.join(', ')}
					</span>
				{:else}
					<span class="badge badge-ghost badge-sm">in Primuss nicht gefunden</span>
				{/if}
				{#if !g.module}
					<span class="text-xs text-base-content/60">
						Weder ZPA noch Primuss kennen einen Modulnamen zu diesem Ancode.
					</span>
				{:else if !g.examInZPA && !g.examExternal}
					<span class="text-xs text-base-content/60">Modulname aus Primuss</span>
				{/if}
			</div>
			<div class="overflow-x-auto">
				<table class="table table-zebra table-sm">
					<thead>
						<tr>
							<th>Name</th>
							<th>Studiengang</th>
							<th>Grund</th>
						</tr>
					</thead>
					<tbody>
						{#each g.rows as r}
							<tr>
								<td class="whitespace-nowrap">{r.name || 'nicht unter den Anmeldungen'}</td>
								<td class="whitespace-nowrap">
									{r.program}
									{#if r.zpaProgram}
										<span class="text-base-content/50">→ ZPA:</span>&nbsp;{r.zpaProgram}
									{/if}
								</td>
								<td>
									<span class="badge {KINDS.find((k) => k.id === r.kind)?.badge} badge-xs mr-1"
									></span>
									{r.reason}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</details>
{/snippet}
