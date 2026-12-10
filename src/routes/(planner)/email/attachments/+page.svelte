<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import AttachmentManager from '#lib/email/AttachmentManager.svelte';
	import EmailSender from '#lib/email/EmailSender.svelte';
	import { backendBase } from '#lib/email/attachments.js';

	let { data } = $props();

	// Downloads der erzeugten Deckblätter. REST direkt am Backend (gleicher
	// Host/Port wie /query, NICHT über GraphQL); credentials wegen der CORS-Config
	// (AllowCredentials). Dateiname kommt aus Content-Disposition.
	/** @type {string} */
	let downloading = $state('');
	let downloadError = $state('');
	/** @param {string} cd @param {string} fallback */
	function filenameFromCD(cd, fallback) {
		let m = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(cd);
		if (m) return decodeURIComponent(m[1].trim().replace(/^"|"$/g, ''));
		m = /filename="?([^";]+)"?/i.exec(cd);
		return m ? m[1].trim() : fallback;
	}
	/** @param {string} path @param {string} fallback */
	async function download(path, fallback) {
		if (downloading) return;
		downloading = path;
		downloadError = '';
		try {
			const res = await fetch(`${backendBase()}${path}`, { credentials: 'include' });
			if (!res.ok) {
				const text = res.status === 404 ? (await res.text()).trim() : '';
				throw new Error(text || httpErrorMessage(res.status));
			}
			const filename = filenameFromCD(res.headers.get('content-disposition') ?? '', fallback);
			const blob = await res.blob();
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			a.click();
			URL.revokeObjectURL(url);
		} catch (e) {
			downloadError = clientErrorMessage(e);
		} finally {
			downloading = '';
		}
	}

	// Hochgeladene Aufsichtskalender (vom AttachmentManager gemeldet) → steuert,
	// ob „Veröffentlichte Aufsichten“ versendet werden kann.
	/** @type {import('#lib/email/attachments.js').Attachment[]} */
	let invigAttachments = $state([]);
	let hasInvigImages = $derived(invigAttachments.length > 0);

	// Deckblätter erzeugt der Server selbst; ein hochgeladenes PDF ersetzt nur das
	// erzeugte. Wählbar sind deshalb alle Prüfenden mit von mir geplanten Prüfungen.
	let availableExamers = $derived(data.expectedExamers);

	// Auswahl für den Einzelversand eines Deckblatts.
	let selectedExamerId = $state('');
	let selectedExamer = $derived(
		availableExamers.find((/** @type {any} */ e) => String(e.key) === String(selectedExamerId))
	);
</script>

