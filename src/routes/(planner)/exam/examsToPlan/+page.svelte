<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import PageIntro from '#lib/help/PageIntro.svelte';
	import Term from '#lib/help/Term.svelte';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { refreshAll } from '$app/navigation';
	import ConstraintsModal from '#lib/exam/ConstraintsModal.svelte';
	import { starttimeLabel } from '#lib/exam/setExamTime.ts';
	import DatasetCsvTransfer from '#lib/backup/DatasetCsvTransfer.svelte';
	import StreamAction from '#lib/zpa/StreamAction.svelte';
	import WriteButton from '#lib/WriteButton.svelte';

	let { data } = $props();

	// Lokale, optimistisch patchbare Liste als writable $derived: folgt den
	// Load-Daten (Reset bei jedem neuen Load) und wird zwischendurch per
	// Reassignment — nie in-place — aktualisiert, damit das $derived reaktiv
	// bleibt. $derived füllt die Liste auch bei SSR (kein leeres Flackern).
	/** @type {any[]} */
	let items = $derived((data.items ?? []).map((/** @type {any} */ e) => ({ ...e })));
	// Status-Filter: beim Laden nur „zu planen"; gibt es „nicht zugeordnete",
	// zunächst nur die zeigen. Snapshot der Load-Daten (bewusst nicht reaktiv).
	/** @type {string | null} */
	// svelte-ignore state_referenced_locally
	let filterStatus = $state(
		(data.items ?? []).some((/** @type {any} */ e) => e.status === 'unknown') ? 'unknown' : 'toPlan'
	);

	/** Genau einen Eintrag (per ancode) optimistisch ersetzen — Reassignment statt
	 * In-place-Mutation, damit das writable $derived reaktiv bleibt.
	 * @param {number} ancode @param {(e:any)=>any} fn */
	function patchItem(ancode, fn) {
		items = items.map((/** @type {any} */ e) => (e.ancode === ancode ? fn(e) : e));
	}

	let byAncode = $derived(new Map(items.map((/** @type {any} */ e) => [e.ancode, e])));

	// Slot-Infos für den „vorgeplant"-Tooltip
	let dateByDay = $derived(new Map(data.days.map((/** @type {any} */ d) => [d.number, d.date])));
	let startBySlot = $derived(
		new Map(data.starttimes.map((/** @type {any} */ s) => [s.number, s.start]))
	);
	/** @param {string} iso → „13.07." */
	const ddmm = (iso) => {
		const [, m, d] = (iso ?? '').slice(0, 10).split('-');
		return m ? `${d}.${m}.` : '';
	};
	/** @param {any} e → „13.07. 08:30" (leer, wenn kein Slot bekannt) */
	function slotLabel(e) {
		if (!e.slot) return '';
		const st = (startBySlot.get(e.slot.slotNumber) ?? '').slice(0, 5);
		return `${ddmm(dateByDay.get(e.slot.dayNumber))} ${st}`.trim();
	}
	/** @param {any} e */
	function slotTip(e) {
		if (e.slot) {
			const st = (startBySlot.get(e.slot.slotNumber) ?? '').slice(0, 5);
			return `schon (vor)geplant: ${ddmm(dateByDay.get(e.slot.dayNumber))} ${st}`;
		}
		return 'schon (vor)geplant (Vorplanung, noch ohne Slot)';
	}

	let examTypes = $derived(
		[...new Set(items.map((/** @type {any} */ e) => e.examTypeFull).filter(Boolean))].sort(
			(/** @type {string} */ a, /** @type {string} */ b) => a.localeCompare(b)
		)
	);
	let examType = $state('');

	/** @type {Set<number>} */
	let busy = $state(new Set());
	let actionError = $state('');

	let counts = $derived({
		total: items.length,
		toPlan: items.filter((/** @type {any} */ e) => e.status === 'toPlan').length,
		notToPlan: items.filter((/** @type {any} */ e) => e.status === 'notToPlan').length,
		unknown: items.filter((/** @type {any} */ e) => e.status === 'unknown').length,
		// „zu planen", aber nicht von mir geplant
		notMe: items.filter(
			(/** @type {any} */ e) => e.status === 'toPlan' && e.constraints?.notPlannedByMe
		).length
	});
	let toPlanByMe = $derived(counts.toPlan - counts.notMe);

	// --- Constraints-Helfer ---
	/** @param {any} rc */
	const roomSet = (rc) =>
		!!rc &&
		(rc.exahm ||
			rc.seb ||
			rc.lab ||
			rc.placesWithSocket ||
			(rc.allowedRooms ?? []).length ||
			rc.maxStudents ||
			rc.additionalSeats ||
			rc.preExamMinutes ||
			rc.postExamMinutes ||
			rc.comments ||
			rc.kdpJiraURL);
	/** @param {any} c */
	const hasConstraints = (c) =>
		!!c &&
		(c.notPlannedByMe ||
			c.doNotPublish ||
			c.online ||
			(c.excludeDays ?? []).length ||
			(c.possibleDays ?? []).length ||
			(c.sameSlot ?? []).length ||
			c.planWithoutRegs ||
			c.ignoreJointSlots ||
			(c.requiredInvigilators ?? []).length ||
			c.sameTimeAndRoomAs ||
			roomSet(c.roomConstraints));
	// andere Constraints außer notPlannedByMe (das schließt alle anderen aus)
	/** @param {any} c */
	const hasOtherConstraints = (c) =>
		!!c &&
		(c.doNotPublish ||
			c.online ||
			(c.excludeDays ?? []).length ||
			(c.possibleDays ?? []).length ||
			(c.sameSlot ?? []).length ||
			c.planWithoutRegs ||
			c.ignoreJointSlots ||
			(c.requiredInvigilators ?? []).length ||
			c.sameTimeAndRoomAs ||
			roomSet(c.roomConstraints));
	const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
	/** @param {string} iso → „Mo, 06.07." */
	const day = (iso) => {
		const p = (iso ?? '').slice(0, 10);
		const [y, m, d] = p.split('-').map(Number);
		if (!y) return p;
		const dt = new Date(Date.UTC(y, m - 1, d));
		return `${WD[dt.getUTCDay()]}, ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.`;
	};

	/** Sorted days without the weekday, short enough for one line: „28.01., 01.02."
	 * @param {string[]} isos */
	const shortDays = (isos) =>
		[...isos]
			.sort()
			.map((iso) => day(iso).split(', ')[1] ?? iso)
			.join(', ');
	/** @param {string[]} isos */
	const longDays = (isos) => [...isos].sort().map(day).join(' · ');

	// „Dauer 0": zu planen, nicht notPlannedByMe, keine Dauer (auch kein Override)
	/** @param {any} e */
	const isDurZero = (e) =>
		e.status === 'toPlan' &&
		!e.constraints?.notPlannedByMe &&
		!(e.duration > 0) &&
		!(e.durationOverride > 0);

	// Dauer-Override setzen/entfernen (nur bei ZPA-Dauer 0). Aktualisiert lokal.
	/** @type {Record<number, number|string>} */
	let durInput = $state({});
	/** @param {any} e */
	async function setDur(e) {
		const v = Number(durInput[e.ancode]);
		if (!v || busy.has(e.ancode)) return;
		busy = new Set(busy).add(e.ancode);
		actionError = '';
		try {
			const res = await fetch('/api/exam/setExamDuration', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: e.ancode, duration: v })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				actionError = d?.error || httpErrorMessage(res.status);
				return;
			}
			patchItem(e.ancode, (it) => ({ ...it, durationOverride: v }));
			durInput[e.ancode] = '';
		} catch (err) {
			actionError = clientErrorMessage(err);
		} finally {
			const s = new Set(busy);
			s.delete(e.ancode);
			busy = s;
		}
	}
	/** @param {any} e */
	async function rmDur(e) {
		if (busy.has(e.ancode)) return;
		busy = new Set(busy).add(e.ancode);
		actionError = '';
		try {
			const res = await fetch('/api/exam/removeExamDuration', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: e.ancode })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				actionError = d?.error || httpErrorMessage(res.status);
				return;
			}
			patchItem(e.ancode, (it) => ({ ...it, durationOverride: null }));
		} catch (err) {
			actionError = clientErrorMessage(err);
		} finally {
			const s = new Set(busy);
			s.delete(e.ancode);
			busy = s;
		}
	}
	let durZeroCount = $derived(items.filter(isDurZero).length);

	// --- Filter ---
	// (filterStatus ist oben deklariert und aus den Load-Daten initialisiert)
	let cFilter = $state('alle');
	let durZero = $state(false);
	let nonFK07 = $state(false);
	let q = $state('');

	// Prüfende außerhalb der FK07 (bekannte, abweichende Fakultät).
	/** @param {any} e */
	const isNonFK07 = (e) => !!e.examerFk && e.examerFk !== 'FK07';
	let nonFK07Count = $derived(items.filter(isNonFK07).length);

	// „Dauer 0" blendet den Status-Filter aus; beim Ausschalten wieder herstellen
	/** @type {string | null} */
	let prevFilterStatus = 'toPlan';
	function toggleDurZero() {
		durZero = !durZero;
		if (durZero) {
			prevFilterStatus = filterStatus;
			filterStatus = null;
		} else {
			filterStatus = prevFilterStatus;
		}
	}
	const setStatusFilter = (/** @type {string} */ s) =>
		(filterStatus = filterStatus === s ? null : s);

	/** @param {any} e */
	function passesConstraint(e) {
		const c = e.constraints;
		const rc = c?.roomConstraints;
		switch (cFilter) {
			case 'mit':
				return hasConstraints(c) && !c.notPlannedByMe;
			case 'ohne':
				return !hasConstraints(c);
			case 'exahm':
				return !!rc?.exahm;
			case 'seb':
				return !!rc?.seb;
			case 'exahmseb':
				return !!rc?.exahm || !!rc?.seb;
			case 'lab':
				return !!rc?.lab;
			case 'socket':
				return !!rc?.placesWithSocket;
			case 'notme':
				return !!c?.notPlannedByMe;
			default:
				return true;
		}
	}

	let filtered = $derived(
		items.filter((/** @type {any} */ e) => {
			if (filterStatus && e.status !== filterStatus) return false;
			if (durZero && !isDurZero(e)) return false;
			if (nonFK07 && !isNonFK07(e)) return false;
			if (cFilter !== 'alle' && !passesConstraint(e)) return false;
			if (examType && e.examTypeFull !== examType) return false;
			if (q.trim()) {
				const n = q.trim().toLowerCase();
				const hay =
					`${e.ancode} ${e.module} ${e.mainExamer} ${e.examTypeFull} ` + (e.groups ?? []).join(' ');
				if (!hay.toLowerCase().includes(n)) return false;
			}
			return true;
		})
	);

	// „nicht von mir geplant"-Prüfungen ans Ende schieben (bleiben in „zu planen").
	let displayed = $derived(
		[...filtered].sort(
			(/** @type {any} */ a, /** @type {any} */ b) =>
				Number(!!a.constraints?.notPlannedByMe) - Number(!!b.constraints?.notPlannedByMe)
		)
	);

	/** Toggle „nicht von mir geplant" — schließt andere Constraints aus. @param {any} e */
	async function toggleNotMe(e) {
		if (busy.has(e.ancode)) return;
		const want = !e.constraints?.notPlannedByMe;
		if (
			want &&
			hasOtherConstraints(e.constraints) &&
			!confirm(
				'„nicht von mir geplant" setzen? Andere Constraints dieser Prüfung werden dabei entfernt.'
			)
		)
			return;
		const prev = e.constraints;
		// notPlannedByMe darf keine anderen Constraints haben → vollständig ersetzen.
		// location bleibt aber erhalten (gilt auch für notPlannedByMe-Prüfungen).
		const loc = e.constraints?.location || null;
		const fk = e.constraints?.notPlannedByMeInFK || null;
		const next = want
			? { notPlannedByMe: true, location: loc, notPlannedByMeInFK: fk }
			: loc
				? { notPlannedByMe: false, location: loc }
				: null;
		patchItem(e.ancode, (it) => ({ ...it, constraints: next }));
		busy = new Set(busy).add(e.ancode);
		actionError = '';
		try {
			const res = await fetch('/api/exam/addConstraints', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					ancode: e.ancode,
					constraints: want
						? { notPlannedByMe: true, location: loc, notPlannedByMeInFK: fk }
						: { notPlannedByMe: false, location: loc }
				})
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				patchItem(e.ancode, (it) => ({ ...it, constraints: prev }));
				actionError = d?.error || httpErrorMessage(res.status);
			}
		} catch (err) {
			patchItem(e.ancode, (it) => ({ ...it, constraints: prev }));
			actionError = clientErrorMessage(err);
		} finally {
			const s = new Set(busy);
			s.delete(e.ancode);
			busy = s;
		}
	}

	/** notPlannedByMe-Constraints (Ort + planende FK) inline speichern; das jeweils
	 * andere Feld bleibt erhalten. Constraints sind bei notPlannedByMe simpel.
	 * @param {any} e @param {{location?: string|null, fk?: string|null}} patch */
	async function saveNotMe(e, patch) {
		if (busy.has(e.ancode)) return;
		const prev = e.constraints;
		const doNotPublish = !!e.constraints?.doNotPublish;
		const loc = ('location' in patch ? patch.location : e.constraints?.location) || null;
		const fk = ('fk' in patch ? patch.fk : e.constraints?.notPlannedByMeInFK) || null;
		const next = { notPlannedByMe: true, doNotPublish, location: loc, notPlannedByMeInFK: fk };
		patchItem(e.ancode, (it) => ({ ...it, constraints: next }));
		busy = new Set(busy).add(e.ancode);
		actionError = '';
		try {
			const res = await fetch('/api/exam/addConstraints', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: e.ancode, constraints: next })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				patchItem(e.ancode, (it) => ({ ...it, constraints: prev }));
				actionError = d?.error || httpErrorMessage(res.status);
			}
		} catch (err) {
			patchItem(e.ancode, (it) => ({ ...it, constraints: prev }));
			actionError = clientErrorMessage(err);
		} finally {
			const s = new Set(busy);
			s.delete(e.ancode);
			busy = s;
		}
	}

	/** @param {any} item @param {'toPlan'|'notToPlan'} target */
	async function setStatus(item, target) {
		if (item.status === target || busy.has(item.ancode)) return;
		const prev = item.status;
		patchItem(item.ancode, (it) => ({ ...it, status: target }));
		busy = new Set(busy).add(item.ancode);
		actionError = '';
		try {
			const path = target === 'toPlan' ? 'addToPlan' : 'rmFromPlan';
			const res = await fetch(`/api/zpaexams/${path}`, {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: item.ancode })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) throw new Error(d?.error || httpErrorMessage(res.status));
		} catch (e) {
			patchItem(item.ancode, (it) => ({ ...it, status: prev }));
			actionError = clientErrorMessage(e);
		} finally {
			const s = new Set(busy);
			s.delete(item.ancode);
			busy = s;
		}
	}

	// --- Constraints-Editor (Modal) ---
	/** @type {any} */
	let editExam = $state(null);
	/** @param {any} e */
	const openEdit = (e) => (editExam = e);
	/** @param {any} nc das gespeicherte Constraint-Objekt */
	function onSaved(nc) {
		const it = byAncode.get(nc.ancode);
		// sameSlot ist symmetrisch: setzt/entfernt man den Bezug an einer Prüfung,
		// ändert das Backend auch die Partner. Diese hier lokal mitziehen, sonst
		// zeigen sie den neuen/entfernten sameSlot erst nach einem Voll-Reload.
		// Alles in einem Reassignment (Kopien der betroffenen Einträge).
		const oldSame = new Set((it?.constraints?.sameSlot ?? []).map(Number));
		const newSame = new Set((nc.sameSlot ?? []).map(Number));
		items = items.map((/** @type {any} */ e) => {
			if (e.ancode === nc.ancode) return { ...e, constraints: nc };
			if (newSame.has(e.ancode) && !oldSame.has(e.ancode)) return withSameSlotPartner(e, nc.ancode);
			if (oldSame.has(e.ancode) && !newSame.has(e.ancode))
				return withoutSameSlotPartner(e, nc.ancode);
			return e;
		});
		editExam = null;
	}

	/** A time was fixed or released in the dialog: show it in the row at once. The
	 * dialog stays open -- the constraints form in it may still be unsaved.
	 * @param {number} ancode @param {any} planEntry */
	function onFixed(ancode, planEntry) {
		patchItem(ancode, (it) => ({ ...it, planEntry }));
	}

	/** Kopie von `e` mit `ancode` in constraints.sameSlot ergänzt.
	 * @param {any} e @param {number} ancode */
	function withSameSlotPartner(e, ancode) {
		const c = e.constraints ?? { ancode: e.ancode, sameSlot: [] };
		const same = c.sameSlot ?? [];
		if (same.map(Number).includes(ancode)) return e;
		return { ...e, constraints: { ...c, sameSlot: [...same, ancode] } };
	}

	/** Kopie von `e` mit `ancode` aus constraints.sameSlot entfernt.
	 * @param {any} e @param {number} ancode */
	function withoutSameSlotPartner(e, ancode) {
		const c = e.constraints;
		if (!c?.sameSlot) return e;
		return {
			...e,
			constraints: {
				...c,
				sameSlot: c.sameSlot.filter((/** @type {number} */ x) => Number(x) !== ancode)
			}
		};
	}

	onMount(() => {
		const a = Number(page.url.searchParams.get('ancode'));
		if (a) {
			const it = items.find((/** @type {any} */ e) => e.ancode === a);
			if (it) {
				filterStatus = null;
				editExam = it;
			}
		}
	});
