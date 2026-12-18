<script lang="ts">
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import WriteButton from '#lib/WriteButton.svelte';

	// Gemeinsames Formular zum Anlegen und Bearbeiten eines NTA. Beim Bearbeiten
	// ist die mtknr (Schlüssel) gesperrt. exams/deactivated/lastSemester sind
	// nicht Teil des Inputs und werden serverseitig nicht überschrieben.
	//
	// With `onsubmit` the form saves nothing: it hands the edited NTAInput back
	// (used to correct a proposal of the NTA list import before applying it).

	let {
		mode = 'add',
		nta = null,
		onsaved,
		oncancel,
		onsubmit,
		submitLabel
	}: {
		mode?: string;
		nta?: any;
		onsaved?: (data: any) => void;
		oncancel?: () => void;
		onsubmit?: (input: any) => void;
		submitLabel?: string;
	} = $props();

	const empty = {
		name: '',
		email: '',
		mtknr: '',
		compensation: '',
		deltaDurationPercent: 0,
		needsRoomAlone: false,
		needsHardware: false,
		program: '',
		from: '',
		until: ''
	};

	// „Bescheid vom" wird als DD.MM.YYYY gespeichert, das <input type="date">
	// braucht aber YYYY-MM-DD — daher beim Vorbefüllen/Speichern konvertieren
	// (Speicherformat bleibt DD.MM.YYYY, damit nichts anderes bricht).
	function toISO(d: string) {
		const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d ?? '');
		return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
	}
	function fromISO(d: string) {
		const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d ?? '');
		return m ? `${m[3]}.${m[2]}.${m[1]}` : (d ?? '');
	}

	function pick(n: any) {
		return {
			name: n.name ?? '',
			email: n.email ?? '',
			mtknr: n.mtknr ?? '',
			compensation: n.compensation ?? '',
			deltaDurationPercent: n.deltaDurationPercent ?? 0,
			needsRoomAlone: !!n.needsRoomAlone,
			needsHardware: !!n.needsHardware,
			program: n.program ?? '',
			from: toISO(n.from),
			until: n.until ?? ''
		};
	}

	let form = $state(nta ? pick(nta) : { ...empty });

	let saving = $state(false);
	let errorMsg = $state<string | null>(null);

	// Clientseitige Validierung. E-Mail nur prüfen, wenn ausgefüllt (optional).
	// Die mtknr ist der Schlüssel: nur Ziffern, aber als String übertragen
	// (führende Nullen müssen erhalten bleiben → kein type="number").
	const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	const emailError = $derived(
		form.email && !emailRe.test(form.email) ? 'Ungültige E-Mail-Adresse.' : ''
	);
	const mtknrError = $derived(
		form.mtknr && !/^\d+$/.test(form.mtknr) ? 'Nur Ziffern erlaubt.' : ''
	);
	// Whole percent only: the backend stores an Int.
	const percentError = $derived(
		Number.isInteger(Number(form.deltaDurationPercent)) &&
			Number(form.deltaDurationPercent) >= 0 &&
			Number(form.deltaDurationPercent) <= 100
			? ''
			: 'Ganze Zahl von 0 bis 100.'
	);
	const formValid = $derived(
		form.name.trim() !== '' && /^\d+$/.test(form.mtknr) && !emailError && !percentError
	);

	// Same rounding as the backend: duration * (100 + p) / 100, rounded down.
	function extended(duration: number): number {
		return Math.floor((duration * (100 + (Number(form.deltaDurationPercent) || 0))) / 100);
	}

	async function submit() {
		if (!formValid) {
			errorMsg = 'Bitte die markierten Eingaben prüfen.';
			return;
		}
		const input = {
			...form,
			deltaDurationPercent: Number(form.deltaDurationPercent),
			from: fromISO(form.from)
		};
		if (onsubmit) {
			onsubmit({ ...input, email: input.email.trim() === '' ? null : input.email.trim() });
			return;
		}
		saving = true;
		errorMsg = null;
		const url = mode === 'edit' ? '/api/nta/updateNTA' : '/api/nta/addNTA';
		let data;
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ input })
			});
			data = await res.json().catch(() => ({}));
			if (!res.ok || data?.error) {
				errorMsg = data?.error ?? httpErrorMessage(res.status);
				return;
			}
		} catch (e) {
			errorMsg = clientErrorMessage(e);
			return;
		} finally {
			saving = false;
		}
		onsaved?.(data);
	}
