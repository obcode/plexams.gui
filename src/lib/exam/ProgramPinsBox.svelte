<script>
	// „Studiengänge festhalten“: je gemeinsamem Studiengang ein Schalter. Festgehalten
	// lässt „Terminplan generieren“ (auch „nur verbessern“) alle unsere Prüfungen, die
	// Studierende dieses Studiengangs schreiben, an ihrem Termin. Unabhängig von den
	// einzeln fixierten Prüfungen (🔒): Lösen hebt keine 🔒 auf.
	import { refreshAll } from '$app/navigation';
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';

	/**
	 * @type {{
	 *   pins?: { program: string, jointFaculty: string | null, pinned: boolean, ancodes: number[], withTime: number }[],
	 *   pinsError?: string
	 * }}
	 */
	let { pins = [], pinsError = '' } = $props();

	/** @type {string} Studiengang, der gerade umgeschaltet wird */
	let busy = $state('');
	let error = $state('');

	/** @param {string} program @param {boolean} pinned */
	async function setPinned(program, pinned) {
		busy = program;
		error = '';
		try {
			const res = await fetch('/api/exam/setProgramPinned', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ program, pinned })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				error = d?.error || httpErrorMessage(res.status);
				return;
			}
			await refreshAll();
		} catch (e) {
			error = clientErrorMessage(e);
		} finally {
			busy = '';
		}
	}
</script>

{#if pinsError}
	<p class="text-sm text-warning">{pinsError}</p>
{:else if pins.length}
	<div class="flex flex-col gap-2 rounded-lg border border-base-300 bg-base-100 p-4">
		<h2 class="font-semibold">Studiengänge festhalten</h2>
		<p class="text-xs text-base-content/60">
			Sind die Termine eines gemeinsamen Studiengangs mit den anderen Fakultäten abgestimmt, halte
			ihn hier fest. Dann lässt „Terminplan generieren“, auch mit „bestehenden Plan nur verbessern“,
			alle <strong>unsere</strong> Prüfungen an ihrem Termin, die Studierende dieses Studiengangs schreiben,
			und „Generierten Terminplan zurücksetzen“ lässt sie stehen. Schreiben auch Studierende anderer Studiengänge
			eine dieser Prüfungen, liegt sie für alle fest. Lösen hebt keine einzeln fixierte Prüfung (🔒) auf.
		</p>
		<ul class="flex flex-col gap-2">
			{#each pins as pin (pin.program)}
				<li class="flex flex-wrap items-center gap-x-3 gap-y-1">
					<label class="flex cursor-pointer items-center gap-2">
						<input
							type="checkbox"
							class="toggle toggle-sm toggle-primary"
							checked={pin.pinned}
							disabled={busy !== '' || (!pin.pinned && pin.withTime === 0)}
							onchange={(e) => setPinned(pin.program, e.currentTarget.checked)}
						/>
						<span class="font-medium">{pin.program}</span>
						{#if pin.jointFaculty}
							<span class="badge badge-ghost badge-sm">{pin.jointFaculty}</span>
						{/if}
					</label>
					<span class="text-sm text-base-content/70">
						{#if pin.ancodes.length === 0}
							keine unserer Prüfungen
						{:else}
							{pin.ancodes.length}
							{pin.ancodes.length === 1 ? 'Prüfung' : 'Prüfungen'} von uns{#if pin.withTime < pin.ancodes.length},
								{pin.withTime} davon mit Termin{/if}
						{/if}
					</span>
					{#if pin.pinned}
						<span class="badge badge-primary badge-sm">festgehalten</span>
					{/if}
					{#if busy === pin.program}
						<span class="loading loading-spinner loading-xs"></span>
					{/if}
					{#if pin.ancodes.length}
						<details class="w-full sm:w-auto">
							<summary class="cursor-pointer text-xs text-base-content/50">welche?</summary>
							<div class="mt-1 flex flex-wrap gap-1">
								{#each pin.ancodes as a}
									<a
										href="/exam/assembledExams/{a}"
										class="badge badge-outline badge-sm tabular-nums hover:badge-primary"
									>
										{a}
									</a>
								{/each}
							</div>
						</details>
					{/if}
				</li>
			{/each}
		</ul>
		{#if error}<p class="text-sm text-error">{error}</p>{/if}
	</div>
{/if}
