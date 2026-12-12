<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { refreshAll } from '$app/navigation';
	import { fade } from 'svelte/transition';
	import RoomRequestToggles from '#lib/room/RoomRequestToggles.svelte';
	import RoomRequestPlanned from '#lib/room/RoomRequestPlanned.svelte';
	import EmailSender from '#lib/email/EmailSender.svelte';
	import WriteButton from '#lib/WriteButton.svelte';
	import DatasetCsvTransfer from '#lib/backup/DatasetCsvTransfer.svelte';
	import { mkDateShort } from '#lib/jshelper/misc.js';
	import { starttimeHHMM } from '#lib/exam/setExamTime.ts';

	let { data } = $props();

	/** @type {'preview' | 'manage' | 'email'} */
	let section = $state('manage');

	/** @param {any} r */
	const key = (r) => `${r.room}-${r.starttime}`;

	// from/until sind ISO-Zeitstempel mit Offset (z. B. ...T10:15:00+02:00).
	// Direkt aus dem String formatieren (kein new Date) → keine Zeitzonen-Probleme.
	/** @param {string} iso */
	const fmtDate = (iso) => {
		const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
		return m ? `${m[3]}.${m[2]}.${m[1]}` : (iso ?? '');
	};
	/** @param {string} iso */
	const fmtTime = (iso) => {
		const m = /T(\d{2}):(\d{2})/.exec(iso ?? '');
		return m ? `${m[1]}:${m[2]}` : '';
	};
	/** Zeit (HH:MM) im ISO-String ersetzen, Datum + Offset behalten.
	 * @param {string} iso @param {string} hhmm */
	const isoReplaceTime = (iso, hhmm) => {
		const m = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?(.*)$/.exec(iso ?? '');
		return m ? `${m[1]}T${hhmm}:00${m[2]}` : iso;
	};

	// ===== Abschnitt: Bestehende Anfragen =====
	/** @type {'time' | 'room' | 'slot'} */
	let view = $state('room');
	let pendingOnly = $state(false);

	let filtered = $derived(
		data.roomRequests.filter((/** @type {any} */ r) => !pendingOnly || !r.approved)
	);
	let approvedCount = $derived(
		data.roomRequests.filter((/** @type {any} */ r) => r.approved).length
	);
	let pendingCount = $derived(data.roomRequests.length - approvedCount);

	let byRoom = $derived(
		[...new Set(filtered.map((/** @type {any} */ r) => r.room))].sort().map((room) => ({
			room,
			reqs: filtered
				.filter((/** @type {any} */ r) => r.room === room)
				.sort((/** @type {any} */ a, /** @type {any} */ b) => a.from.localeCompare(b.from))
		}))
	);
	let bySlot = $derived(
		(() => {
			/** @type {Map<string, any>} */
			const m = new Map();
			for (const r of filtered) {
				const k = `${r.day}-${r.slot}`;
				if (!m.has(k)) m.set(k, { day: r.day, slot: r.slot, reqs: [] });
				m.get(k).reqs.push(r);
			}
			return [...m.values()].sort((a, b) => a.day - b.day || a.slot - b.slot);
		})()
	);
	let timeline = $derived(
		[...filtered].sort((/** @type {any} */ a, /** @type {any} */ b) => a.from.localeCompare(b.from))
	);

	// Tag → Datum/Offset aus semesterConfig.days (für „Anfrage hinzufügen")
	let dayInfo = $derived(
		(() => {
			/** @type {Record<number, { date: string, offset: string }>} */
			const m = {};
			for (const d of data.days) {
				const mm = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2})?(.*)$/.exec(d.date);
				if (mm) m[d.number] = { date: mm[1], offset: mm[2] || '+02:00' };
			}
			return m;
		})()
	);

	/** @param {string} hhmm Minuten seit Mitternacht */
	const toMin = (hhmm) => {
		const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm ?? '');
		return m ? Number(m[1]) * 60 + Number(m[2]) : null;
	};
	// Slot aus der Startzeit ableiten: die Slot-Startzeit, die der „von"-Zeit am
	// nächsten liegt (die Anfrage trägt ±15 Min Puffer).
	/** @param {string} hhmm */
	function slotForTime(hhmm) {
		const t = toMin(hhmm);
		if (t == null) return null;
		let best = null;
		let bestDiff = Infinity;
		for (const s of data.starttimes) {
			const st = toMin(s.start);
			if (st == null) continue;
			const diff = Math.abs(t - st);
			if (diff < bestDiff) {
				bestDiff = diff;
				best = s.number;
			}
		}
		return best;
	}

	/** @type {Set<string>} */
	let busyKeys = $state(new Set());
	/** @type {string | null} */
	let errorMsg = $state(null);

	/** @param {'approve' | 'active'} kind @param {any} req */
	async function toggle(kind, req) {
		const k = key(req);
		busyKeys = new Set(busyKeys).add(k);
		errorMsg = null;
		try {
			const url =
				kind === 'approve' ? '/api/room/setRoomRequestApproved' : '/api/room/setRoomRequestActive';
			const body =
				kind === 'approve'
					? { room: req.room, starttime: req.starttime, approved: !req.approved }
					: { room: req.room, starttime: req.starttime, active: !req.active };
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify(body)
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				errorMsg = result?.error ?? httpErrorMessage(res.status);
				return;
			}
			await refreshAll();
		} catch (e) {
			errorMsg = clientErrorMessage(e);
		} finally {
			const s = new Set(busyKeys);
			s.delete(k);
			busyKeys = s;
		}
	}

	const VIEWS = [
		{ key: 'room', label: 'nach Raum' },
		{ key: 'slot', label: 'nach Slot' },
		{ key: 'time', label: 'zeitlich' }
	];

	// ===== Zeit-Modal (bearbeiten + hinzufügen) =====
	let modalOpen = $state(false);
	/** @type {'edit' | 'add'} */
	let modalMode = $state(/** @type {'add' | 'edit'} */ ('edit'));
	/** @type {any} */
	let mEditReq = $state(null);
	let mRoom = $state('');
	let mDay = $state('');
	let mSlot = $state('');
	let mFromTime = $state('');
	let mUntilTime = $state('');
	let mSaving = $state(false);
	/** @type {string | null} */
	let mError = $state(null);

	/** @param {any} r */
	function openEdit(r) {
		modalMode = 'edit';
		mEditReq = r;
		mRoom = r.room;
		mDay = String(r.day);
		mSlot = String(r.slot);
		mFromTime = fmtTime(r.from);
		mUntilTime = fmtTime(r.until);
		mError = null;
		modalOpen = true;
	}
	function openAdd() {
		modalMode = 'add';
		mEditReq = null;
		mRoom = data.managementRooms.length ? data.managementRooms[0] : '';
		mDay = data.days.length ? String(data.days[0].number) : '';
		mSlot = '';
		mFromTime = '';
		mUntilTime = '';
		mError = null;
		modalOpen = true;
	}
	// abgeleiteter Slot (Add-Modus) bzw. fixer Slot (Edit)
	let derivedSlot = $derived(modalMode === 'add' ? slotForTime(mFromTime) : Number(mSlot));
	let modalValid = $derived(
		!!(mFromTime && mUntilTime && (modalMode === 'edit' ? true : mRoom && mDay && derivedSlot))
	);

	async function saveModal() {
		if (!modalValid) return;
		mSaving = true;
		mError = null;
		let from, until, starttime;
		if (modalMode === 'edit') {
			from = isoReplaceTime(mEditReq.from, mFromTime);
			until = isoReplaceTime(mEditReq.until, mUntilTime);
			// starttime (Slot-Schlüssel) bleibt unverändert; nur der Zeitbereich ändert sich.
			starttime = mEditReq.starttime;
		} else {
			const info = dayInfo[Number(mDay)];
			const slotNum = slotForTime(mFromTime);
			const slotStart = data.starttimes.find((/** @type {any} */ s) => s.number === slotNum)?.start;
			if (!info || !slotNum || !slotStart) {
				mError = 'Tag/Startzeit konnten keinem Slot zugeordnet werden.';
				mSaving = false;
				return;
			}
			// starttime = Anfangszeit des zugeordneten Slots an diesem Tag.
			starttime = `${info.date}T${slotStart}:00${info.offset}`;
			from = `${info.date}T${mFromTime}:00${info.offset}`;
			until = `${info.date}T${mUntilTime}:00${info.offset}`;
		}
		const url =
			modalMode === 'edit' ? '/api/room/updateRoomRequestTime' : '/api/room/addRoomRequest';
		try {
			const res = await fetch(url, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ room: mRoom, starttime, from, until })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				mError = result?.error ?? httpErrorMessage(res.status);
				return;
			}
			modalOpen = false;
			await refreshAll();
		} catch (e) {
			mError = clientErrorMessage(e);
		} finally {
			mSaving = false;
		}
	}

	// ===== Abschnitt: Probelauf =====
	/** @type {any[] | null} */
	let preview = $state(null);
	let previewLoading = $state(false);
	/** @type {string | null} */
	let previewError = $state(null);
	/** @type {Set<number>} */
	let expanded = $state(new Set());
	let applying = $state(false);
	/** @type {string | null} */
	let applyError = $state(null);
	/** @type {string | null} */
	let applyMsg = $state(null);

	async function loadPreview() {
		previewLoading = true;
		previewError = null;
		applyMsg = null;
		try {
			const res = await fetch('/api/room/roomRequestsPreview');
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				previewError = result?.error ?? httpErrorMessage(res.status);
				preview = null;
				return;
			}
			preview = result.roomRequestsPreview ?? [];
			expanded = new Set();
		} catch (e) {
			previewError = clientErrorMessage(e);
		} finally {
			previewLoading = false;
		}
	}
	/** @param {number} i */
	function toggleExpand(i) {
		const s = new Set(expanded);
		if (s.has(i)) s.delete(i);
		else s.add(i);
		expanded = s;
	}

	/** @param {boolean} force */
	async function applyPreview(force) {
		applying = true;
		applyError = null;
		applyMsg = null;
		try {
			const res = await fetch('/api/room/applyRoomRequestsPreview', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ force })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				const err = result?.error ?? httpErrorMessage(res.status);
				if (!force && result?.code === 'ALREADY_EXISTS') {
					if (
						confirm(
							'Für dieses Semester gibt es bereits Raum-Anfragen. Wenn du fortfährst, werden sie gelöscht und aus dem Probelauf neu angelegt. Bereits eingetragene Genehmigungen gehen dabei verloren. Bestehende Anfragen verwerfen und neu anlegen?'
						)
					) {
						applying = false;
						return applyPreview(true);
					}
					return;
				}
				applyError = err;
				return;
			}
			applyMsg = `${result.applyRoomRequestsPreview} Anfragen übernommen.`;
			await refreshAll();
			section = 'manage';
		} catch (e) {
			applyError = clientErrorMessage(e);
		} finally {
			applying = false;
		}
	}

	const SECTIONS = [
		{ key: 'preview', label: 'Generierung' },
		{ key: 'manage', label: 'Bestehende Anfragen' },
		{ key: 'email', label: 'E-Mail senden' }
	];
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<h1 class="text-2xl font-semibold">Raum-Anfragen (Gebäudemanagement)</h1>
		<span class="badge badge-primary badge-lg tabular-nums">{data.roomRequests.length}</span>
		<span class="text-sm text-base-content/60">
			{approvedCount} genehmigt · {pendingCount} offen
		</span>
		<div class="flex-1"></div>
		<div role="tablist" class="tabs tabs-boxed">
			{#each SECTIONS as s}
				<button
					role="tab"
					class="tab {section === s.key ? 'tab-active' : ''}"
					onclick={() => (section = /** @type {any} */ (s.key))}
				>
					{s.label}
				</button>
			{/each}
		</div>
	</div>

	<p class="max-w-3xl text-sm text-base-content/70">
		Große Räume wie der Rote Würfel gehören nicht der Fakultät; sie müssen für die Prüfungszeiten
		beim Gebäudemanagement angefragt werden. Dran ist das, sobald der Terminplan steht. Der
		Probelauf zeigt, welche dieser Räume für welche Prüfungen nötig wären; „Übernehmen“ legt daraus
		die Anfragen an, „E-Mail senden“ schickt sie ans Gebäudemanagement. Kommt die Zusage, trägst du
		sie unter „Bestehende Anfragen“ ein. Danach geht es weiter mit „Räume generieren“.
		<a
			class="link link-hover whitespace-nowrap text-base-content/50"
			href="/hilfe#schritt-roomRequestsSent"
		>
			Mehr dazu in der Hilfe →
		</a>
	</p>

	<details class="w-fit">
		<summary class="cursor-pointer text-sm text-base-content/60">
			📄 Als CSV exportieren / importieren
		</summary>
		<div class="mt-2">
			<DatasetCsvTransfer
				name="room-requests"
				title="Raumanfragen"
				label="Raumanfragen"
				fullReplace
			>
				Die Raumanfragen (Gebäudemanagement).
			</DatasetCsvTransfer>
		</div>
	</details>

	<!-- ===================== Probelauf ===================== -->
	{#if section === 'preview'}
		<p class="text-xs text-base-content/50">
			Der Probelauf speichert nichts: Er zeigt, welche Räume des Gebäudemanagements für welche
			Prüfungen angefragt würden. „Übernehmen“ legt daraus die Anfragen an und ersetzt dabei alle
			bestehenden; eingetragene Genehmigungen gehen verloren (davor wird gefragt).
		</p>
		<div class="flex flex-wrap items-center gap-3">
			<button class="btn btn-sm gap-2" disabled={previewLoading} onclick={loadPreview}>
				{#if previewLoading}<span class="loading loading-spinner loading-xs"></span>{/if}
				↻ Vorschau {preview ? 'neu laden' : 'laden'}
			</button>
			{#if preview}
				<span class="text-sm text-base-content/60">
					{preview.length} Anfragen (Raum und Termin)
				</span>
				<div class="flex-1"></div>
				<WriteButton
					class="btn btn-primary btn-sm"
					disabled={applying}
					onclick={() => applyPreview(false)}
				>
					{#if applying}<span class="loading loading-spinner loading-xs"></span>{/if}
					Übernehmen
				</WriteButton>
			{/if}
		</div>

		{#if previewError}
			<div class="alert alert-error py-2 text-sm" transition:fade><span>{previewError}</span></div>
		{/if}
		{#if applyError}
			<div class="alert alert-error py-2 text-sm" transition:fade><span>{applyError}</span></div>
		{/if}
		{#if applyMsg}
			<div class="alert alert-success py-2 text-sm" transition:fade><span>{applyMsg}</span></div>
		{/if}

		{#if preview}
			{#if !preview.length}
				<div class="text-base-content/50">Keine Anfragen im Probelauf.</div>
			{:else}
				<div class="overflow-x-auto rounded-lg border border-base-300">
					<table class="table table-zebra table-sm">
						<thead>
							<tr>
								<th></th>
								<th>Raum</th>
								<th>Datum</th>
								<th>Zeit</th>
								<th class="text-right">Plätze</th>
								<th>Prüfung</th>
							</tr>
						</thead>
						<tbody>
							{#each preview as p, i}
								<tr>
									<td>
										{#if p.simultaneousExams && p.simultaneousExams.length}
											<button
												class="btn btn-ghost btn-xs"
												onclick={() => toggleExpand(i)}
												aria-label="zeitgleiche Prüfungen"
											>
												{expanded.has(i) ? '▾' : '▸'}
											</button>
										{/if}
									</td>
									<td class="font-medium">{p.room}</td>
									<td class="whitespace-nowrap">{fmtDate(p.from)}</td>
									<td class="whitespace-nowrap tabular-nums">
										{fmtTime(p.from)}–{fmtTime(p.until)}
									</td>
									<td
										class="text-right tabular-nums {p.students > p.seats
											? 'font-semibold text-error'
											: ''}"
									>
										{p.students} / {p.seats}
									</td>
									<td>
										{#if p.exam}
											<span class="font-medium tabular-nums">{p.exam.ancode}</span>
											{p.exam.zpaExam.module}
											<span class="text-base-content/50">· {p.exam.zpaExam.mainExamer}</span>
											{#if p.exam.ntas && p.exam.ntas.length}
												<span class="badge badge-warning badge-sm ml-1">
													{p.exam.ntas.length} NTA
												</span>
											{/if}
										{/if}
									</td>
								</tr>
								{#if expanded.has(i) && p.simultaneousExams && p.simultaneousExams.length}
									<tr>
										<td></td>
										<td colspan="5" class="bg-base-200/40">
											<div class="py-1 text-xs text-base-content/60">
												Weitere Prüfungen zur selben Zeit:
											</div>
											<div class="flex flex-col gap-1 pb-2">
												{#each p.simultaneousExams as se}
													<div class="text-sm">
														<span class="font-medium tabular-nums">{se.ancode}</span>
														{se.zpaExam.module}
														<span class="text-base-content/50">
															· {se.zpaExam.mainExamer} · {se.studentRegsCount} Anm.
														</span>
													</div>
												{/each}
											</div>
										</td>
									</tr>
								{/if}
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		{:else if !previewLoading}
			<div class="text-base-content/50">Noch keine Vorschau geladen.</div>
		{/if}

		<!-- ===================== Bestehende Anfragen ===================== -->
	{:else if section === 'manage'}
		<div
			class="flex flex-wrap items-center gap-3 rounded-lg border border-base-300 bg-base-100 p-3"
		>
			<div role="tablist" class="tabs tabs-boxed">
				{#each VIEWS as v}
					<button
						role="tab"
						class="tab {view === v.key ? 'tab-active' : ''}"
						onclick={() => (view = /** @type {any} */ (v.key))}
					>
						{v.label}
					</button>
				{/each}
			</div>
			<label class="label cursor-pointer gap-2">
				<input type="checkbox" class="checkbox checkbox-sm" bind:checked={pendingOnly} />
				<span class="label-text">nur offene</span>
			</label>
			<div class="flex-1"></div>
			<button class="btn btn-primary btn-sm gap-2" onclick={openAdd}>+ Anfrage hinzufügen</button>
		</div>
		<p class="text-xs text-base-content/50">
			Eine inaktive Anfrage (z. B. nach einer Absage) verwendet „Räume generieren“ nicht mehr; die
			Räume dann neu generieren.
		</p>

		{#if errorMsg}
			<div class="alert alert-error py-2 text-sm"><span>{errorMsg}</span></div>
		{/if}

		{#if !filtered.length}
			<div class="text-base-content/50">Keine Anforderungen.</div>
		{:else if view === 'time'}
			<div class="overflow-x-auto rounded-lg border border-base-300">
				<table class="table table-zebra table-sm">
					<thead>
						<tr>
							<th>Datum</th>
							<th>Zeit</th>
							<th>Raum</th>
							<th>Tag/Slot</th>
							<th>Belegung</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{#each timeline as r (key(r))}
							<tr class={r.active ? '' : 'opacity-50'}>
								<td>{fmtDate(r.from)}</td>
								<td class="tabular-nums">{fmtTime(r.from)}–{fmtTime(r.until)}</td>
								<td class="font-medium">{r.room}</td>
								<td class="text-base-content/60">
									{mkDateShort(r.starttime)} · {starttimeHHMM(r.starttime)}
								</td>
								<td><RoomRequestPlanned planned={r.planned} /></td>
								<td>
									<RoomRequestToggles
										req={r}
										busy={busyKeys.has(key(r))}
										onapprove={() => toggle('approve', r)}
										onactive={() => toggle('active', r)}
										onedittime={() => openEdit(r)}
									/>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else if view === 'room'}
			<div class="flex flex-col gap-3">
				{#each byRoom as group (group.room)}
					<div class="rounded-lg border border-base-300 bg-base-100 p-3">
						<div class="mb-2 flex items-center gap-2">
							<span class="font-semibold">{group.room}</span>
							<span class="badge badge-ghost badge-sm tabular-nums">{group.reqs.length}</span>
						</div>
						<div class="overflow-x-auto">
							<table class="table table-sm">
								<tbody>
									{#each group.reqs as r (key(r))}
										<tr class={r.active ? '' : 'opacity-50'}>
											<td class="whitespace-nowrap">{fmtDate(r.from)}</td>
											<td class="whitespace-nowrap tabular-nums">
												{fmtTime(r.from)}–{fmtTime(r.until)}
											</td>
											<td class="whitespace-nowrap text-base-content/60">
												{mkDateShort(r.starttime)} · {starttimeHHMM(r.starttime)}
											</td>
											<td><RoomRequestPlanned planned={r.planned} /></td>
											<td>
												<RoomRequestToggles
													req={r}
													busy={busyKeys.has(key(r))}
													onapprove={() => toggle('approve', r)}
													onactive={() => toggle('active', r)}
													onedittime={() => openEdit(r)}
												/>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="flex flex-col gap-3">
				{#each bySlot as group (group.day + '-' + group.slot)}
					<div class="rounded-lg border border-base-300 bg-base-100 p-3">
						<div class="mb-2 flex items-center gap-2">
							<span class="font-semibold">
								{mkDateShort(group.reqs[0].starttime)} · {starttimeHHMM(group.reqs[0].starttime)}
							</span>
							<span class="badge badge-ghost badge-sm tabular-nums">{group.reqs.length}</span>
							<span class="text-xs text-base-content/50">{fmtDate(group.reqs[0].from)}</span>
						</div>
						<div class="overflow-x-auto">
							<table class="table table-sm">
								<tbody>
									{#each group.reqs as r (key(r))}
										<tr class={r.active ? '' : 'opacity-50'}>
											<td class="whitespace-nowrap font-medium">{r.room}</td>
											<td class="whitespace-nowrap tabular-nums">
												{fmtTime(r.from)}–{fmtTime(r.until)}
											</td>
											<td><RoomRequestPlanned planned={r.planned} /></td>
											<td>
												<RoomRequestToggles
													req={r}
													busy={busyKeys.has(key(r))}
													onapprove={() => toggle('approve', r)}
													onactive={() => toggle('active', r)}
													onedittime={() => openEdit(r)}
												/>
											</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					</div>
				{/each}
			</div>
		{/if}

		<!-- ===================== E-Mail ===================== -->
	{:else}
		<EmailSender
			emailKey="sendEmailRoomRequests"
			title="Anfrage ans Gebäudemanagement senden"
			description="Verschickt alle aktiven Anforderungen (nach Raum gruppiert). Probelauf geht an die Testadresse."
			conditionsDone={data.conditionsDone}
		/>
		<a
			class="link link-hover w-fit text-sm text-base-content/60"
			href="/email/templates?vorlage=roomRequestEmail.md.tmpl"
		>
			📝 Text der Anfrage bearbeiten (E-Mail-Vorlage) →
		</a>
	{/if}
</div>

<!-- Zeit-Modal -->
{#if modalOpen}
	<div class="modal modal-open" transition:fade>
		<div class="modal-box">
			<h3 class="mb-4 text-lg font-semibold">
				{modalMode === 'edit' ? 'Zeit bearbeiten' : 'Anfrage hinzufügen'}
			</h3>
			<div class="flex flex-col gap-3">
				<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<label class="flex flex-col gap-1">
						<span class="text-xs font-medium text-base-content/60">Raum</span>
						{#if modalMode === 'edit'}
							<input type="text" class="input input-disabled input-sm" value={mRoom} readonly />
						{:else}
							<select class="select select-bordered select-sm" bind:value={mRoom}>
								{#each data.managementRooms as r}
									<option value={r}>{r}</option>
								{/each}
							</select>
						{/if}
					</label>
					<label class="flex flex-col gap-1">
						<span class="text-xs font-medium text-base-content/60">Datum</span>
						{#if modalMode === 'edit'}
							<input
								type="text"
								class="input input-disabled input-sm"
								value={mEditReq ? fmtDate(mEditReq.from) : ''}
								readonly
							/>
						{:else}
							<select class="select select-bordered select-sm" bind:value={mDay}>
								{#each data.days as d}
									<option value={String(d.number)}>{fmtDate(d.date)}</option>
								{/each}
							</select>
						{/if}
					</label>
				</div>
				<div class="grid grid-cols-2 gap-3">
					<label class="flex flex-col gap-1">
						<span class="text-xs font-medium text-base-content/60">von</span>
						<input type="time" class="input input-bordered input-sm" bind:value={mFromTime} />
					</label>
					<label class="flex flex-col gap-1">
						<span class="text-xs font-medium text-base-content/60">bis</span>
						<input type="time" class="input input-bordered input-sm" bind:value={mUntilTime} />
					</label>
				</div>
				<p class="text-xs text-base-content/50">
					Zeiten enthalten üblicherweise ±15 Min Puffer; Datum/Zeitzone bleiben erhalten.
				</p>

				{#if mError}
					<div class="alert alert-error py-2 text-sm"><span>{mError}</span></div>
				{/if}

				<div class="flex justify-end gap-2">
					<button
						class="btn btn-ghost btn-sm"
						onclick={() => (modalOpen = false)}
						disabled={mSaving}
					>
						Abbrechen
					</button>
					<WriteButton
						class="btn btn-primary btn-sm gap-2"
						onclick={saveModal}
						disabled={mSaving || !modalValid}
					>
						{#if mSaving}<span class="loading loading-spinner loading-xs"></span>{/if}
						{modalMode === 'edit' ? 'Speichern' : 'Hinzufügen'}
					</WriteButton>
				</div>
			</div>
		</div>
		<button class="modal-backdrop" aria-label="Schließen" onclick={() => (modalOpen = false)}
		></button>
	</div>
{/if}
