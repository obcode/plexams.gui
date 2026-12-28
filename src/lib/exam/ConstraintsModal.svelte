<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	// Constraints-Editor als Popup. Ersetzt die alte Seite /exam/constraints/<ancode>.
	import ExamFixTime from '#lib/exam/ExamFixTime.svelte';
	import WriteButton from '#lib/WriteButton.svelte';

	/**
	 * @typedef {Object} Props
	 * @property {any} exam
	 * @property {{number:number, date:string}[]} [days]
	 * @property {{start:string}[]} [starttimes] standard start times, for "Termin fixieren"
	 * @property {string[]} [rooms]
	 * @property {any[]} [allExams]
	 * @property {{id:number, shortname:string}[]} [invigilators] who invigilates this semester
	 * @property {Record<number, {fullname:string, shortname:string}>} [teacherNames]
	 * @property {(constraints: any) => void} [onsaved]
	 * @property {(ancode: number, planEntry: any) => void} [onfixed] a time was fixed or released
	 * @property {() => void} [onclose]
	 */

	/** @type {Props} */
	let {
		exam,
		days = [],
		starttimes = [],
		rooms = [],
		allExams = [],
		invigilators = [],
		teacherNames = {},
		onsaved,
		onfixed,
		onclose
	} = $props();

	const c = exam.constraints ?? {};
	const rc = c.roomConstraints ?? {};

	// "Termin fixieren" works on what is saved, not on the unsaved form below: the
	// backend refuses an exam another faculty plans and one that follows another exam.
	const fixBlocked = c.notPlannedByMe
		? 'Diese Prüfung plant eine andere Fakultät. Ihren Termin trägst du unter „Prüfungen anderer FKs“ ein.'
		: c.sameTimeAndRoomAs
			? `Diese Prüfung übernimmt Termin und Raum von Ancode ${c.sameTimeAndRoomAs}. Fixiere dort; sie zieht mit.`
			: '';

	/** @param {string} iso */
	const dayPart = (iso) => (iso ?? '').slice(0, 10);
	/** @param {string} iso → „06.07." */
	const ddmm = (iso) => {
		const [, m, d] = dayPart(iso).split('-');
		return m ? `${d}.${m}.` : dayPart(iso);
	};

	// Tage in ein Wochenraster (Spalten Mo…Fr) gruppieren.
	// Date.UTC ist hier (Browser) erlaubt
	/** @param {string} iso → 0=Mo … 4=Fr (null bei Wochenende) */
	const col = (iso) => {
		const [y, m, d] = dayPart(iso).split('-').map(Number);
		const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=So…6=Sa
		return dow >= 1 && dow <= 5 ? dow - 1 : null;
	};
	/** @type {({number:number, date:string}|null)[][]} */
	let weeks = [];
	{
		/** @type {any} */
		let cur = null;
		let prev = 99;
		for (const d of days) {
			const cc = col(d.date);
			if (cc == null) continue;
			if (!cur || cc <= prev) {
				cur = [null, null, null, null, null];
				weeks.push(cur);
			}
			cur[cc] = d;
			prev = cc;
		}
	}

	// Formularzustand
	let form = $state({
		notPlannedByMe: !!c.notPlannedByMe,
		// planende Fakultät bei „nicht von mir geplant“ (z. B. „FK10“)
		notPlannedByMeInFK: c.notPlannedByMeInFK ?? '',
		// Ort/Campus (leer = Standard = Lothstraße); wirkt im Terminplan-Generator
		location: c.location ?? '',
		doNotPublish: !!c.doNotPublish,
		online: !!c.online,
		exahm: !!rc.exahm,
		seb: !!rc.seb,
		lab: !!rc.lab,
		placesWithSocket: !!rc.placesWithSocket,
		maxStudents: rc.maxStudents ?? 0,
		additionalSeats: rc.additionalSeats ?? 0,
		// leer = Standard 15 Min. Vor-/Nachlauf für die Raumbelegung
		preExamMinutes: rc.preExamMinutes ?? '',
		postExamMinutes: rc.postExamMinutes ?? '',
		comments: rc.comments ?? '',
		kdpJiraURL: rc.kdpJiraURL ?? '',
		/** @type {Set<string>} ausgewählte Sperrtage (date-part) */
		excludeDays: new Set((c.excludeDays ?? []).map(dayPart)),
		/** @type {string[]} */
		allowedRooms: [...(rc.allowedRooms ?? [])],
		/** @type {number[]} */
		sameSlot: [...(c.sameSlot ?? [])],
		// trotz 0 Anmeldungen in den Terminplan-Generator aufnehmen
		planWithoutRegs: !!c.planWithoutRegs,
		// nicht auf die reservierten Zeiten gemeinsamer Studiengänge beschränken
		ignoreJointSlots: !!c.ignoreJointSlots,
		/** @type {number[]} Personen, die hier auf jeden Fall Aufsicht machen */
		requiredInvigilators: [...(c.requiredInvigilators ?? [])],
		/** @type {number | string} Ancode, von dem Termin und Raum übernommen werden ('' = keiner) */
		sameTimeAndRoomAs: c.sameTimeAndRoomAs ?? ''
	});

	let saving = $state(false);
	let error = $state('');
	/** @type {number | string} */
	let addSlotAncode = $state('');

	/** @type {number | string} */
	let addInvigilatorId = $state('');
	function addInvigilator() {
		const id = Number(addInvigilatorId);
		if (id && !form.requiredInvigilators.includes(id))
			form.requiredInvigilators = [...form.requiredInvigilators, id];
		addInvigilatorId = '';
	}
	/** @param {number} id */
	const rmInvigilator = (id) =>
		(form.requiredInvigilators = form.requiredInvigilators.filter((x) => x !== id));
	/** @param {number} id */
	const personName = (id) => teacherNames[id]?.fullname ?? `Nr. ${id}`;

	/** @param {string} d */
	function toggleDay(d) {
		const s = new Set(form.excludeDays);
		if (s.has(d)) s.delete(d);
		else s.add(d);
		form.excludeDays = s;
	}
	/** @param {string} name */
	function toggleRoom(name) {
		form.allowedRooms = form.allowedRooms.includes(name)
			? form.allowedRooms.filter((r) => r !== name)
			: [...form.allowedRooms, name];
	}
	function addSameSlot() {
		const a = Number(addSlotAncode);
		if (a && !form.sameSlot.includes(a)) form.sameSlot = [...form.sameSlot, a];
		addSlotAncode = '';
	}
	/** @param {number} a */
	const rmSameSlot = (a) => (form.sameSlot = form.sameSlot.filter((x) => x !== a));
	/** @param {number} a */
	const moduleOf = (a) => allExams.find((e) => e.ancode === a)?.module ?? '';

	async function save() {
		if (saving) return;
		saving = true;
		error = '';
		// Sperrtage als ISO-Werte (die vom Server stammenden day.date)
		const dateByPart = Object.fromEntries(days.map((d) => [dayPart(d.date), d.date]));
		const excludeDays = [...form.excludeDays].map((d) => dateByPart[d]).filter(Boolean);

		// location gilt auch für notPlannedByMe-Prüfungen (FK10)
		const location = form.location || null;
		const notPlannedByMeInFK = form.notPlannedByMe ? form.notPlannedByMeInFK.trim() || null : null;
		const constraints = form.notPlannedByMe
			? { notPlannedByMe: true, doNotPublish: form.doNotPublish, location, notPlannedByMeInFK }
			: {
					notPlannedByMe: false,
					location,
					doNotPublish: form.doNotPublish,
					online: form.online,
					exahm: form.exahm,
					seb: form.seb,
					lab: form.lab,
					placesWithSocket: form.placesWithSocket,
					allowedRooms: form.allowedRooms,
					excludeDays,
					possibleDays: c.possibleDays ?? [],
					// Not editable here, but addConstraints replaces the whole record: without
					// them a fixed day or time from the CSV import is gone after any save.
					fixedDay: c.fixedDay ?? null,
					fixedTime: c.fixedTime ?? null,
					sameSlot: form.sameSlot,
					planWithoutRegs: form.planWithoutRegs,
					ignoreJointSlots: form.ignoreJointSlots,
					requiredInvigilators: form.requiredInvigilators,
					sameTimeAndRoomAs: Number(form.sameTimeAndRoomAs) || null,
					maxStudents: Number(form.maxStudents) || null,
					additionalSeats: Number(form.additionalSeats) || null,
					preExamMinutes: Number(form.preExamMinutes) || null,
					postExamMinutes: Number(form.postExamMinutes) || null,
					kdpJiraURL: form.kdpJiraURL.trim() || null,
					comments: form.comments.trim() || null
				};

		try {
			const res = await fetch('/api/exam/addConstraints', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: exam.ancode, constraints })
			});
			const result = await res.json().catch(() => ({}));
			if (!res.ok || result?.error) {
				error = result?.error || httpErrorMessage(res.status);
				return;
			}
			// lokal aufbereitetes Constraint-Objekt zurückgeben (kein Reload)
			onsaved?.({
				ancode: exam.ancode,
				notPlannedByMe: form.notPlannedByMe,
				notPlannedByMeInFK,
				location,
				doNotPublish: form.doNotPublish,
				online: form.notPlannedByMe ? false : form.online,
				excludeDays: form.notPlannedByMe ? [] : excludeDays,
				possibleDays: form.notPlannedByMe ? [] : (c.possibleDays ?? []),
				fixedDay: form.notPlannedByMe ? null : (c.fixedDay ?? null),
				fixedTime: form.notPlannedByMe ? null : (c.fixedTime ?? null),
				sameSlot: form.notPlannedByMe ? [] : form.sameSlot,
				planWithoutRegs: form.notPlannedByMe ? false : form.planWithoutRegs,
				ignoreJointSlots: form.notPlannedByMe ? false : form.ignoreJointSlots,
				requiredInvigilators: form.notPlannedByMe ? [] : form.requiredInvigilators,
				sameTimeAndRoomAs: form.notPlannedByMe ? null : Number(form.sameTimeAndRoomAs) || null,
				roomConstraints: form.notPlannedByMe
					? null
					: {
							allowedRooms: form.allowedRooms,
							placesWithSocket: form.placesWithSocket,
							lab: form.lab,
							exahm: form.exahm,
							seb: form.seb,
							kdpJiraURL: form.kdpJiraURL.trim() || null,
							maxStudents: Number(form.maxStudents) || null,
							additionalSeats: Number(form.additionalSeats) || null,
							preExamMinutes: Number(form.preExamMinutes) || null,
							postExamMinutes: Number(form.postExamMinutes) || null,
							comments: form.comments.trim() || null
						}
			});
		} catch (e) {
			error = clientErrorMessage(e);
		} finally {
			saving = false;
		}
	}