</script>

<div class="flex flex-col gap-3">
	<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">Name</span>
			<input
				type="text"
				placeholder="Name, Vorname"
				class="input input-bordered input-sm"
				bind:value={form.name}
			/>
		</label>

		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">E-Mail</span>
			<input
				type="email"
				placeholder="username@hm.edu"
				class="input input-bordered input-sm {emailError ? 'input-error' : ''}"
				bind:value={form.email}
			/>
			{#if emailError}<span class="text-xs text-error">{emailError}</span>{/if}
		</label>

		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">
				Matrikelnummer {#if mode === 'edit'}<span class="text-base-content/40">
						(gesperrt)
					</span>{/if}
			</span>
			<input
				type="text"
				inputmode="numeric"
				placeholder="MtkNr"
				class="input input-bordered input-sm {mtknrError ? 'input-error' : ''}"
				bind:value={form.mtknr}
				readonly={mode === 'edit'}
				class:input-disabled={mode === 'edit'}
			/>
			{#if mtknrError}<span class="text-xs text-error">{mtknrError}</span>{/if}
		</label>

		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">Studiengang</span>
			<input
				type="text"
				placeholder="Studiengang"
				class="input input-bordered input-sm"
				bind:value={form.program}
			/>
		</label>
	</div>

	<label class="flex flex-col gap-1">
		<span class="text-xs font-medium text-base-content/60">Kompensation</span>
		<textarea
			class="textarea textarea-bordered"
			placeholder="Kompensation"
			bind:value={form.compensation}></textarea>
	</label>

	<div class="flex flex-col gap-1">
		<label for="nta-delta-percent" class="text-xs font-medium text-base-content/60">
			Verlängerung in %
		</label>
		<div class="flex items-center gap-3">
			<input
				type="range"
				min="0"
				max="100"
				step="1"
				class="range range-sm"
				aria-label="Verlängerung in %"
				bind:value={form.deltaDurationPercent}
			/>
			<input
				id="nta-delta-percent"
				type="number"
				min="0"
				max="100"
				step="1"
				class="input input-bordered input-sm w-20 tabular-nums"
				bind:value={form.deltaDurationPercent}
			/>
		</div>
		{#if percentError}
			<span class="text-xs text-error">{percentError}</span>
		{/if}
		<!-- Plexams rounds the extended duration down to whole minutes. -->
		<span class="text-xs text-base-content/60">
			60 → {extended(60)} Min., 90 → {extended(90)} Min. · Ein Drittel mehr Zeit: 34 % eintragen (33 %
			ergäbe 90 → 119 Min.)
		</span>
	</div>

	<div class="flex flex-wrap gap-6">
		<label class="label cursor-pointer justify-start gap-3 px-0">
			<input type="checkbox" class="toggle toggle-sm" bind:checked={form.needsRoomAlone} />
			<span class="label-text">eigener Raum</span>
		</label>
		<label class="label cursor-pointer justify-start gap-3 px-0">
			<input type="checkbox" class="toggle toggle-sm" bind:checked={form.needsHardware} />
			<span class="label-text">spezielle Hardware (PC o. ä.)</span>
		</label>
	</div>

	<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">mit Bescheid vom</span>
			<input type="date" class="input input-bordered input-sm" bind:value={form.from} />
		</label>
		<label class="flex flex-col gap-1">
			<span class="text-xs font-medium text-base-content/60">NTA gilt bis</span>
			<input
				type="text"
				placeholder="Ende"
				class="input input-bordered input-sm"
				bind:value={form.until}
			/>
		</label>
	</div>

	{#if errorMsg}
		<div class="alert alert-error py-2 text-sm"><span>{errorMsg}</span></div>
	{/if}

	<div class="flex justify-end gap-2">
		<button class="btn btn-ghost btn-sm" onclick={() => oncancel?.()} disabled={saving}>
			Abbrechen
		</button>
		{#if onsubmit}
			<button class="btn btn-primary btn-sm" onclick={submit} disabled={!formValid}>
				{submitLabel ?? 'Übernehmen'}
			</button>
		{:else}
			<WriteButton
				class="btn btn-primary btn-sm gap-2"
				onclick={submit}
				disabled={saving || !formValid}
			>
				{#if saving}<span class="loading loading-spinner loading-xs"></span>{/if}
				{mode === 'edit' ? 'Speichern' : 'Hinzufügen'}
			</WriteButton>
		{/if}
	</div>
</div>
