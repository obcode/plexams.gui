<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { refreshAll } from '$app/navigation';
	import WriteButton from '#lib/WriteButton.svelte';

	let { data } = $props();

	let permIds = $derived(new Set(data.permanent.map((/** @type {any} */ p) => p.teacherID)));
	let addable = $derived(data.candidates.filter((/** @type {any} */ t) => !permIds.has(t.id)));
	let addableOthers = $derived(data.others.filter((/** @type {any} */ t) => !permIds.has(t.id)));

	let teacherID = $state(0);
	let reason = $state('');
	let validFrom = $state('');
	let validUntil = $state('');
	let busy = $state(false);
	let error = $state('');

	/**
	 * Gültigkeitsfenster für die Anzeige formatieren.
	 * @param {string | null} from
	 * @param {string | null} until
	 */
	function windowLabel(from, until) {
		if (from && until) return `${from} – ${until}`;
		if (from) return `ab ${from}`;
		if (until) return `bis ${until}`;
		return 'unbefristet';
	}

	async function add() {
		const id = Number(teacherID);
		const r = reason.trim();
		if (!id || !r) return;
		// Namen der gewählten Person mitschicken (Backend ergänzt ihn, falls leer)
		const t = [...data.candidates, ...data.others].find((/** @type {any} */ x) => x.id === id);
		const name = t ? t.fullname || t.shortname : '';
		busy = true;
		error = '';
		try {
			const res = await fetch('/api/invigilator/setPermanentNonInvigilator', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ teacherID: id, name, reason: r, validFrom, validUntil })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				error = result?.error ?? httpErrorMessage(res.status);
				return;
			}
			teacherID = 0;
			reason = '';
			validFrom = '';
			validUntil = '';
			await refreshAll();
		} catch (e) {
			error = clientErrorMessage(e);
		} finally {
			busy = false;
		}
	}

	/**
	 * Gültigkeitsfenster eines bestehenden Eintrags ändern (Upsert per teacherID).
	 * So wird „ab diesem Semester keine Aufsicht mehr" per validUntil erledigt,
	 * ohne den Eintrag zu löschen.
	 * @param {any} p
	 * @param {{ validFrom?: string | null, validUntil?: string | null }} patch
	 */
	async function saveWindow(p, patch) {
		error = '';
		try {
			const res = await fetch('/api/invigilator/setPermanentNonInvigilator', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					teacherID: p.teacherID,
					name: p.name,
					reason: p.reason,
					validFrom: 'validFrom' in patch ? patch.validFrom : p.validFrom,
					validUntil: 'validUntil' in patch ? patch.validUntil : p.validUntil
				})
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				error = result?.error ?? httpErrorMessage(res.status);
				return;
			}
			await refreshAll();
		} catch (e) {
			error = clientErrorMessage(e);
		}
	}

	/** @param {any} p */
	async function remove(p) {
		if (!confirm(`Permanente Nicht-Aufsicht für ${p.name} wirklich löschen?`)) return;
		error = '';
		try {
			const res = await fetch('/api/invigilator/removePermanentNonInvigilator', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ teacherID: p.teacherID })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				error = result?.error ?? httpErrorMessage(res.status);
				return;
			}
			await refreshAll();
		} catch (e) {
			error = clientErrorMessage(e);
		}
	}
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<h1 class="text-2xl font-semibold">Dauerhaft keine Aufsicht</h1>
		<span class="badge badge-primary badge-lg tabular-nums">{data.permanent.length}</span>
		<span class="text-sm text-faint"> global, semesterübergreifend — z. B. pensioniert </span>
	</div>

	<p class="max-w-3xl text-sm text-muted">
		Wer hier steht, macht semesterübergreifend keine Aufsichten und braucht keinen
		semesterspezifischen Eintrag. Semesterbezogene Constraints stehen unter
		<a class="link" href="/plan/invigilation/constraints">Aufsichten-Constraints</a>. Über „gültig
		von" / „gültig bis" lässt sich das Ganze auf ein Semesterfenster begrenzen (leer = offen).
		Eintragen lassen sich alle Lehrenden, auch wer derzeit ohnehin keine Aufsicht macht, etwa weil
		das ZPA die Person einer anderen Fakultät zuordnet. Der Eintrag gilt dann auch, wenn sich das
		wieder ändert.
	</p>

	<!-- Hinzufügen -->
	<div class="flex flex-wrap items-end gap-2 rounded-lg border border-base-300 bg-base-100 p-3">
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-muted">Person</span>
			<select class="select select-bordered select-sm w-64" bind:value={teacherID}>
				<option value={0}>Person wählen…</option>
				<optgroup label="kommen für Aufsichten in Frage">
					{#each addable as t}
						<option value={t.id}>{t.shortname} ({t.fullname})</option>
					{/each}
				</optgroup>
				<optgroup label="derzeit ohnehin keine Aufsicht">
					{#each addableOthers as t}
						<option value={t.id}>{t.shortname} ({t.fullname}){t.fk ? ` – ${t.fk}` : ''}</option>
					{/each}
				</optgroup>
			</select>
		</label>
		<label class="flex flex-1 flex-col gap-1">
			<span class="text-xs font-medium text-muted">Grund (Pflicht)</span>
			<input
				type="text"
				class="input input-bordered input-sm w-full"
				placeholder="z. B. pensioniert"
				bind:value={reason}
			/>
		</label>
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-muted">gültig von</span>
			<select class="select select-bordered select-sm w-32" bind:value={validFrom}>
				<option value="">— offen —</option>
				{#each data.semesters as s}
					<option value={s}>{s}</option>
				{/each}
			</select>
		</label>
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-muted">gültig bis</span>
			<select class="select select-bordered select-sm w-32" bind:value={validUntil}>
				<option value="">— offen —</option>
				{#each data.semesters as s}
					<option value={s}>{s}</option>
				{/each}
			</select>
		</label>
		<WriteButton
			class="btn btn-neutral btn-sm"
			disabled={!teacherID || !reason.trim() || busy}
			onclick={add}
		>
			{busy ? 'speichert…' : 'permanent ausschließen'}
		</WriteButton>
	</div>

	{#if error}
		<div class="alert alert-error py-2 text-sm"><span>{error}</span></div>
	{/if}

	{#if data.permanent.length}
		<div class="overflow-x-auto rounded-lg border border-base-300">
			<table class="table table-sm">
				<thead>
					<tr>
						<th>Person</th>
						<th>Grund</th>
						<th>Gültigkeit</th>
						<th>gültig von</th>
						<th>gültig bis</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each data.permanent as p (p.teacherID)}
						<tr class="hover">
							<td class="font-medium">{p.name}</td>
							<td class="text-muted">{p.reason}</td>
							<td class="whitespace-nowrap">
								<span class="badge badge-ghost badge-sm tabular-nums">
									{windowLabel(p.validFrom, p.validUntil)}
								</span>
							</td>
							<td>
								<select
									class="select select-bordered select-xs w-28"
									value={p.validFrom ?? ''}
									onchange={(e) => saveWindow(p, { validFrom: e.currentTarget.value || null })}
								>
									<option value="">— offen —</option>
									{#each data.semesters as s}
										<option value={s}>{s}</option>
									{/each}
								</select>
							</td>
							<td>
								<select
									class="select select-bordered select-xs w-28"
									value={p.validUntil ?? ''}
									onchange={(e) => saveWindow(p, { validUntil: e.currentTarget.value || null })}
								>
									<option value="">— offen —</option>
									{#each data.semesters as s}
										<option value={s}>{s}</option>
									{/each}
								</select>
							</td>
							<td class="text-right">
								<WriteButton class="btn btn-ghost btn-xs text-error-ink" onclick={() => remove(p)}>
									löschen
								</WriteButton>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<div class="text-sm text-faint">keine</div>
	{/if}
</div>
