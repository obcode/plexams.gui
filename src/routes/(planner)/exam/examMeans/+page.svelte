<script>
	import { refreshAll } from '$app/navigation';
	import PageIntro from '#lib/help/PageIntro.svelte';
	import Term from '#lib/help/Term.svelte';
	import WriteButton from '#lib/WriteButton.svelte';
	import EmailSender from '#lib/email/EmailSender.svelte';
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import {
		KIND_LABEL,
		MARKED_LABEL,
		STATUS_LABEL,
		filterExamMeans,
		statusBadge
	} from '#lib/exam/examMeans.ts';

	let { data } = $props();

	/** @type {import('#lib/exam/examMeans.ts').ExamMeansFilter} */
	let filter = $state('open');
	let search = $state('');

	let overview = $derived(data.overview);
	let items = $derived(filterExamMeans(overview?.items ?? [], filter, search));

	/** ancode → open panel: 'accept' | 'mail' */
	/** @type {Record<number, string>} */
	let panel = $state({});
	/** @type {Record<number, string>} */
	let notes = $state({});
	/** @type {Record<number, boolean>} */
	let busy = $state({});
	/** @type {Record<number, string>} */
	let errors = $state({});

	/** @param {number} ancode @param {string} name */
	function toggle(ancode, name) {
		panel = { ...panel, [ancode]: panel[ancode] === name ? '' : name };
	}

	/**
	 * @param {number} ancode
	 * @param {string} url
	 * @param {Record<string, any>} body
	 */
	async function post(ancode, url, body) {
		busy = { ...busy, [ancode]: true };
		errors = { ...errors, [ancode]: '' };
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode, ...body })
			});
			const d = await res.json().catch(() => null);
			if (!res.ok || d?.error) {
				errors = { ...errors, [ancode]: d?.error || httpErrorMessage(res.status) };
				return false;
			}
			await refreshAll();
			return true;
		} catch (e) {
			errors = { ...errors, [ancode]: clientErrorMessage(e) };
			return false;
		} finally {
			busy = { ...busy, [ancode]: false };
		}
	}

	/** The markings a planner can set here, with their button labels. */
	/** @type {Array<['EXAHM' | 'SEB' | 'NONE', string]>} */
	const MARKINGS = [
		['EXAHM', 'EXaHM'],
		['SEB', 'SEB'],
		['NONE', 'Papier']
	];

	/** @param {number} ancode @param {'EXAHM' | 'SEB' | 'NONE'} kind */
	const mark = (ancode, kind) => post(ancode, '/api/exam/setExamMeansMarking', { kind });

	/** @param {number} ancode */
	async function accept(ancode) {
		if (await post(ancode, '/api/exam/acceptExamMeansCheck', { note: notes[ancode] ?? '' })) {
			panel = { ...panel, [ancode]: '' };
		}
	}

	/** @param {number} ancode */
	const unaccept = (ancode) => post(ancode, '/api/exam/removeExamMeansCheckAcceptance', {});

	/** @param {string} s */
	const date = (s) =>
		new Date(s).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
</script>

