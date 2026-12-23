<script>
	/**
	 * @typedef {Object} Props
	 * @property {any} req
	 * @property {boolean} [busy]
	 * @property {() => void} [onapprove]
	 * @property {() => void} [onactive]
	 * @property {() => void} [onedittime]
	 * @property {boolean} [mailed] - die erste Anfrage-Mail ist verschickt: zeigen, was die
	 *   nächste Änderungsmail zu dieser Anfrage sagen würde
	 */

	/** @type {Props} */
	let { req, busy = false, onapprove, onactive, onedittime, mailed = false } = $props();

	/** @param {string} iso */
	const hhmm = (iso) => /T(\d{2}:\d{2})/.exec(iso ?? '')?.[1] ?? '';

	// Was das Gebäudemanagement zu dieser Anfrage noch nicht weiß.
	let pending = $derived.by(() => {
		if (!mailed) return null;
		const sentActive = req.sentActive === true;
		if (req.active && !sentActive)
			return { label: 'neu', title: 'Noch nicht beim Gebäudemanagement angefragt' };
		if (req.active && (req.sentFrom !== req.from || req.sentUntil !== req.until))
			return {
				label: 'geändert',
				title: `Dem Gebäudemanagement bisher mitgeteilt: ${hhmm(req.sentFrom)}–${hhmm(req.sentUntil)} Uhr`
			};
		if (!req.active && sentActive)
			return { label: 'Absage offen', title: 'Angefragt, aber inaktiv: noch nicht abgesagt' };
		return null;
	});
</script>

<div class="flex items-center gap-3">
	<label class="label w-28 cursor-pointer justify-start gap-2 px-0" title="genehmigt">
		<input
			type="checkbox"
			class="toggle toggle-sm toggle-success"
			checked={req.approved}
			disabled={busy}
			onchange={() => onapprove?.()}
		/>
		<span
			class="whitespace-nowrap text-xs {req.approved ? 'text-success' : 'text-base-content/50'}"
		>
			{req.approved ? 'genehmigt' : 'offen'}
		</span>
	</label>
	<label
		class="label w-24 cursor-pointer justify-start gap-2 px-0"
		title="aktiv (inaktiv = beim nächsten Vorbereiten der Räume-für-Slots ignoriert)"
	>
		<input
			type="checkbox"
			class="toggle toggle-sm"
			checked={req.active}
			disabled={busy}
			onchange={() => onactive?.()}
		/>
		<span class="whitespace-nowrap text-xs {req.active ? '' : 'text-error'}">
			{req.active ? 'aktiv' : 'inaktiv'}
		</span>
	</label>
	<button
		class="btn btn-ghost btn-xs"
		disabled={busy}
		title="Zeit bearbeiten / verlängern"
		onclick={() => onedittime?.()}
	>
		✎ Zeit
	</button>
	{#if pending}
		<span class="badge badge-warning badge-sm whitespace-nowrap" title={pending.title}>
			{pending.label}
		</span>
	{/if}
</div>
