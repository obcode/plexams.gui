<!--
	„Aufbau der Datei“: shows the expected header and a made-up example row of a CSV
	upload, on hover or tap, so a file meant for another import is noticed before it is
	uploaded. Renders nothing while the format is unknown.

	Usage: <CsvFormatHint name="exam-times" />  ('joint-exam-list' = faculty exam list)
-->
<script>
	import { csvLine, delimiterName, loadCsvFormat } from '#lib/backup/csvFormats.js';

	/**
	 * @typedef {Object} Props
	 * @property {string} name dataset key, or 'joint-exam-list'
	 * @property {'start' | 'end'} [align] which edge of the button the panel aligns to (default end)
	 */

	/** @type {Props} */
	let { name, align = 'end' } = $props();

	let format = $state(/** @type {import('#lib/backup/csvFormats.js').CsvFormat | null} */ (null));

	$effect(() => {
		let cancelled = false;
		loadCsvFormat(name).then((f) => {
			if (!cancelled) format = f;
		});
		return () => {
			cancelled = true;
		};
	});
</script>

{#if format}
	<div class="dropdown dropdown-hover {align === 'end' ? 'dropdown-end' : ''}">
		<div tabindex="0" role="button" class="btn btn-ghost btn-xs gap-1 font-normal">
			<span aria-hidden="true">ⓘ</span> Aufbau der Datei
		</div>
		<div
			tabindex="-1"
			class="dropdown-content z-30 mt-1 flex w-[min(36rem,90vw)] flex-col gap-2 rounded-box border border-base-300 bg-base-100 p-3 text-sm shadow-lg"
		>
			<div class="font-semibold">{format.title}</div>
			<div class="text-base-content/70">
				Trennzeichen: {delimiterName(format.delimiter)}. Die erste Zeile enthält die Spaltennamen:
			</div>
			<code class="block overflow-x-auto rounded bg-base-200 px-2 py-1 text-xs break-all">
				{csvLine(format.columns, format.delimiter)}
			</code>
			<div class="text-base-content/70">Beispielzeile (ausgedacht):</div>
			<code class="block overflow-x-auto rounded bg-base-200 px-2 py-1 text-xs break-all">
				{csvLine(format.example, format.delimiter)}
			</code>
			{#if format.note}
				<div class="text-xs text-base-content/60">{format.note}</div>
			{/if}
		</div>
	</div>
{/if}
