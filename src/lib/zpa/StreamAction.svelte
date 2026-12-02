<script>
	import {
		CLIENT_LOAD_MESSAGE,
		streamErrorMessage,
		streamFailureMessage
	} from '#lib/errors/streamErrors.js';
	import { onDestroy, tick } from 'svelte';
	import { slide } from 'svelte/transition';
	import { getConvert, getWsClient } from '#lib/validation/wsClient.js';

	/**
	 * @typedef {Object} Props
	 * @property {string} field - Subscription-Feldname
	 * @property {any} title
	 * @property {string} [description]
	 * @property {boolean} [hasDryRun] - Feld hat ein dryRun-Argument
	 * @property {string} [dryRunHint] - Hinweis, der bei aktivem Probelauf gezeigt wird
	 * @property {string} [accent] - Akzentfarbe: 'info' (Download) | 'success' (Upload)
	 * @property {string} [actionLabel]
	 * @property {boolean} [disabled] - Start-Button deaktivieren (z. B. read-only-Semester)
	 * @property {string} [disabledTitle] - Tooltip, wenn deaktiviert
	 * @property {(info: { field: string }) => void} [ondone] - meldet Abschluss
	 * @property {Record<string, { href: string, label: string }>} [links] - Verweise, die
	 *   nach dem Lauf erscheinen, wenn eine WARN-Zeile mit diesem code kam
	 *   (z. B. ZPA_REG_REJECTIONS → abgelehnte Anmeldungen)
	 */

	/** @type {Props} */
	let {
		field,
		title,
		description = '',
		hasDryRun = false,
		dryRunHint = 'Probelauf aktiv — es wird nichts ins ZPA gesendet.',
		accent = 'info',
		actionLabel = 'Starten',
		disabled = false,
		disabledTitle = '',
		ondone,
		links = {}
	} = $props();

	/** coded WARN lines of the current run that have a link: { text, href, label } */
	/** @type {{ text: string, href: string, label: string }[]} */
	let followUps = $state([]);

	let dryRun = $state(true);

	/** @type {'idle' | 'running' | 'done' | 'error'} */
	let status = $state('idle');
	/** @type {{ html: string, text?: string }[]} */
	let lines = $state([]);
	/** @type {{ html: string } | null} */
	let current = $state(null);

	// Änderungszeilen der ZPA-Importe hervorheben: „+ neu", „- entfällt",
	// „~ alt → neu". Klassifiziert über den Rohtext (evtl. ANSI vorher entfernt).
	/** @param {string} [text] */
	function changeClass(text) {
		// eslint-disable-next-line no-control-regex -- entfernt ANSI-SGR-Escapes (\x1b)
		const t = (text ?? '').replace(/\[[0-9;]*m/g, '');
		if (/^\s*\+\s/.test(t)) return 'text-green-400';
		if (/^\s*-\s/.test(t)) return 'text-red-400';
		if (/^\s*~\s/.test(t)) return 'text-amber-300';
		return '';
	}
	/** @type {string | null} */
	let errorMsg = $state(null);
	// Aussagekräftige Fehlermeldungen vom Reporter/error-Kanal (ERROR-Level-Zeilen),
	// z. B. ZPA-Status + Antworttext — gesammelt und prominent als Alert gezeigt.
	/** @type {string[]} */
	let errorTexts = [];

	/** @type {any} */
	let convert = null;
	/** @type {any} */
	let wsClient = null;
	/** @type {(() => void) | null} */
	let unsubscribe = null;
	/** @type {HTMLDivElement | undefined} */
	let termEl = $state();

	async function scrollToBottom() {
		await tick();
		if (termEl) termEl.scrollTop = termEl.scrollHeight;
	}

	const errText = streamFailureMessage;

	async function start() {
		if (status === 'running') return;
		lines = [];
		current = null;
		errorMsg = null;
		errorTexts = [];
		followUps = [];
		status = 'running';

		try {
			if (!convert) convert = await getConvert();
			if (!wsClient) wsClient = await getWsClient();
		} catch {
			errorMsg = CLIENT_LOAD_MESSAGE;
			status = 'error';
			return;
		}

		const query = hasDryRun
			? `subscription ($dryRun: Boolean!) { ${field}(dryRun: $dryRun) { level text code } }`
			: `subscription { ${field} { level text code } }`;
		const variables = hasDryRun ? { dryRun } : {};

		unsubscribe = wsClient.subscribe(
			{ query, variables },
			{
				/** @param {any} msg */
				next: (msg) => {
					if (msg.errors && msg.errors.length) {
						errorMsg = streamFailureMessage(msg.errors);
						status = 'error';
						return;
					}
					const line = msg.data && msg.data[field];
					if (!line) return;
					const text = line.text ?? '';
					const html = convert.toHtml(text);
					if (line.level === 'PROGRESS') {
						current = { html };
					} else {
						if (current) {
							lines = [...lines, { html: current.html }];
							current = null;
						}
						lines = [...lines, { html, text }];
						if (line.level === 'WARN' && line.code && links[line.code]) {
							followUps = [...followUps, { text, ...links[line.code] }];
						}
						if (line.level === 'ERROR') {
							// Reporter-/error-Kanal: aussagekräftige Meldung prominent zeigen
							// und die Operation als fehlgeschlagen markieren (kein „fertig").
							errorTexts = [...errorTexts, streamErrorMessage(line)];
							errorMsg = errorTexts.join('\n');
							status = 'error';
						} else if (line.level === 'DONE') {
							if (status !== 'error') status = 'done';
						}
					}
					scrollToBottom();
				},
				/** @param {any} err */
				error: (err) => {
					errorMsg = errText(err);
					status = 'error';
				},
				complete: () => {
					if (current) {
						lines = [...lines, { html: current.html }];
						current = null;
					}
					if (status === 'running') status = 'done';
					ondone?.({ field });
				}
			}
		);
	}

	function stop() {
		if (unsubscribe) {
			unsubscribe();
			unsubscribe = null;
		}
		status = 'idle';
	}

	onDestroy(() => {
		if (unsubscribe) unsubscribe();
	});
</script>

<div
	class="flex flex-col gap-2 rounded-lg border p-3 {status === 'error'
		? 'border-error/40'
		: status === 'done'
			? 'border-success/40'
			: 'border-base-200'}"