</script>

<div class="modal modal-open">
	<div class="modal-box max-w-2xl">
		<h2 class="text-lg font-semibold">
			Constraints — {exam.ancode}. {exam.module}
		</h2>
		<p class="text-sm text-base-content/50">{exam.mainExamer}</p>

		<label class="mt-3 flex cursor-pointer items-center gap-2">
			<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.notPlannedByMe} />
			<span class="font-medium">nicht von mir geplant</span>
			<span class="text-xs text-base-content/50">(dann sind keine weiteren Vorgaben nötig)</span>
		</label>

		{#if form.notPlannedByMe}
			<!-- planende Fakultät (z. B. „FK10") — nur bei „nicht von mir geplant" -->
			<label class="mt-1 ml-7 flex flex-wrap items-center gap-2">
				<span class="font-medium">planende FK</span>
				<input
					type="text"
					class="input input-bordered input-sm w-24"
					placeholder="FK10"
					bind:value={form.notPlannedByMeInFK}
				/>
				<span class="text-xs text-base-content/50">welche Fakultät plant diese Prüfung</span>
			</label>
		{/if}

		<label class="mt-1 flex cursor-pointer items-center gap-2">
			<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.doNotPublish} />
			<span class="font-medium">nicht veröffentlichen</span>
			<span class="text-xs text-base-content/50">(Prüfung nicht ins ZPA hochladen)</span>
		</label>

		<!-- Ort/Campus — gilt auch für „nicht von mir geplant", daher außerhalb des
		     unten deaktivierten Bereichs. Wirkung nur im Terminplan-Generator. -->
		<label class="mt-3 flex flex-wrap items-center gap-2">
			<span class="font-medium">Ort</span>
			<select class="select select-bordered select-sm" bind:value={form.location}>
				<option value="">Standard (Lothstraße)</option>
				<option value="Campus Pasing">Campus Pasing</option>
			</select>
			<span class="text-xs text-base-content/50">
				verschiedene Campus am selben Tag werden im Terminplan vermieden
			</span>
		</label>

		{#if exam.status === 'toPlan'}
			<ExamFixTime
				ancode={exam.ancode}
				name={`${exam.module} (${exam.mainExamer}, Ancode ${exam.ancode})`}
				planEntry={exam.planEntry ?? null}
				{days}
				{starttimes}
				blocked={fixBlocked}
				computerExam={!!rc.exahm || !!rc.seb}
				onchanged={(entry) => onfixed?.(exam.ancode, entry)}
			/>
		{/if}

		<fieldset
			class="mt-3 flex flex-col gap-4 transition-opacity"
			class:pointer-events-none={form.notPlannedByMe}
			class:opacity-40={form.notPlannedByMe}
			disabled={form.notPlannedByMe}
		>
			<!-- Prüfungen ohne Anmeldungen: der Generator lässt sie sonst weg -->
			<div class="flex flex-col gap-2 rounded-lg border border-base-300 p-2">
				<span class="text-xs font-medium text-base-content/60">Prüfung ohne Anmeldungen</span>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input
						type="checkbox"
						class="checkbox checkbox-sm"
						bind:checked={form.planWithoutRegs}
						disabled={!!Number(form.sameTimeAndRoomAs)}
					/>
					trotz 0 Anmeldungen planen
					<span class="text-xs text-base-content/50">
						(einen Raum bekommt sie nur mit Platz-Puffer)
					</span>
				</label>
				<label class="flex flex-col gap-1">
					<span class="text-sm">gleicher Termin und Raum wie</span>
					<select
						class="select select-bordered select-sm w-full sm:w-96"
						bind:value={form.sameTimeAndRoomAs}
					>
						<option value="">— keine —</option>
						{#each allExams as e}
							{#if e.status === 'toPlan' && e.ancode !== exam.ancode && !e.constraints?.notPlannedByMe && !e.constraints?.sameTimeAndRoomAs}
								<option value={e.ancode}>{e.ancode} — {e.module}</option>
							{/if}
						{/each}
					</select>
					<span class="text-xs text-base-content/50">
						Für eine Prüfung, die zusammen mit einer anderen geschrieben wird, z. B. eine vergessene
						zweite ZPA-Prüfung ohne Anmeldungen oder eine andere SPO-Version derselben Prüfung.
						Termin und Räume werden von der anderen Prüfung übernommen und mit ihr im ZPA
						veröffentlicht; verschoben wird nur die andere. Wer für beide angemeldet ist, schreibt
						einmal und hat den Platz bei der anderen Prüfung.
					</span>
				</label>
			</div>

			<!-- Gemeinsame Studiengänge: Beschränkung auf die reservierten Zeiten aufheben -->
			<div class="flex flex-col gap-1 rounded-lg border border-base-300 p-2">
				<span class="text-xs font-medium text-base-content/60">Gemeinsame Studiengänge</span>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input
						type="checkbox"
						class="checkbox checkbox-sm"
						bind:checked={form.ignoreJointSlots}
					/>
					reservierte Zeiten ignorieren
				</label>
				<span class="text-xs text-base-content/50">
					Sind Studierende eines gemeinsamen Studiengangs (z. B. MUC.DAI) angemeldet, plant der
					Generator die Prüfung sonst nur in den für diesen Studiengang reservierten Zeiten. Mit
					dieser Vorgabe darf sie auf jeden Termin. Die Konflikte dieser Studierenden mit ihren
					anderen Prüfungen zählen weiterhin. Gedacht für Prüfungen, in denen nur wenige solche
					Studierende sitzen.
				</span>
			</div>

			<!-- Feste Aufsichten: gehören zur Prüfung und wandern mit Termin und Raum mit -->
			<div class="flex flex-col gap-1 rounded-lg border border-base-300 p-2">
				<span class="text-xs font-medium text-base-content/60">Feste Aufsichten</span>
				<div class="flex flex-wrap items-center gap-1">
					{#each form.requiredInvigilators as id}
						<span class="badge badge-ghost gap-1">
							{personName(id)}
							<button
								class="text-error"
								aria-label={`${personName(id)} entfernen`}
								onclick={() => rmInvigilator(id)}
							>
								✕
							</button>
						</span>
					{/each}
				</div>
				<div class="flex flex-wrap items-center gap-2">
					<select
						class="select select-bordered select-sm w-full sm:w-72"
						aria-label="Feste Aufsicht wählen"
						bind:value={addInvigilatorId}
					>
						<option value="">Person wählen …</option>
						{#each invigilators as i}
							{#if i.id !== exam.mainExamerID && !form.requiredInvigilators.includes(i.id)}
								<option value={i.id}>{i.shortname}</option>
							{/if}
						{/each}
					</select>
					<button
						class="btn btn-ghost btn-sm"
						disabled={!addInvigilatorId}
						onclick={addInvigilator}
					>
						+ hinzufügen
					</button>
				</div>
				<span class="text-xs text-base-content/50">
					Diese Personen machen auf jeden Fall Aufsicht, jede in einem eigenen Raum dieser Prüfung.
					Der Generator legt die Prüfung nur auf Zeiten, zu denen alle können; das schränkt die
					Terminwahl ein. Verschiebst du die Prüfung oder ändern sich ihre Räume, danach „Aufsichten
					einteilen“ neu laufen lassen.
				</span>
			</div>

			<!-- Raum / Art -->
			<div class="flex flex-wrap gap-x-5 gap-y-2">
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.online} /> Online
				</label>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.exahm} /> EXaHM
				</label>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.seb} /> SEB
				</label>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input type="checkbox" class="checkbox checkbox-sm" bind:checked={form.lab} /> Labor
				</label>
				<label class="flex cursor-pointer items-center gap-2 text-sm">
					<input
						type="checkbox"
						class="checkbox checkbox-sm"
						bind:checked={form.placesWithSocket}
					/>
					Steckdosen
				</label>
			</div>

			<div class="flex flex-wrap items-end gap-3">
				<label class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">max. Studierende</span>
					<input
						type="number"
						class="input input-bordered input-sm w-28"
						bind:value={form.maxStudents}
					/>
				</label>
				<label class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">Platz-Puffer</span>
					<input
						type="number"
						class="input input-bordered input-sm w-28"
						bind:value={form.additionalSeats}
						title="zusätzliche Plätze (additionalSeats)"
					/>
				</label>
				<label class="flex flex-1 flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">KDP-Jira-URL</span>
					<input type="text" class="input input-bordered input-sm" bind:value={form.kdpJiraURL} />
				</label>
			</div>

			<!-- Vor-/Nachlauf für die Raumbelegung; leer = Standard 15 Min. -->
			<div class="flex flex-wrap items-end gap-3">
				<label class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">Vorlauf (Min.)</span>
					<input
						type="number"
						class="input input-bordered input-sm w-28"
						bind:value={form.preExamMinutes}
						placeholder="15"
						title="Gesamter Vorlauf vor der Prüfung (ersetzt Standard 15 Min); leer = 15"
					/>
				</label>
				<label class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">Nachlauf (Min.)</span>
					<input
						type="number"
						class="input input-bordered input-sm w-28"
						bind:value={form.postExamMinutes}
						placeholder="15"
						title="Gesamter Nachlauf nach der Prüfung (ersetzt Standard 15 Min); leer = 15"
					/>
				</label>
				<span class="pb-2 text-xs text-base-content/40">leer = Standard 15 Min.</span>
			</div>

			<label class="flex flex-col gap-1">
				<span class="text-xs font-medium text-base-content/60">Kommentar</span>
				<input type="text" class="input input-bordered input-sm" bind:value={form.comments} />
			</label>

			<!-- Sperrtage: 5 Spalten Mo…Fr, je Woche eine Zeile -->
			{#if weeks.length}
				<div class="flex flex-col gap-1">
					<span class="text-xs font-medium text-base-content/60">Sperrtage (nicht am)</span>
					<div class="grid grid-cols-5 gap-1 rounded-lg border border-base-300 p-2">
						{#each ['Mo', 'Di', 'Mi', 'Do', 'Fr'] as wd}
							<div class="text-center text-xs font-medium text-base-content/50">{wd}</div>
						{/each}
						{#each weeks as week}
							{#each week as d}
								{#if d}
									<label
										class="flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-sm hover:bg-base-200"
									>
										<input
											type="checkbox"
											class="checkbox checkbox-xs"
											checked={form.excludeDays.has(dayPart(d.date))}
											onchange={() => toggleDay(dayPart(d.date))}
										/>
										<span class="tabular-nums">{ddmm(d.date)}</span>
									</label>
								{:else}
									<div></div>
								{/if}
							{/each}
						{/each}
					</div>
				</div>
			{/if}

			<!-- gleicher Slot wie -->
			<div class="flex flex-col gap-1">
				<span class="text-xs font-medium text-base-content/60">zur selben Zeit wie</span>
				<div class="flex flex-wrap items-center gap-1">
					{#each form.sameSlot as a}
						<span class="badge badge-ghost gap-1">
							{a}{moduleOf(a) ? ` · ${moduleOf(a)}` : ''}
							<button class="text-error" onclick={() => rmSameSlot(a)}>✕</button>
						</span>
					{/each}
				</div>
				<div class="flex items-center gap-2">
					<select class="select select-bordered select-sm w-72" bind:value={addSlotAncode}>
						<option value="">Prüfung wählen …</option>
						<!-- nur zu planende Prüfungen (inkl. externe/notPlannedByMe); die im
						     ZPA nicht geplanten (notToPlan) und unbekannten werden ausgelassen -->
						{#each allExams as e}
							{#if e.status === 'toPlan' && e.ancode !== exam.ancode && !form.sameSlot.includes(e.ancode)}
								<option value={e.ancode}>
									{e.ancode} — {e.module}{e.constraints?.notPlannedByMe ? ' · extern' : ''}
								</option>
							{/if}
						{/each}
					</select>
					<button class="btn btn-ghost btn-sm" disabled={!addSlotAncode} onclick={addSameSlot}>
						+ hinzufügen
					</button>
				</div>
			</div>

			<!-- erlaubte Räume -->
			{#if rooms.length}
				<details>
					<summary class="cursor-pointer text-xs font-medium text-base-content/60">
						erlaubte Räume {form.allowedRooms.length ? `(${form.allowedRooms.length})` : ''}
					</summary>
					<div
						class="mt-1 flex max-h-40 flex-wrap gap-x-4 gap-y-1 overflow-y-auto rounded-lg border border-base-300 p-2"
					>
						{#each rooms as name}
							<label class="flex cursor-pointer items-center gap-1 text-sm">
								<input
									type="checkbox"
									class="checkbox checkbox-xs"
									checked={form.allowedRooms.includes(name)}
									onchange={() => toggleRoom(name)}
								/>
								<span class="font-mono">{name}</span>
							</label>
						{/each}
					</div>
				</details>
			{/if}
		</fieldset>

		{#if error}
			<div class="alert alert-error mt-3 py-2 text-sm"><span>{error}</span></div>
		{/if}

		<div class="modal-action">
			<button class="btn btn-ghost btn-sm" disabled={saving} onclick={() => onclose?.()}>
				Abbrechen
			</button>
			<WriteButton class="btn btn-primary btn-sm" disabled={saving} onclick={save}>
				{saving ? 'speichert …' : 'Speichern'}
			</WriteButton>
		</div>
	</div>
	<button class="modal-backdrop" aria-label="schließen" onclick={() => onclose?.()}></button>
</div>
