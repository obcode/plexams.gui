<script>
	import { page } from '$app/state';
	import { isViewer } from '#lib/auth.js';
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import {
		combineStarttime,
		dayLabel,
		isStandardStarttime,
		starttimeHHMM,
		starttimeLabel
	} from '#lib/exam/setExamTime.ts';
	import Term from '#lib/help/Term.svelte';
	import WriteButton from '#lib/WriteButton.svelte';

	// Fix an exam's time, or release the fix, right where its constraints are edited.
	// A fix is a locked plan entry -- the same thing a fixed pre-planned exam gets when
	// it is linked to its ancode -- so an exam that arrives after the Vorplanung needs no
	// pre-planned exam just to be fixed. Every action here is saved at once; it is not
	// part of the constraints form around it.

	/**
	 * @typedef {{starttime: string, locked: boolean, phaseFixed?: boolean}} Entry
	 * @typedef {Object} Props
	 * @property {number} ancode
	 * @property {string} [name] "Modul (Prüfer:in, Ancode 123)", for the confirm dialog
	 * @property {Entry | null} [planEntry] the exam's plan entry, if it has a time
	 * @property {{date: string}[]} [days] exam days of the semester
	 * @property {{start: string}[]} [starttimes] standard start times of the semester
	 * @property {string} [blocked] why this exam cannot be fixed here ('' = it can)
	 * @property {boolean} [computerExam] EXaHM/SEB: the time has to lie in a booked window
	 * @property {(entry: Entry) => void} [onchanged]
	 */

	/** @type {Props} */
	let {
		ancode,
		name = '',
		planEntry = null,
		days = [],
		starttimes = [],
		blocked = '',
		computerExam = false,
		onchanged
	} = $props();

	/** @param {string | null | undefined} iso */
	const dayPart = (iso) => String(iso ?? '').slice(0, 10);

	let standardTimes = $derived(starttimes.map((s) => (s.start ?? '').slice(0, 5)));

	// The entry as this box last saved it; the surrounding dialog keeps its snapshot.
	// svelte-ignore state_referenced_locally
	let entry = $state(planEntry);
	// svelte-ignore state_referenced_locally
	let picking = $state(!planEntry);
	// svelte-ignore state_referenced_locally
	let day = $state(dayPart(planEntry?.starttime));
	let timeChoice = $state(initialTimeChoice());
	// svelte-ignore state_referenced_locally
	let otherTime = $state(starttimeHHMM(planEntry?.starttime));
	let busy = $state(false);
	let error = $state('');

	function initialTimeChoice() {
		const hm = starttimeHHMM(planEntry?.starttime);
		if (!hm) return '';
		return isStandardStarttime(planEntry?.starttime, standardTimes) ? hm : 'other';
	}

	let viewer = $derived(isViewer(page.data?.me));
	let readOnly = $derived(page.data?.readOnly ?? false);
	let chosenTime = $derived(timeChoice === 'other' ? otherTime : timeChoice);
	let chosenDay = $derived(days.find((d) => dayPart(d.date) === day));
	let chosenStart = $derived(
		chosenDay && chosenTime ? combineStarttime(chosenDay.date, chosenTime, chosenDay.date) : ''
	);
	let unchanged = $derived(
		!!entry?.locked &&
			!!chosenStart &&
			starttimeLabel(chosenStart) === starttimeLabel(entry.starttime)
	);
	let who = $derived(name || `Ancode ${ancode}`);

	/** @param {string} path @param {Record<string, any>} body @param {string} field */
	async function send(path, body, field) {
		if (busy) return;
		busy = true;
		error = '';
		try {
			const res = await fetch(path, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode, ...body })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error || !d?.[field]) {
				error = d?.error || httpErrorMessage(res.status);
				return;
			}
			entry = {
				starttime: d[field].starttime,
				locked: !!d[field].locked,
				phaseFixed: !!d[field].phaseFixed
			};
			picking = false;
			onchanged?.(entry);
		} catch (e) {
			error = clientErrorMessage(e);
		} finally {
			busy = false;
		}
	}

	const fix = () => send('/api/exam/fixExamTime', { starttime: chosenStart }, 'fixExamTime');
	const lock = () => send('/api/exam/setExamLocked', { locked: true }, 'setExamLocked');
	function release() {
		if (!entry) return;
		if (
			!confirm(
				`Fixierung von ${who} aufheben?\n\nDer Termin ${starttimeLabel(entry.starttime)} bleibt eingetragen, aber „Terminplan generieren“ darf die Prüfung dann verschieben.`
			)
		)
			return;
		send('/api/exam/setExamLocked', { locked: false }, 'setExamLocked');
	}
	function startPicking() {
		day = dayPart(entry?.starttime);
		picking = true;
	}
</script>

