<!--
	The latest manual changes to exam times (setExamTime, fixExamTime and their undos)
	with an undo button each. The backend decides what can be undone (`undoable`): not
	undone yet and the exam still where the change put it.
-->
<script>
	import WriteButton from '#lib/WriteButton.svelte';
	import { refreshAll } from '$app/navigation';
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { starttimeLabel } from '#lib/exam/setExamTime.ts';

	/**
	 * @typedef {Object} Props
	 * @property {any[]} changes
	 * @property {() => void} [onundone] called after a successful undo (rebuild the grid)
	 */

	/** @type {Props} */
	let { changes = [], onundone } = $props();

	let open = $state(false);
	let busyId = $state(/** @type {number | null} */ (null));
	let error = $state('');

	let undoableCount = $derived(changes.filter((c) => c.undoable).length);

	/** @param {string | null | undefined} iso */
	function when(iso) {
		return starttimeLabel(iso) || 'ohne Termin';
	}

	/** @param {string | null | undefined} user */
	function who(user) {
		if (!user) return '';
		return user.split('@')[0];
	}

	/** @param {any} c */
	function what(c) {
		if (c.operation === 'undo') return 'rückgängig';
		if (c.operation === 'fixExamTime') return 'fixiert';
		return 'verschoben';
	}

	/** @param {any} c */
	async function undo(c) {
		if (busyId !== null) return;
		busyId = c.id;
		error = '';
		try {
			const res = await fetch('/api/exam/undoExamTimeChange', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ id: c.id })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				error = d?.error || httpErrorMessage(res.status);
				await refreshAll();
				return;
			}
			await refreshAll();
			onundone?.();
		} catch (e) {
			error = clientErrorMessage(e);
		} finally {
			busyId = null;
		}
	}
</script>

<details class="rounded-lg border border-base-300 text-sm" bind:open>
	<summary class="cursor-pointer select-none px-3 py-2 font-medium">
		Letzte Änderungen von Hand
		<span class="font-normal text-base-content/60">
			({changes.length === 0
				? 'noch keine'
				: `${changes.length}, davon ${undoableCount} rückgängig zu machen`})
		</span>
	</summary>
	<div class="flex flex-col gap-2 px-3 pb-3">
		<p class="max-w-3xl text-xs text-base-content/60">
			Jedes Verschieben und Fixieren einer Prüfung von Hand, neueste zuerst. „Rückgängig“ setzt die
			Prüfung auf ihren alten Termin zurück, auch die Fixierung wie vorher. Das geht nur, solange
			die Prüfung noch dort liegt, wohin die Änderung sie gesetzt hat; sonst zuerst die neuere
			Änderung rückgängig machen. Was „Terminplan generieren“ verschiebt, steht hier nicht.
		</p>
		{#if error}<div class="text-xs text-error">{error}</div>{/if}
		{#if changes.length > 0}
			<div class="overflow-x-auto">
				<table class="table table-xs">
					<thead>
						<tr>
							<th>Wann</th>
							<th>Wer</th>
							<th>Prüfung</th>
							<th>Was</th>
							<th>von</th>
							<th>nach</th>
							<th></th>
						</tr>
					</thead>
					<tbody>
						{#each changes as c (c.id)}
							<tr class={c.undoneAt ? 'text-base-content/40' : ''}>
								<td class="whitespace-nowrap">{starttimeLabel(c.time)}</td>
								<td class="whitespace-nowrap">{who(c.user)}</td>
								<td>
									<span class="font-mono">{c.ancode}</span>
									{c.module ?? ''}
									{#if c.mainExamer}
										<span class="text-base-content/50">({c.mainExamer})</span>
									{/if}
								</td>
								<td class="whitespace-nowrap">{what(c)}</td>
								<td class="whitespace-nowrap">
									{when(c.oldStarttime)}{c.oldLocked ? ' 🔒' : ''}
								</td>
								<td class="whitespace-nowrap">
									{when(c.newStarttime)}{c.newLocked ? ' 🔒' : ''}
								</td>
								<td class="whitespace-nowrap">
									{#if c.undoneAt}
										<span title={c.undoneBy ? `von ${who(c.undoneBy)}` : undefined}>
											rückgängig gemacht
										</span>
									{:else if c.undoable}
										<WriteButton
											class="btn btn-outline btn-xs"
											disabled={busyId !== null}
											title="Setzt Ancode {c.ancode} zurück auf {when(c.oldStarttime)}."
											onclick={() => undo(c)}
										>
											{busyId === c.id ? '…' : '↶ rückgängig'}
										</WriteButton>
									{:else}
										<span
											class="text-base-content/50"
											title="Die Prüfung wurde seitdem erneut verschoben."
										>
											überholt
										</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</details>