<div class="mx-2 mt-4 flex flex-col gap-6">
	<div class="flex flex-col gap-2">
		<h1 class="text-2xl font-semibold">E-Mail-Anhänge</h1>
		<p class="max-w-3xl text-sm text-base-content/60">
			Anhänge werden im Backend zwischengespeichert und beim Versand automatisch der passenden
			E-Mail beigelegt. Während eine Validierung oder ein Transfer läuft, lehnt der Server Uploads
			und Versand ab — das wird hier nur als Hinweis angezeigt.
		</p>
	</div>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg font-semibold text-base-content/80">
			Aufsichtskalender (invigilation-image)
		</h2>
		<AttachmentManager
			kind="invigilation-image"
			title="Aufsichtskalender"
			description="Pro Aufsicht ein Kalender-PNG (key = Aufsichts-ID). Die Kalender werden aus den gerenderten Karten erzeugt — das geht nur auf „Aufsichten mit Anforderungen“."
			unitPlural="Kalender"
			expectedKeys={data.expectedInvigilators}
			onchange={(a) => (invigAttachments = a)}
		>
			{#snippet actions()}
				<a
					href="/plan/invigilation/planning"
					class="btn btn-primary btn-sm gap-2"
					title="Wechselt auf „Aufsichten mit Anforderungen“ — dort nochmal „Kalender auf Server hochladen“ klicken"
				>
					⬆ Kalender auf Server hochladen
				</a>
			{/snippet}
		</AttachmentManager>
		<p class="text-xs text-base-content/50">
			Hinweis: Dieser Button wechselt auf die Seite „Aufsichten mit Anforderungen“. Dort musst du
			den Upload mit „Kalender auf Server hochladen“ noch einmal auslösen.
		</p>

		<!-- Versand der veröffentlichten Aufsichten -->
		<div class="flex flex-col gap-1">
			<h3 class="text-sm font-semibold text-base-content/70">Versenden</h3>
			<p class="text-xs text-base-content/50">
				Probelauf bündelt alle Mails als <span class="font-mono">.eml</span>-Anhänge an die
				Testadresse (kein Einzelversand). Beim echten Versand bekommt jede Aufsicht eine Mail mit
				ihrem Kalender; fehlt ein PNG, kommt dafür eine WARN-Zeile — der Rest läuft weiter.
			</p>
		</div>

		{#if !hasInvigImages}
			<div class="alert alert-warning py-2 text-sm">
				<span>Es sind noch keine Aufsichtskalender hochgeladen — Versand nicht möglich.</span>
			</div>
		{/if}

		<EmailSender
			emailKey="sendEmailPublishedInvigilations"
			title="Veröffentlichte Aufsichten versenden"
			description="Je Aufsicht eine Mail mit ihrem Aufsichtskalender."
			disabled={!hasInvigImages}
			conditionsDone={data.conditionsDone}
		/>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="text-lg font-semibold text-base-content/80">Deckblätter (cover-page)</h2>

		<p class="max-w-3xl text-sm text-base-content/60">
			Plexams erzeugt die Deckblätter selbst aus dem Plan: je Prüfung und Raum eine Seite (auch
			Reserveräume), je Prüfer:in ein PDF. Die zugelassenen Hilfsmittel kommen aus dem ZPA; neu
			eingetragene erscheinen erst nach dem nächsten ZPA-Import der Prüfungen.
		</p>
		<div
			class="flex flex-wrap items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-3"
		>
			<button
				class="btn btn-outline btn-sm gap-2"
				disabled={!!downloading}
				onclick={() => download('/download/pdf/cover-pages', 'deckblaetter.zip')}
			>
				{#if downloading === '/download/pdf/cover-pages'}<span
						class="loading loading-spinner loading-xs"
					></span>{/if}
				⬇ Alle Deckblätter (ZIP)
			</button>
			<span class="text-xs text-base-content/50">
				Eine Datei <span class="font-mono">deckblatt-&lt;ID&gt;.pdf</span> je Prüfer:in.
			</span>
			{#if downloadError}
				<span class="text-xs text-error">{downloadError}</span>
			{/if}
		</div>

		<AttachmentManager
			kind="cover-page"
			title="Deckblätter"
			description="Nur nötig, wenn ein Deckblatt von Hand geändert werden soll: Ein hochgeladenes PDF ersetzt beim Versand das erzeugte. Der key (Lehrer-ID) wird aus der letzten Ziffernfolge des Dateinamens abgeleitet (z. B. deckblatt-12345.pdf → 12345) oder beim Einzel-Upload direkt gewählt."
			unitPlural="Deckblätter"
			acceptZip={true}
			acceptSingle={true}
			singleAccept=".pdf"
			expectedKeys={data.expectedExamers}
		/>

		<!-- Versand der Deckblätter -->
		<div class="flex flex-col gap-1">
			<h3 class="text-sm font-semibold text-base-content/70">Versenden</h3>
			<p class="text-xs text-base-content/50">
				Probelauf bündelt alle Mails als <span class="font-mono">.eml</span>-Anhänge an die
				Testadresse. Liegt für eine Person ein hochgeladenes PDF vor, geht dieses raus, sonst das
				erzeugte. Hat eine Person keine Prüfung mit geplantem Raum, kommt dafür eine ERROR-Zeile —
				der Rest läuft weiter.
			</p>
		</div>

		<EmailSender
			emailKey="sendEmailCoverPages"
			title="Alle Deckblätter versenden"
			description="An alle Prüfenden mit von mir geplanten Prüfungen."
			conditionsDone={data.conditionsDone}
		/>

		<!-- Einzelversand -->
		<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-4">
			<div class="flex flex-wrap items-end gap-3">
				<label class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">Einzelner Prüfender</span>
					<select
						class="select select-bordered select-sm w-64"
						bind:value={selectedExamerId}
						disabled={!availableExamers.length}
					>
						<option value="">— auswählen —</option>
						{#each availableExamers as e (e.key)}
							<option value={e.key}>{e.label} ({e.key})</option>
						{/each}
					</select>
				</label>
				<button
					class="btn btn-outline btn-sm gap-2"
					disabled={!selectedExamer || !!downloading}
					onclick={() =>
						download(
							`/download/pdf/cover-pages?examer=${selectedExamer?.key}`,
							`deckblatt-${selectedExamer?.key}.pdf`
						)}
				>
					{#if downloading.includes('?examer=')}<span class="loading loading-spinner loading-xs"
						></span>{/if}
					⬇ Erzeugtes Deckblatt ansehen
				</button>
			</div>
			<EmailSender
				emailKey="sendEmailCoverPage"
				title={selectedExamer
					? `Deckblatt an ${selectedExamer.label}`
					: 'Deckblatt an einzelnen Prüfenden'}
				description="Sendet nur das Deckblatt der oben gewählten Person."
				extraArgs={{ teacherID: { type: 'Int!', value: Number(selectedExamer?.key ?? 0) } }}
				disabled={!selectedExamer}
				conditionsDone={data.conditionsDone}
			/>
		</div>
	</section>
</div>