<div class="mt-3 flex flex-col gap-2 rounded-lg border border-base-300 p-2">
	<div class="flex flex-wrap items-baseline gap-x-2">
		<span class="text-xs font-medium text-base-content/60">
			Termin <Term id="fixieren">fixieren</Term>
		</span>
		{#if !blocked && !viewer}
			<span class="text-xs text-base-content/50">
				wird sofort gespeichert, unabhängig von „Speichern“ unten
			</span>
		{/if}
	</div>

	{#if entry}
		<div class="text-sm">
			{#if entry.locked}
				🔒 Fixiert auf <span class="font-medium tabular-nums">
					{starttimeLabel(entry.starttime)}
				</span>. „Terminplan generieren“ lässt die Prüfung an diesem Termin.
			{:else}
				📌 Im Plan am <span class="font-medium tabular-nums">
					{starttimeLabel(entry.starttime)}
				</span>, aber nicht fixiert: „Terminplan generieren“ darf die Prüfung verschieben.
			{/if}
		</div>
		{#if entry.phaseFixed}
			<div class="text-xs text-base-content/60">
				🏗️ Der Termin stammt aus „EXaHM/SEB in T-Bau planen“ und hat dort schon Räume. Verschieben
				kannst du die Prüfung im <a class="link" href="/plan/exams">Prüfungsplan</a>.
			</div>
		{/if}
	{:else if !blocked}
		<div class="text-sm text-base-content/70">
			Noch kein Termin. Steht der Termin dieser Prüfung schon fest, trägst du ihn hier ein;
			„Terminplan generieren“ plant dann alle anderen Prüfungen darum herum.
		</div>
	{/if}

	{#if blocked}
		<div class="text-sm text-base-content/70">{blocked}</div>
	{:else if !viewer}
		{#if picking}
			<div class="flex flex-wrap items-center gap-2">
				<select
					class="select select-bordered select-sm w-full sm:w-40"
					aria-label="Prüfungstag"
					bind:value={day}
					disabled={busy || readOnly}
				>
					<option value="">Tag wählen …</option>
					{#each days as d (d.date)}
						<option value={dayPart(d.date)}>{dayLabel(d.date)}</option>
					{/each}
				</select>
				<select
					class="select select-bordered select-sm w-full sm:w-40"
					aria-label="Anfangszeit"
					bind:value={timeChoice}
					disabled={busy || readOnly}
				>
					<option value="">Uhrzeit wählen …</option>
					{#each standardTimes as t (t)}
						<option value={t}>{t} Uhr</option>
					{/each}
					<option value="other">andere Uhrzeit …</option>
				</select>
				{#if timeChoice === 'other'}
					<input
						type="time"
						class="input input-bordered input-sm w-full sm:w-28"
						aria-label="andere Uhrzeit"
						bind:value={otherTime}
						disabled={busy || readOnly}
					/>
				{/if}
				<WriteButton
					class="btn btn-primary btn-sm"
					disabled={busy || !chosenStart || unchanged}
					onclick={fix}
				>
					{busy ? '…' : '🔒 Termin fixieren'}
				</WriteButton>
				{#if entry}
					<button class="btn btn-ghost btn-sm" disabled={busy} onclick={() => (picking = false)}>
						abbrechen
					</button>
				{/if}
			</div>
			{#if timeChoice === 'other' && otherTime && !standardTimes.includes(otherTime)}
				<div class="text-xs text-warning">
					{otherTime} ist keine der Anfangszeiten des Semesters. Das geht, die Prüfung liegt dann aber
					außerhalb des Rasters.
				</div>
			{/if}
			{#if computerExam}
				<div class="text-xs text-base-content/60">
					EXaHM- und SEB-Prüfungen brauchen einen Termin, zu dem T-Bau-Räume in Anny gebucht sind.
					Ob das passt, zeigt dir „Terminplanung validieren“.
				</div>
			{/if}
		{:else if entry}
			<div class="flex flex-wrap items-center gap-2">
				{#if entry.locked}
					<WriteButton
						class="btn btn-outline btn-sm"
						disabled={busy}
						onclick={release}
						title="Gibt den Termin wieder frei: „Terminplan generieren“ darf die Prüfung dann verschieben."
					>
						{busy ? '…' : '🔓 Fixierung aufheben'}
					</WriteButton>
				{:else}
					<WriteButton
						class="btn btn-primary btn-sm"
						disabled={busy}
						onclick={lock}
						title="„Terminplan generieren“ lässt die Prüfung dann an ihrem Termin."
					>
						{busy ? '…' : '🔒 Termin fixieren'}
					</WriteButton>
				{/if}
				{#if !entry.phaseFixed}
					<WriteButton class="btn btn-ghost btn-sm" disabled={busy} onclick={startPicking}>
						{entry.locked ? 'Termin ändern' : 'anderen Termin fixieren'}
					</WriteButton>
				{/if}
			</div>
		{/if}
	{/if}

	{#if error}<div class="text-xs text-error">{error}</div>{/if}
</div>