</script>

<div class="mx-2 mt-4 flex flex-col gap-4">
	<PageIntro
		title="Prüfungen auswählen &amp; Vorgaben"
		count="{filtered.length} / {counts.total}"
		help="phase0"
	>
		Hier steht jede Prüfung, die das <Term id="zpa" /> für dieses Semester führt. Du entscheidest je Prüfung,
		ob sie im Prüfungszeitraum geplant wird („zu planen") oder nicht („nicht planen", zum Beispiel mündliche
		Prüfungen oder Modularbeiten), und trägst ihre <Term id="vorgabe">Vorgaben</Term> ein. Was hier fehlt,
		berücksichtigt die Planung später nicht.
		{#snippet howto()}
			<ol>
				<li>
					Gelb markierte Prüfungen sind noch unentschieden. Entscheide sie zuerst; schriftliche
					Prüfungen sind nach dem Laden aus dem ZPA schon als „zu planen" vorgeschlagen.
				</li>
				<li>
					Öffne bei jeder Prüfung mit einer Rückmeldung der Prüfenden die Vorgaben und trage ein,
					was gemeldet wurde: ausgeschlossene Tage, gleichzeitig mit einer anderen Prüfung,
					besondere Räume.
				</li>
				<li>
					Steht der Termin einer Prüfung schon fest, trägst du ihn in ihren Vorgaben unter „Termin
					fixieren“ ein. Dort hebst du eine Fixierung auch wieder auf, egal ob sie von hier oder aus
					der <a href="/preplan">SEB/EXaHM-Vorplanung</a> stammt. Fixierte Prüfungen erkennst du in der
					Liste am 🔒.
				</li>
				<li>
					Prüfungen, die eine andere Fakultät terminiert, bekommen die Vorgabe „nicht von mir
					geplant". Ihren Termin trägst du später unter
					<a href="/exam/external">Prüfungen anderer FKs</a> ein.
				</li>
				<li>
					Wenn alles entschieden und eingetragen ist: auf der <a href="/">Startseite</a> die Häkchen bei
					„ZPA-Prüfungen für die Planung ausgewählt" und bei den Vorgaben setzen.
				</li>
			</ol>
		{/snippet}
	</PageIntro>

	<div class="flex flex-wrap items-start gap-x-8 gap-y-2">
		<details class="w-full sm:w-fit">
			<summary class="cursor-pointer text-sm text-muted">
				Prüfungsliste neu aus dem ZPA laden
			</summary>
			<div class="mt-2 sm:w-[28rem]">
				<StreamAction
					field="importExamsFromZPA"
					title="Prüfungen"
					description="Lädt die Prüfungsliste neu aus dem ZPA, zum Beispiel wenn dort eine Prüfung ergänzt oder korrigiert wurde. Deine Auswahl und die Vorgaben bleiben erhalten; neue Prüfungen erscheinen als unentschieden."
					accent="info"
					actionLabel="Laden"
					ondone={() => refreshAll()}
				/>
			</div>
		</details>

		<details class="w-fit">
			<summary class="cursor-pointer text-sm text-muted">
				Als CSV sichern oder einlesen (Vorgaben, Auswahl, Dauer)
			</summary>
			<div class="mt-2 flex flex-col gap-3">
				<DatasetCsvTransfer name="constraints" title="Vorgaben" label="Vorgaben">
					Alle Vorgaben aller Prüfungen, einschließlich „nicht von mir geplant".
				</DatasetCsvTransfer>
				<DatasetCsvTransfer name="exams-to-plan" title="Prüfungsauswahl" label="Prüfungsauswahl">
					Welche Prüfungen zu planen sind bzw. nicht geplant werden.
				</DatasetCsvTransfer>
				<DatasetCsvTransfer
					name="duration-overrides"
					title="Dauer-Overrides"
					label="Dauer-Overrides"
				>
					Abweichende Prüfungsdauern (Overrides, z. B. bei ZPA-Dauer 0).
				</DatasetCsvTransfer>
			</div>
		</details>
	</div>

	<!-- Banner: nicht zugeordnete Prüfungen -->
	{#if counts.unknown > 0}
		<div class="alert alert-warning">
			<span>
				<strong>{counts.unknown}</strong> Prüfung{counts.unknown === 1 ? '' : 'en'} noch
				<strong>nicht entschieden</strong>. Lege für jede fest, ob sie im Prüfungszeitraum geplant
				wird („zu planen“) oder nicht („nicht planen“).
			</span>
			<button class="btn btn-sm" onclick={() => (filterStatus = 'unknown')}>anzeigen</button>
		</div>
	{/if}

	{#if actionError}
		<div class="alert alert-error py-2 text-sm"><span>{actionError}</span></div>
	{/if}

	<!-- Filter -->
	<div class="flex flex-wrap items-center gap-2 rounded-lg border border-base-300 bg-base-100 p-3">
		<div class="flex flex-wrap items-center gap-1.5">
			<button
				class="badge badge-success gap-1 tabular-nums {filterStatus && filterStatus !== 'toPlan'
					? 'opacity-40'
					: ''}"
				title={counts.notMe
					? `${toPlanByMe} von mir, ${counts.notMe} nicht von mir geplant`
					: 'zu planen'}
				onclick={() => setStatusFilter('toPlan')}
			>
				✓ {toPlanByMe}{counts.notMe ? ` +${counts.notMe}` : ''} zu planen
			</button>
			<button
				class="badge badge-ghost gap-1 tabular-nums {filterStatus && filterStatus !== 'notToPlan'
					? 'opacity-40'
					: ''}"
				onclick={() => setStatusFilter('notToPlan')}
			>
				✕ {counts.notToPlan} nicht planen
			</button>
			<button
				class="badge badge-warning gap-1 tabular-nums {filterStatus && filterStatus !== 'unknown'
					? 'opacity-40'
					: ''}"
				onclick={() => setStatusFilter('unknown')}
			>
				? {counts.unknown} nicht entschieden
			</button>
			<button
				class="badge badge-error gap-1 tabular-nums {durZero ? '' : 'badge-outline'}"
				title="zu planen, nicht „nicht von mir geplant“, ohne hinterlegte Dauer"
				onclick={toggleDurZero}
			>
				⏱ {durZeroCount} Dauer 0
			</button>
			<button
				class="badge badge-neutral gap-1 tabular-nums {nonFK07 ? '' : 'badge-outline'}"
				title="Prüfende außerhalb der FK07"
				onclick={() => (nonFK07 = !nonFK07)}
			>
				🏛 {nonFK07Count} nicht FK07
			</button>
		</div>
		<div class="flex-1"></div>
		<label class="flex items-center gap-1 text-sm">
			<span class="text-faint">Art</span>
			<select class="select select-bordered select-sm" bind:value={examType}>
				<option value="">alle</option>
				{#each examTypes as t}
					<option value={t}>{t}</option>
				{/each}
			</select>
		</label>
		<label class="flex items-center gap-1 text-sm">
			<span class="text-faint">Constraints</span>
			<select class="select select-bordered select-sm" bind:value={cFilter}>
				<option value="alle">alle</option>
				<option value="mit">mit Constraints</option>
				<option value="ohne">ohne Constraints</option>
				<option value="exahm">EXaHM</option>
				<option value="seb">SEB</option>
				<option value="exahmseb">EXaHM oder SEB</option>
				<option value="lab">Labor</option>
				<option value="socket">Steckdosen</option>
				<option value="notme">nicht von mir geplant</option>
			</select>
		</label>
		<input
			class="input input-bordered input-sm w-56"
			type="text"
			bind:value={q}
			placeholder="Ancode, Modul, Prüfender, Gruppe …"
		/>
	</div>

	<!-- Liste -->
	<div
		class="flex flex-col divide-y divide-base-300 overflow-hidden rounded-lg border border-base-300 bg-base-100"
	>
		{#each displayed as e (e.ancode)}
			<div
				class="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-4 {e.status === 'unknown'
					? 'bg-warning/15'
					: e.status === 'toPlan'
						? 'hover:bg-base-200/50'
						: 'bg-base-200/60'} {e.status === 'toPlan' && e.constraints?.notPlannedByMe
					? 'bg-base-200/60'
					: ''}"
			>
				<!-- Status -->
				<div class="flex w-32 shrink-0 items-center gap-2">
					{#if e.status === 'unknown'}
						<WriteButton
							class="btn btn-success btn-xs"
							disabled={busy.has(e.ancode)}
							onclick={() => setStatus(e, 'toPlan')}
						>
							planen
						</WriteButton>
						<WriteButton
							class="btn btn-error btn-xs"
							disabled={busy.has(e.ancode)}
							onclick={() => setStatus(e, 'notToPlan')}
						>
							nicht
						</WriteButton>
					{:else}
						<input
							type="checkbox"
							class="toggle toggle-success toggle-sm"
							checked={e.status === 'toPlan'}
							disabled={busy.has(e.ancode)}
							onchange={(ev) => setStatus(e, ev.currentTarget.checked ? 'toPlan' : 'notToPlan')}
						/>
						<span class="text-xs text-muted">
							{e.status === 'toPlan' ? 'zu planen' : 'nicht planen'}
						</span>
					{/if}
				</div>

				<!-- Prüfung -->
				<div class="w-full min-w-0 sm:w-auto sm:flex-1">
					<div class="flex flex-wrap items-baseline gap-x-2">
						<span class="min-w-10 font-semibold tabular-nums">{e.ancode}</span>
						<span class="min-w-0 font-medium break-words">{e.module}</span>
						{#if e.isRepeaterExam}<span title="Wiederholungsprüfung">🔁</span>{/if}
						{#if e.planEntry}
							<button
								class="badge badge-ghost badge-sm cursor-pointer tabular-nums"
								title={e.planEntry.locked
									? 'Termin fixiert: „Terminplan generieren“ lässt die Prüfung dort. Klicken zum Ändern oder Lösen.'
									: 'Termin im Plan, nicht fixiert: „Terminplan generieren“ darf die Prüfung verschieben. Klicken zum Fixieren.'}
								onclick={() => openEdit(e)}
							>
								{e.planEntry.locked ? '🔒' : '📌'}
								{starttimeLabel(e.planEntry.starttime)}
							</button>
						{:else if e.preplanned}
							<span class="badge badge-ghost badge-sm tabular-nums" title={slotTip(e)}>
								📌{slotLabel(e) ? ` ${slotLabel(e)}` : ''}
							</span>
						{/if}
					</div>
					<div class="flex flex-wrap items-center gap-x-1.5 text-sm text-muted sm:pl-12">
						<span>{e.mainExamer}</span>
						{#if isNonFK07(e)}<span
								class="badge badge-neutral badge-xs"
								title="Prüfende außerhalb der FK07"
							>
								{e.examerFk}
							</span>{/if}
						<!-- The ZPA type often ends in the duration, which follows anyway. -->
						<span>
							· {e.duration > 0 ? e.examTypeFull?.replace(/\s*\d+ Minuten$/, '') : e.examTypeFull}
						</span>
						{#if e.duration > 0}
							<span class="tabular-nums">· {e.duration} min</span>
						{:else if e.durationOverride > 0}
							<span
								class="badge badge-success badge-sm tabular-nums"
								title="manuell gesetzte Dauer"
							>
								{e.durationOverride} min
							</span>
							<WriteButton
								class="btn btn-ghost btn-xs"
								disabled={busy.has(e.ancode)}
								title="Dauer-Override entfernen"
								onclick={() => rmDur(e)}
							>
								✕
							</WriteButton>
						{:else}
							<span class="badge badge-error badge-sm" title="keine Dauer hinterlegt">Dauer 0</span>
							<input
								type="number"
								class="input input-bordered input-xs w-16 tabular-nums"
								placeholder="min"
								bind:value={durInput[e.ancode]}
								disabled={busy.has(e.ancode)}
							/>
							<WriteButton
								class="btn btn-ghost btn-xs"
								disabled={busy.has(e.ancode) || !durInput[e.ancode]}
								onclick={() => setDur(e)}
							>
								setzen
							</WriteButton>
						{/if}
						{#if e.groups?.length}<span>· {e.groups.join(', ')}</span>{/if}
					</div>
				</div>

				<!-- Constraints kompakt (nur bei „zu planen") -->
				{#if e.status === 'toPlan'}
					{@const c = e.constraints}
					<div
						class="flex w-full flex-wrap items-center gap-1.5 sm:pl-48 lg:w-80 lg:shrink-0 lg:pl-0 xl:w-[30rem] text-xs"
					>
						<!-- Toggle „nicht von mir geplant" (schließt andere Constraints aus) -->
						<label
							class="flex cursor-pointer items-center gap-1"
							title="„nicht von mir geplant“ — wird geplant, aber von jemand anderem; schließt andere Constraints aus"
						>
							<input
								type="checkbox"
								class="toggle toggle-neutral toggle-xs"
								checked={!!c?.notPlannedByMe}
								disabled={busy.has(e.ancode)}
								onchange={() => toggleNotMe(e)}
							/>
							<span class="text-muted">nicht von mir</span>
						</label>
						{#if c?.notPlannedByMe}
							<span class="badge badge-neutral badge-sm">geplant von anderen</span>
							<!-- planende FK inline (z. B. „FK10“) -->
							<input
								type="text"
								class="input input-bordered input-xs w-16"
								placeholder="FK…"
								title="planende Fakultät (z. B. „FK10“)"
								value={c?.notPlannedByMeInFK ?? ''}
								disabled={busy.has(e.ancode)}
								onchange={(ev) => saveNotMe(e, { fk: ev.currentTarget.value.trim() })}
							/>
							<!-- Ort inline (ohne Modal), da für notPlannedByMe interessant -->
							<select
								class="select select-bordered select-xs"
								title="Ort/Campus (wirkt im Terminplan)"
								value={c?.location ?? ''}
								disabled={busy.has(e.ancode)}
								onchange={(ev) => saveNotMe(e, { location: ev.currentTarget.value })}
							>
								<option value="">Lothstraße</option>
								<option value="Campus Pasing">Campus Pasing</option>
							</select>
						{:else}
							{#if c?.location}
								<span class="badge badge-sm" title="Ort/Campus">📍 {c.location}</span>
							{/if}
							{#if c?.doNotPublish}
								<span
									class="badge badge-error badge-outline badge-sm"
									title="nicht ins ZPA hochladen"
								>
									nicht veröffentlichen
								</span>
							{/if}
							{#if c?.online}<span class="badge badge-info badge-sm">Online</span>{/if}
							{#if c?.roomConstraints?.exahm}<span class="badge badge-error badge-sm">
									EXaHM
								</span>{/if}
							{#if c?.roomConstraints?.seb}<span class="badge badge-warning badge-sm">
									SEB
								</span>{/if}
							{#if c?.roomConstraints?.lab}<span class="badge badge-neutral badge-sm">
									Labor
								</span>{/if}
							{#if c?.roomConstraints?.placesWithSocket}<span class="badge badge-sm">
									Steckdosen
								</span>{/if}
							{#if c?.roomConstraints?.kdpJiraURL}<a
									class="badge badge-info badge-outline badge-sm"
									href={c.roomConstraints.kdpJiraURL}
									target="_blank"
									rel="noopener"
									title={c.roomConstraints.kdpJiraURL}
								>
									Jira ↗
								</a>{/if}
							{#if (c?.excludeDays ?? []).length}<span
									class="text-muted"
									title="ausgeschlossen: {longDays(c.excludeDays)}"
								>
									nicht am {shortDays(c.excludeDays)}
								</span>{/if}
							{#if (c?.possibleDays ?? []).length}<span
									class="text-muted"
									title="nur möglich: {longDays(c.possibleDays)}"
								>
									nur am {shortDays(c.possibleDays)}
								</span>{/if}
							{#each c?.sameSlot ?? [] as a}
								<button
									class="badge badge-outline badge-sm tabular-nums hover:badge-primary"
									title={byAncode.get(a)
										? `gleicher Slot wie ${a} — ${byAncode.get(a).module} (${
												byAncode.get(a).mainExamer
											})`
										: `gleicher Slot wie ${a}`}
									onclick={() => byAncode.get(a) && openEdit(byAncode.get(a))}
								>
									↔ {a}
								</button>
							{/each}
							{#if c?.sameTimeAndRoomAs}
								{@const h = byAncode.get(c.sameTimeAndRoomAs)}
								<button
									class="badge badge-secondary badge-outline badge-sm tabular-nums hover:badge-primary"
									title={h
										? `gleicher Termin und Raum wie ${c.sameTimeAndRoomAs} — ${h.module} (${h.mainExamer})`
										: `gleicher Termin und Raum wie ${c.sameTimeAndRoomAs}`}
									onclick={() => h && openEdit(h)}
								>
									⇉ {c.sameTimeAndRoomAs}
								</button>
							{/if}
							{#if c?.planWithoutRegs}<span
									class="badge badge-ghost badge-sm"
									title="wird trotz 0 Anmeldungen geplant"
								>
									trotz 0 Anm.
								</span>{/if}
							{#if c?.ignoreJointSlots}<span
									class="badge badge-ghost badge-sm"
									title="wird nicht auf die reservierten Zeiten der gemeinsamen Studiengänge beschränkt; Konflikte zählen weiterhin"
								>
									ohne reserv. Zeiten
								</span>{/if}
							{#each c?.requiredInvigilators ?? [] as id}
								<span
									class="badge badge-accent badge-outline badge-sm"
									title={`feste Aufsicht: ${data.teacherNames[id]?.fullname ?? id}`}
								>
									👁 {data.teacherNames[id]?.shortname ?? id}
								</span>
							{/each}
							{#if c?.roomConstraints?.maxStudents}<span class="badge badge-ghost badge-sm">
									max {c.roomConstraints.maxStudents}
								</span>{/if}
							{#if c?.roomConstraints?.additionalSeats}<span
									class="badge badge-ghost badge-sm"
									title="Platz-Puffer"
								>
									+{c.roomConstraints.additionalSeats} Plätze
								</span>{/if}
							{#if c?.roomConstraints?.preExamMinutes}<span
									class="badge badge-ghost badge-sm"
									title="verlängerter Vorlauf (ersetzt Standard 15 Min)"
								>
									Vorlauf {c.roomConstraints.preExamMinutes} Min
								</span>{/if}
							{#if c?.roomConstraints?.postExamMinutes}<span
									class="badge badge-ghost badge-sm"
									title="verlängerter Nachlauf (ersetzt Standard 15 Min)"
								>
									Nachlauf {c.roomConstraints.postExamMinutes} Min
								</span>{/if}
							{#if !hasConstraints(c)}<span class="text-faint">keine</span>{/if}
							<button class="btn btn-ghost btn-xs ml-auto" onclick={() => openEdit(e)}>✎</button>
						{/if}
					</div>
				{/if}
			</div>
		{:else}
			<div class="p-6 text-center text-sm text-faint">Keine Prüfungen entsprechen dem Filter.</div>
		{/each}
	</div>
</div>

{#if editExam}
	<ConstraintsModal
		exam={editExam}
		days={data.days}
		starttimes={data.starttimes}
		rooms={data.rooms}
		invigilators={data.invigilators}
		teacherNames={data.teacherNames}
		allExams={items}
		onsaved={onSaved}
		onfixed={onFixed}
		onclose={() => (editExam = null)}
	/>
{/if}