>
	<div class="flex items-center justify-between gap-3">
		<div class="min-w-0">
			<div class="flex items-center gap-2">
				<span class="font-medium">{title}</span>
				{#if status === 'running'}
					<span class="badge badge-info badge-sm gap-1">
						<span class="loading loading-spinner loading-xs"></span> läuft
					</span>
				{:else if status === 'done'}
					<span class="badge badge-success badge-sm">✓ fertig</span>
				{:else if status === 'error'}
					<span class="badge badge-error badge-sm">Fehler</span>
				{/if}
			</div>
			{#if description}
				<div class="text-xs text-base-content/60">{description}</div>
			{/if}
		</div>
		<div class="flex items-center gap-2">
			{#if hasDryRun}
				<label
					class="label cursor-pointer gap-1.5 px-0"
					title="Probelauf — nur erzeugen, nicht senden"
				>
					<span class="label-text text-xs">Probelauf</span>
					<input
						type="checkbox"
						class="toggle toggle-xs"
						bind:checked={dryRun}
						disabled={status === 'running'}
					/>
				</label>
			{/if}
			{#if status === 'running'}
				<button class="btn btn-error btn-sm" onclick={stop}>Abbrechen</button>
			{:else}
				<button
					class="btn btn-{accent} btn-sm"
					{disabled}
					title={disabled ? disabledTitle || undefined : undefined}
					onclick={start}
				>
					{actionLabel}
				</button>
			{/if}
		</div>
	</div>

	{#if hasDryRun && dryRun && status !== 'running'}
		<div class="text-[10px] text-base-content/50">
			{dryRunHint}
		</div>
	{/if}

	{#if followUps.length && status !== 'running'}
		{#each followUps as f}
			<div class="alert alert-warning flex flex-wrap items-center gap-2 py-2 text-sm">
				<span>{f.text.replace(/:\s*$/, '.')}</span>
				<a class="btn btn-sm" href={f.href}>{f.label} →</a>
			</div>
		{/each}
	{/if}

	{#if errorMsg}
		<div class="alert alert-error py-2 text-sm">
			<span class="whitespace-pre-wrap break-words">{errorMsg}</span>
		</div>
	{/if}

	{#if lines.length || current}
		<div
			bind:this={termEl}
			class="max-h-48 overflow-auto rounded-lg p-2 font-mono text-xs leading-relaxed"
			style="background:#1e1e2e; color:#d4d4d4"
			transition:slide
		>
			{#each lines as line}
				<div class="whitespace-pre-wrap break-words {changeClass(line.text)}">
					{@html line.html}
				</div>
			{/each}
			{#if current}
				<div class="flex items-start gap-2 whitespace-pre-wrap break-words" style="color:#f9e2af">
					<span class="loading loading-spinner loading-xs mt-0.5"></span>
					<span>{@html current.html}</span>
				</div>
			{/if}
		</div>
	{/if}
</div>