<div class="mt-4 flex flex-col gap-4">
	<PageIntro
		title="Hilfsmittel ↔ EXaHM/SEB"
		count={overview?.open ?? 0}
		help="schritt-examMeansChecked"
	>
		Die Prüfenden tragen in den ersten Semesterwochen im ZPA die Hilfsmittel ihrer Prüfungen ein,
		lange bevor die Anmeldungen kommen. Diese Seite vergleicht sie mit unserer Kennzeichnung als
		<Term id="exahm">EXaHM</Term> oder <Term id="seb">SEB</Term> in den Vorgaben (beim Verknüpfen der
		Vorplanung übernommen): Steht in den Hilfsmitteln „digitale Prüfung“, EXaHM, SEB oder Moodle, die
		Prüfung ist bei uns aber Papier? Oder planen wir sie als Rechnerprüfung, die Hilfsmittel sagen aber
		nichts Digitales mehr? Jede offene Abweichung klärst du hier, bevor die Prüfungsplanungs-Info an die
		Prüfenden geht.
		{#snippet howto()}
			<ol>
				<li>
					Stimmt die Kennzeichnung nicht, setze sie mit „EXaHM“, „SEB“ oder „Papier“ um. Das ändert
					die Vorgabe der Prüfung.
				</li>
				<li>
					Ist alles richtig, obwohl es anders aussieht (z. B. eine Prüfung am eigenen Laptop im
					Labor), drück „Passt so“ und schreib kurz dazu, warum. Ändern sich später die Hilfsmittel
					oder die Kennzeichnung, taucht die Prüfung wieder auf.
				</li>
				<li>
					Unklar? Mit „Nachfrage“ geht eine E-Mail an die/den Prüfende:n (erst Probelauf, dann
					wirklich senden). Offene Abweichungen stehen außerdem automatisch in der
					Prüfungsplanungs-Info.
				</li>
			</ol>
		{/snippet}
	</PageIntro>

	{#if data.loadError}
		<div class="alert alert-error flex-col items-start py-2 text-sm">
			<span class="font-medium">Der Abgleich konnte nicht geladen werden.</span>
			<span class="text-xs break-words opacity-80">{data.loadError}</span>
		</div>
	{:else if overview}
		<p class="text-sm text-base-content/70">
			{#if overview.examsWithMeans === 0}
				Im ZPA sind noch bei keiner Prüfung Hilfsmittel eingetragen. Sie kommen mit dem nächsten
				ZPA-Import (nachts automatisch); die Nacht-Mail meldet, wenn es so weit ist.
			{:else}
				Hilfsmittel eingetragen bei {overview.examsWithMeans} von {overview.examsTotal} ZPA-Prüfungen.
				{#if overview.open === 0}
					<span class="text-success">Keine offenen Abweichungen.</span>
				{:else}
					<span class="text-warning">
						{overview.open === 1
							? 'Eine offene Abweichung'
							: `${overview.open} offene Abweichungen`}.
					</span>
				{/if}
			{/if}
		</p>

		<div class="flex flex-wrap items-center gap-3">
			<div role="tablist" class="tabs tabs-boxed">
				<button
					role="tab"
					class="tab {filter === 'open' ? 'tab-active' : ''}"
					onclick={() => (filter = 'open')}
				>
					offen
				</button>
				<button
					role="tab"
					class="tab {filter === 'deviations' ? 'tab-active' : ''}"
					onclick={() => (filter = 'deviations')}
				>
					alle Abweichungen
				</button>
				<button
					role="tab"
					class="tab {filter === 'all' ? 'tab-active' : ''}"
					onclick={() => (filter = 'all')}
				>
					alle digitalen Prüfungen
				</button>
			</div>
			<input
				class="input input-bordered input-sm w-full sm:w-64"
				placeholder="Ancode, Modul, Prüfer:in"
				bind:value={search}
			/>
		</div>

		{#if !items.length}
			<div class="text-sm text-base-content/50">
				{filter === 'open'
					? 'Nichts offen: Hilfsmittel und Kennzeichnung passen zusammen.'
					: 'Keine passenden Prüfungen.'}
			</div>
		{:else}
			<div class="overflow-x-auto rounded-lg border border-base-300">
				<table class="table table-sm">
					<thead>
						<tr>
							<th>Prüfung</th>
							<th>Hilfsmittel im ZPA</th>
							<th>laut Hilfsmitteln</th>
							<th>bei uns</th>
							<th>Abgleich</th>
						</tr>
					</thead>
					<tbody>
						{#each items as it (it.ancode)}
							<tr class="align-top">
								<td class="min-w-48">
									<div class="font-medium">{it.zpaExam.module}</div>
									<div class="text-xs text-base-content/60">
										{it.zpaExam.mainExamer}, Ancode {it.ancode}
									</div>
									{#if !it.planned}
										<span
											class="badge badge-ghost badge-sm"
											title="Nicht zu planen oder von einer anderen Fakultät geplant: zählt nicht als offen."
										>
											nicht von uns geplant
										</span>
									{/if}
								</td>
								<td class="max-w-72 text-xs">
									{#if it.zpaExam.examMeans.length}
										<ul class="list-inside list-disc">
											{#each it.zpaExam.examMeans as m (m.id)}
												<li>{m.name}</li>
											{/each}
										</ul>
									{/if}
									{#if it.zpaExam.extraExamMeans}
										<div class="mt-1 whitespace-pre-line italic">{it.zpaExam.extraExamMeans}</div>
									{/if}
									{#if !it.zpaExam.examMeans.length && !it.zpaExam.extraExamMeans}
										<span class="text-base-content/50">nichts eingetragen</span>
									{/if}
								</td>
								<td>
									<span class="badge badge-outline badge-sm">{KIND_LABEL[it.detected]}</span>
									{#if it.hits.length}
										<div class="mt-1 text-xs text-base-content/60">{it.hits.join(', ')}</div>
									{/if}
								</td>
								<td>
									<span class="badge badge-outline badge-sm">{MARKED_LABEL[it.marked]}</span>
									{#if it.preplanKind}
										<div
											class="mt-1 text-xs {it.preplanDiffers
												? 'text-warning'
												: 'text-base-content/60'}"
										>
											Vorplanung: {it.preplanKind}{it.preplanDiffers ? ' (weicht ab)' : ''}
										</div>
									{/if}
								</td>
								<td class="min-w-80">
									<span class="badge badge-sm {statusBadge(it)}">{STATUS_LABEL[it.status]}</span>
									{#if it.status !== 'OK'}
										<div class="mt-1 text-xs">{it.message}</div>
									{/if}
									{#if it.acceptance}
										<div
											class="mt-1 text-xs {it.acceptance.stale ? 'text-warning' : 'text-success'}"
										>
											{it.acceptance.stale ? 'Galt nur bis zur letzten Änderung:' : 'Passt so:'}
											{it.acceptance.note}
											<span class="text-base-content/50">
												({it.acceptance.by ?? 'unbekannt'}, {date(it.acceptance.at)})
											</span>
										</div>
									{/if}
									{#if it.inquirySentAt}
										<div class="mt-1 text-xs text-base-content/60">
											Nachfrage verschickt am {date(it.inquirySentAt)}
										</div>
									{/if}

									{#if it.deviation || it.status === 'NO_MEANS'}
										<div class="mt-2 flex flex-wrap gap-1">
											{#each MARKINGS as [kind, label] (kind)}
												<WriteButton
													class="btn btn-xs"
													disabled={busy[it.ancode] || it.marked === kind}
													title="Vorgabe der Prüfung auf {label} setzen"
													onclick={() => mark(it.ancode, kind)}
												>
													{label}
												</WriteButton>
											{/each}
											{#if it.acceptance && !it.acceptance.stale}
												<WriteButton
													class="btn btn-ghost btn-xs"
													disabled={busy[it.ancode]}
													onclick={() => unaccept(it.ancode)}
												>
													„Passt so“ zurücknehmen
												</WriteButton>
											{:else if it.deviation}
												<WriteButton
													class="btn btn-ghost btn-xs"
													disabled={busy[it.ancode]}
													onclick={() => toggle(it.ancode, 'accept')}
												>
													Passt so …
												</WriteButton>
											{/if}
											<button
												class="btn btn-ghost btn-xs"
												onclick={() => toggle(it.ancode, 'mail')}
											>
												Nachfrage …
											</button>
										</div>
									{/if}
									{#if errors[it.ancode]}
										<div class="mt-1 text-xs text-error">{errors[it.ancode]}</div>
									{/if}
								</td>
							</tr>
							{#if panel[it.ancode] === 'accept'}
								<tr>
									<td colspan="5" class="bg-base-200">
										<div class="flex flex-wrap items-center gap-2">
											<input
												class="input input-bordered input-sm w-full sm:w-96"
												placeholder="Warum passt es? z. B. eigener Laptop im Labor, mit Prüfer geklärt"
												bind:value={notes[it.ancode]}
											/>
											<WriteButton
												class="btn btn-primary btn-sm"
												disabled={busy[it.ancode] || !(notes[it.ancode] ?? '').trim()}
												onclick={() => accept(it.ancode)}
											>
												„Passt so“ speichern
											</WriteButton>
											<span class="text-xs text-base-content/60">
												Gilt, bis sich die Hilfsmittel oder die Kennzeichnung ändern.
											</span>
										</div>
									</td>
								</tr>
							{:else if panel[it.ancode] === 'mail'}
								<tr>
									<td colspan="5" class="bg-base-200">
										<EmailSender
											emailKey="sendEmailExamMeansInquiry"
											title="Nachfrage an {it.zpaExam.mainExamer}"
											description="Die E-Mail nennt die eingetragenen Hilfsmittel und die Abweichung und fragt, ob die Prüfung als EXaHM, SEB oder auf Papier stattfindet. Die Antwort kommt per E-Mail an dich. Danach hier umkennzeichnen oder „Passt so“ setzen."
											extraArgs={{ ancode: { type: 'Int!', value: it.ancode } }}
											repeatable
											confirmText="Die Nachfrage wirklich an {it.zpaExam.mainExamer} senden?"
										/>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}
</div>
