<script>
	import { clientErrorMessage } from '#lib/errors/clientErrors.js';
	import { httpErrorMessage } from '#lib/errors/plannerErrors.js';
	import WriteButton from '#lib/WriteButton.svelte';
	import Slot from '#lib/slot/Slot.svelte';
	import { normalizeFk, planningFk, displayAncode } from '#lib/exam/fk.ts';
	import {
		dateObj,
		isoWeekday,
		mondayOf,
		isoWeekNum,
		ddmm,
		minutesOfDay,
		hhmm
	} from '#lib/date/calendar.ts';
	import { filterPlanned } from '#lib/exam/examFilter.ts';
	import ExamsWithoutSlot from '#lib/examsInPlan/ExamsWithoutSlot.svelte';
	import ExamTimeChanges from '#lib/exam/ExamTimeChanges.svelte';
	import NoSemesterConfig from '#lib/config/NoSemesterConfig.svelte';
	import { combineStarttime, isStandardStarttime } from '#lib/exam/setExamTime.ts';
	import { inPeriod, dayNumberForTime, slotNumberForTime } from '#lib/slot/derive.ts';
	import { refreshAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import { errorMessage, postApi } from '#lib/apiClient.js';
	let { data } = $props();

	let examsWithoutSlot = $derived(data.examsWithoutSlot ?? []);
	let examsNotOnGrid = $derived(data.examsNotOnGrid ?? []);

	let onlyPlannedByMe = $state(true);
	let details = $state(false);

	// // status can be
	// // unknown
	// // allowed
	// // forbidden
	// // awkward

	let onlyConflicts = $state(true);

	let showExam = $state('all');
	let showAncode = $state('0');
	let showExamerID = $state('all');
	let showOnlyOnline = false;
	let showOnlyExahm = $state(false);
	let showOnlyEXaHMRooms = $state(false);

	// Filter lists. A failed request must not end up as data: the proxies answer an
	// error with an object, and the filters would then iterate over that.
	let filterError = $state('');
	/**
	 * @param {string} path
	 * @returns {Promise<any[]>}
	 */
	async function loadFilterList(path) {
		try {
			const response = await fetch(path, { method: 'GET' });
			const body = await response.json().catch(() => null);
			if (response.ok && Array.isArray(body)) return body;
		} catch {
			// handled below
		}
		filterError =
			'Die Filterlisten (Studiengänge, Ancodes, Prüfende) konnten nicht geladen werden; die Filter über dem Plan sind deshalb unvollständig. Der Plan selbst ist vollständig. Lade die Seite neu.';
		return [];
	}
	let allProgramsInPlan = $state(/** @type {any[]} */ ([]));
	async function getPrograms() {
		allProgramsInPlan = await loadFilterList('/api/exam/allProgramsInPlan');
	}
	let allAncodes = $state(/** @type {any[]} */ ([]));
	async function getAncodes() {
		allAncodes = await loadFilterList('/api/exam/ancodesInPlan');
	}
	let allExamer = $state(/** @type {any[]} */ ([]));
	async function getExamer() {
		allExamer = await loadFilterList('/api/exam/examerInPlan');
	}

	// Reaktiver Status je Slot (Schlüssel „day,time"). Bewusst ein einfaches Objekt,
	// KEINE Map: $state proxyt nur Objekte/Arrays tief — Map-Mutationen wären nicht
	// reaktiv, und die grün/gelb/rot-Färbung würde erst nach einem Neuaufbau des
	// Rasters (View-Wechsel) erscheinen.
	let slotsStatus = $state(/** @type {Record<string, any>} */ ({}));

	function initSlotsStatus(/** @type {any} */ status) {
		for (let day of data.semesterConfig?.days ?? []) {
			for (let time of data.semesterConfig?.starttimes ?? []) {
				slotsStatus[`${day.number},${time.number}`] = status;
			}
		}
	}

	let refresh = $state(/** @type {any} */ (new Map()));

	function statusColor(/** @type {any} */ status) {
		if (status == 'allowed') return 'bg-success/20';
		if (status == 'awkward') return 'bg-warning/30';
		if (status == 'forbidden') return 'bg-error/15';
		return '';
	}

	// Slot hat nur noch starttime → Grid-Key (day,slot) lokal ableiten.
	/** @param {string} iso */
	const slotKey = (iso) =>
		`${dayNumberForTime(iso, data.semesterConfig?.days)},${slotNumberForTime(iso, data.semesterConfig?.starttimes)}`;

	// Reservierte Slots je gemeinsamem Studiengang, mit einer eigenen Ring-Farbe je
	// Studiengang (für die farbkodierte „(alle)"-Ansicht / Legende).
	const JOINT_RINGS = [
		'ring-error/70',
		'ring-info/70',
		'ring-success/70',
		'ring-warning/70',
		'ring-secondary/70',
		'ring-accent/70',
		'ring-primary/70'
	];
	// Reihenfolge der Studiengänge (aus jointProgramSlots) für Filter + Legende.
	let jointPrograms = /** @type {string[]} */ (
		(data.semesterConfig?.jointProgramSlots ?? []).map((/** @type {any} */ j) => j.program)
	);
	/** @type {Record<string, string>} program → Ring-Farbe */
	let jointRingByProgram = {};
	jointPrograms.forEach((p, i) => (jointRingByProgram[p] = JOINT_RINGS[i % JOINT_RINGS.length]));
	// program → { slotKey: Zellklasse }
	let jointSlotsByProgram = /** @type {Record<string, Record<string, string>>} */ ({});
	for (const jps of data.semesterConfig?.jointProgramSlots ?? []) {
		const cls = `rounded ring-4 ${jointRingByProgram[jps.program]}`;
		/** @type {Record<string, string>} */
		const m = {};
		for (const slot of jps.slots ?? []) m[slotKey(slot.starttime)] = cls;
		jointSlotsByProgram[jps.program] = m;
	}

	// '' = aus, '*' = alle (Vereinigung, farbkodiert), sonst ein Studiengang-Kürzel.
	let jointSlotProgram = $state('');

	let jointSlotToShow = $derived.by(() => {
		if (!jointSlotProgram || view === 'zeit') return /** @type {Record<string, string>} */ ({});
		if (jointSlotProgram === '*') {
			/** @type {Record<string, string>} */
			const out = {};
			for (const p of jointPrograms) Object.assign(out, jointSlotsByProgram[p]);
			return out;
		}
		return jointSlotsByProgram[jointSlotProgram] ?? {};
	});

	onMount(() => {
		getPrograms();
		getAncodes();
		getExamer();
	});

	let selectedExam = $state(-1);
	let conflictingAncodes = $state(/** @type {any[]} */ ([]));
	// Konflikt-Studierendenzahl je Ancode gegenüber der gewählten Prüfung. Aus der
	// gleichen conflictingAncodes-Antwort — so bekommen auch Off-Grid-Karten (die kein
	// eigenes `conflicts` laden) ihre Konflikt-Anzahl, ohne Extra-Query.
	let conflictStuds = $state(/** @type {Record<number, number>} */ ({}));
	let selectedExamerID = $state(-1);
	// Hat die gewählte Prüfung einen Termin, und ist er fixiert? (aus der Karte)
	let selectedPlanned = $state(false);
	let selectedLocked = $state(false);
	let lockBusy = $state(false);

	async function toggleLock() {
		if (lockBusy || selectedExam === -1) return;
		lockBusy = true;
		placeError = '';
		try {
			const res = await fetch('/api/exam/setExamLocked', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: selectedExam, locked: !selectedLocked })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				placeError = d?.error || httpErrorMessage(res.status);
				return;
			}
			selectedLocked = !!d?.setExamLocked?.locked;
			await refreshAll();
			placeNonce++;
		} catch (e) {
			placeError = clientErrorMessage(e);
		} finally {
			lockBusy = false;
		}
	}

	async function handleSelect(/** @type {any} */ payload) {
		initSlotsStatus('forbidden');
		selectedExam = payload.ancode;
		selectedExamerID = payload.mainExamerID;
		selectedPlanned = !!payload.planned;
		selectedLocked = !!payload.locked;
		placeError = '';
		try {
			let allowedSlots = await fetchAllowedSlots(payload.ancode);
			for (let slot of allowedSlots) {
				slotsStatus[slotKey(slot.starttime)] = 'allowed';
			}
			let akwardSlots = await fetchAwkwardSlots(payload.ancode);
			for (let slot of akwardSlots) {
				if (slotsStatus[slotKey(slot.starttime)] == 'allowed') {
					slotsStatus[slotKey(slot.starttime)] = 'awkward';
				}
			}
			let res = await fetchconflictingAncodes(payload.ancode);
			conflictingAncodes = res.map((/** @type {any} */ conflict) => conflict.ancode);
			conflictStuds = Object.fromEntries(
				res.map((/** @type {any} */ c) => [c.ancode, c.numberOfStuds])
			);
		} catch (e) {
			placeError = `Erlaubte Termine und Konflikte dieser Prüfung konnten nicht geladen werden: ${errorMessage(e)}`;
		}
	}

	function handleUnselect() {
		initSlotsStatus('unknown');
		selectedExam = -1;
		selectedExamerID = -1;
		selectedPlanned = false;
		selectedLocked = false;
		conflictingAncodes = [];
		conflictStuds = {};
		resetPlaceInputs();
	}

	// Off-grid-Karte im Raster anzeigen? Wie bei den Slot-Karten (SlotExam): „nur eigene"
	// blendet fremd-/notPlannedByMe-Prüfungen aus; bei aktiver Auswahl + „nur Konflikte"
	// bleiben nur die, die mit der gewählten Prüfung kollidieren.
	/** @param {any} e */
	function showOffGrid(e) {
		if (onlyPlannedByMe && e.constraints?.notPlannedByMe) return false;
		if (selectedExam !== -1 && onlyConflicts) return conflictingAncodes.includes(e.ancode);
		return true;
	}

	// Konflikt-Anzahl (gemeinsame Studierende) einer Prüfung ggü. der gewählten;
	// undefined, wenn nichts gewählt ist oder kein Konflikt besteht.
	/** @param {any} e */
	const conflictCountFor = (e) => (selectedExam !== -1 ? conflictStuds[e.ancode] : undefined);

	// ---- Manuelle Platzierung (setExamTime) ----
	// Das Backend speichert die absolute Startzeit und leitet Tag/Slot ab; es akzeptiert
	// jede Zeit. Zwei Wege: Klick auf eine Slot-Zelle („＋ hier", Standard-Anfangszeit)
	// oder freie Datum/Zeit-Eingabe. Für die freie Eingabe warnen wir client-seitig, wenn
	// die Uhrzeit keine Standard-Anfangszeit ist (isStandardStarttime).
	let placeNonce = $state(0); // ++ nach Erfolg → {#key} baut das Raster neu (Slots holen frisch)
	let placeBusy = $state(false);
	let placeError = $state('');
	let placeDate = $state('');
	let placeTime = $state('');
	let nonStandard = $state(false); // freie Zeit ist keine Standard-Anfangszeit → Bestätigung nötig

	let standardStarts = $derived(
		(data.semesterConfig?.starttimes ?? []).map((/** @type {any} */ t) => t.start)
	);

	function resetPlaceInputs() {
		placeDate = '';
		placeTime = '';
		nonStandard = false;
		placeError = '';
	}

	// Offset-Referenz für ein Datum: der passende Prüfungstag (gleiche Zeitzone wie das
	// Backend), sonst der erste Tag, sonst 'Z'.
	/** @param {string} date yyyy-mm-dd */
	function tzRefFor(date) {
		const days = data.semesterConfig?.days ?? [];
		const hit = days.find((/** @type {any} */ d) => String(d.date).slice(0, 10) === date);
		return (hit ?? days[0])?.date ?? null;
	}

	/** @param {string} starttime absolute Time */
	async function placeExam(starttime) {
		if (placeBusy || selectedExam === -1) return;
		placeBusy = true;
		placeError = '';
		try {
			const res = await fetch('/api/exam/setExamTime', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ ancode: selectedExam, starttime })
			});
			const d = await res.json().catch(() => ({}));
			if (!res.ok || d?.error) {
				placeError = d?.error || httpErrorMessage(res.status);
				return;
			}
			await refreshAll();
			placeNonce++;
			handleUnselect();
		} catch (e) {
			placeError = clientErrorMessage(e);
		} finally {
			placeBusy = false;
		}
	}

	// Klick auf „＋ hier" einer Slot-Zelle → Standard-Anfangszeit dieses Slots.
	/** @param {{ day: any, time: any }} payload */
	function handlePlace(payload) {
		const { day, time } = payload;
		placeExam(combineStarttime(day.date, time.start, day.date));
	}

	// Freie Datum/Zeit-Eingabe. force überspringt die Standard-Zeit-Warnung.
	/** @param {boolean} [force] */
	function submitFreeTime(force = false) {
		placeError = '';
		if (!placeDate || !placeTime) {
			placeError = 'Datum und Zeit angeben.';
			return;
		}
		const starttime = combineStarttime(placeDate, placeTime, tzRefFor(placeDate));
		if (!force && !isStandardStarttime(starttime, standardStarts)) {
			nonStandard = true;
			return;
		}
		nonStandard = false;
		placeExam(starttime);
	}

	async function fetchAllowedSlots(/** @type {any} */ ancode) {
		const data = await postApi('/api/slot/allowedSlots', { ancode });
		return data.allowedSlots ?? [];
	}

	async function fetchAwkwardSlots(/** @type {any} */ ancode) {
		const data = await postApi('/api/slot/awkwardSlots', { ancode });
		return data.awkwardSlots ?? [];
	}

	async function fetchconflictingAncodes(/** @type {any} */ ancode) {
		const data = await postApi('/api/exam/conflictingAncodes', { ancode });
		return data.conflictingAncodes ?? [];
	}

	function globalForbiddenSlot(/** @type {any} */ day, /** @type {any} */ time) {
		const key = `${day},${time}`;
		if (data.globalSlotStatus.get(key) === 'forbidden') {
			return 'bg-base-300';
		}
	}

	// ---- Ansicht (Kalender nach Wochen ↔ Raster Tage×Zeiten) ----
	let view = $state('kalender');
	const WD2 = ['', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

	// Datums-/Kalender-Mathematik lebt in #lib/date/calendar (unit-getestet).

	// Tage nach ISO-Woche gruppieren; Spalten Mo–Fr (+Sa/So falls genutzt).
	let weeks = $derived(
		(() => {
			/** @type {Map<string, any>} */
			const map = new Map();
			/** @type {Set<number>} */
			const usedWd = new Set();
			for (const d of data.semesterConfig?.days ?? []) {
				const dt = dateObj(d.date);
				if (!dt) continue;
				const wd = isoWeekday(dt);
				usedWd.add(wd);
				const mon = mondayOf(dt);
				const key = mon.toISOString().slice(0, 10);
				if (!map.has(key)) map.set(key, { monday: mon, weekNum: isoWeekNum(dt), byWd: new Map() });
				map.get(key).byWd.set(wd, d);
			}
			const cols = [1, 2, 3, 4, 5].concat([6, 7].filter((w) => usedWd.has(w)));
			const weekList = [...map.values()].sort(
				(/** @type {any} */ a, /** @type {any} */ b) => a.monday.getTime() - b.monday.getTime()
			);
			return { weekList, cols };
		})()
	);

	// ---- Zeitbasierte Kalenderansicht (Blöcke nach echter Start-Zeit + Dauer) ----
	const PX_PER_MIN = 1.1;

	// Filter der geplanten Prüfungen (Logik in #lib/exam/examFilter, unit-getestet).
	// Die Toggle-Variablen stehen hier in der $:-Anweisung, damit sie getrackt werden.
	let plannedFiltered = $derived(
		filterPlanned(data.plannedExams, {
			onlyMine: onlyPlannedByMe,
			program: showExam,
			examerID: showExamerID,
			ancode: showAncode,
			onlyOnline: showOnlyOnline,
			onlyExahm: showOnlyExahm
		})
	);

	let timeCal = $derived(
		(() => {
			const items = [];
			for (const e of plannedFiltered) {
				// Nur Prüfungen innerhalb des Zeitraums: Out-of-Period-Prüfungen haben zwar
				// eine starttime, gehören aber mangels echtem Prüfungstag nicht in den Plan.
				if (!inPeriod(e.planEntry?.starttime, data.semesterConfig?.days)) continue;
				const iso = e.planEntry?.starttime;
				const dt = dateObj(iso);
				const startMin = minutesOfDay(iso);
				if (!dt || startMin == null) continue;
				const dur = e.maxDuration || e.zpaExam?.duration || 60;
				items.push({ e, dt, startMin, endMin: startMin + dur, dur });
			}
			if (!items.length) return { weekList: [], cols: [], min: 480, max: 600, hours: [] };
			const min = Math.floor(Math.min(...items.map((x) => x.startMin)) / 60) * 60;
			const max = Math.ceil(Math.max(...items.map((x) => x.endMin)) / 60) * 60;
			/** @type {Map<string, any>} */
			const weeks = new Map();
			/** @type {Set<number>} */
			const usedWd = new Set();
			for (const x of items) {
				const wd = isoWeekday(x.dt);
				usedWd.add(wd);
				const mon = mondayOf(x.dt);
				const key = mon.toISOString().slice(0, 10);
				if (!weeks.has(key))
					weeks.set(key, { monday: mon, weekNum: isoWeekNum(x.dt), byWd: new Map() });
				const w = weeks.get(key);
				if (!w.byWd.has(wd)) w.byWd.set(wd, []);
				w.byWd.get(wd).push(x);
			}
			// Überlappende Prüfungen eines Tages in Spalten aufteilen (greedy).
			for (const w of weeks.values()) {
				for (const [wd, arr] of w.byWd) {
					arr.sort(
						(/** @type {any} */ a, /** @type {any} */ b) =>
							a.startMin - b.startMin || a.endMin - b.endMin
					);
					/** @type {number[]} */
					const colEnds = [];
					for (const x of arr) {
						let c = colEnds.findIndex((end) => end <= x.startMin);
						if (c === -1) {
							c = colEnds.length;
							colEnds.push(x.endMin);
						} else colEnds[c] = x.endMin;
						x.col = c;
					}
					w.byWd.set(wd, { items: arr, ncols: colEnds.length || 1 });
				}
			}
			const cols = [1, 2, 3, 4, 5].concat([6, 7].filter((d) => usedWd.has(d)));
			const weekList = [...weeks.values()].sort(
				(/** @type {any} */ a, /** @type {any} */ b) => a.monday.getTime() - b.monday.getTime()
			);
			const hours = [];
			for (let h = min; h <= max; h += 60) hours.push(h);
			return { weekList, cols, min, max, hours };
		})()
	);

	/** @param {any} x → Zustands-Akzent für einen Zeit-Block */
	const blockColor = (x) => {
		if (x.e.constraints?.notPlannedByMe) return 'border-l-base-content/30 border-dashed opacity-70';
		if (x.e.planEntry?.phaseFixed) return 'border-l-info';
		if (x.e.planEntry?.locked) return 'border-l-base-content/40';
		// Wiederholung: Farbe wie in der Slotansicht (border-l-warning + bg-warning/10)
		if (x.e.zpaExam?.isRepeaterExam) return 'border-l-warning bg-warning/10';
		// Normalfall: gleiche Farbe wie in der Slotansicht (border-l-success/60)
		return 'border-l-success/60';
	};
	// FK-Formatierung zentral in #lib/exam/fk (unit-getestet).
	// Externe Prüfungen (zpaExam.faculty gesetzt; leer ⇒ FK07) über faculty +
	// Primuss-Ancode darstellen, z. B. „FK03: 123".
	/** @param {any} z zpaExam */
	const fmtAncode = (z) =>
		displayAncode(normalizeFk(z.faculty), z.primussAncodes?.[0]?.ancode, z.ancode);

	// planende FK: Fakultät zuerst, sonst Constraint-Feld.
	/** @param {any} e */
	const otherFk = (e) => planningFk(e.zpaExam?.faculty, e.constraints?.notPlannedByMeInFK);

	// „FK10: 456" — FK-Präfix + Primuss-Ancode, wie in den Slot-Kästchen.
	/** @param {any} e */
	const otherFkAncode = (e) =>
		displayAncode(
			otherFk(e),
			e.zpaExam?.primussAncodes?.[0]?.ancode,
			e.zpaExam?.ancode ?? e.ancode
		);

	/** @param {string|null|undefined} iso → „Mo 06.07. 11:00" (Berlin) */
	const fmtDateTime = (iso) => {
		if (!iso) return '';
		const d = new Date(iso);
		return Number.isNaN(d.getTime())
			? ''
			: d.toLocaleString('de-DE', {
					timeZone: 'Europe/Berlin',
					weekday: 'short',
					day: '2-digit',
					month: '2-digit',
					hour: '2-digit',
					minute: '2-digit'
				});
	};

	// „von anderen FKs geplant" OHNE echten Slot: out-of-period (Zeit in starttime,
	// aber kein Prüfungstag) oder noch ganz ohne Zeit. Die MIT echtem Slot erscheinen
	// bereits im Raster/in der Zeit-Ansicht und werden hier nicht dupliziert.
	let otherFkNoSlot = $derived(
		(data.otherFkExams ?? [])
			.filter(
				(/** @type {any} */ e) => !inPeriod(e.planEntry?.starttime, data.semesterConfig?.days)
			)
			.sort((/** @type {any} */ a, /** @type {any} */ b) => a.ancode - b.ancode)
	);

	// ---- Off-grid-Prüfungen (Startzeit nicht auf dem Standard-Slot-Raster) ----
	// „HH:MM[:SS]" → Minuten seit Mitternacht.
	/** @param {string} s */
	const hmToMin = (s) => {
		const m = /^(\d{2}):(\d{2})/.exec(String(s ?? ''));
		return m ? +m[1] * 60 + +m[2] : 0;
	};

	// Echte Startzeit einer off-grid-Prüfung als „11:00" (Wanduhr laut ISO-Offset).
	/** @param {string|null|undefined} iso */
	const offGridTime = (iso) => {
		const min = minutesOfDay(iso);
		return min == null ? '' : hhmm(min);
	};

	// Off-grid-Prüfungen der Grid-Zelle (day,slot) zuordnen: Tag über den Kalendertag,
	// Slot-Spalte über das Zeitfenster [slotStart, nächsterSlotStart), das die echte
	// Startzeit enthält. Ohne echten Prüfungstag (out-of-period) → nur im Warn-Streifen.
	let offGridBySlot = $derived(
		(() => {
			/** @type {Record<string, any[]>} */
			const map = {};
			const days = data.semesterConfig?.days ?? [];
			const starttimes = data.semesterConfig?.starttimes ?? [];
			const startMins = starttimes.map((/** @type {any} */ t) => hmToMin(t.start));
			for (const e of examsNotOnGrid) {
				const iso = e.planEntry?.starttime;
				const dayNum = dayNumberForTime(iso, days);
				if (dayNum === 0) continue;
				const mins = minutesOfDay(iso);
				if (mins == null) continue;
				// letzte Slot-Startzeit ≤ echte Zeit → in diese Spalte einsortieren
				// (vor der ersten Startzeit → erste Spalte).
				let idx = 0;
				for (let i = 0; i < startMins.length; i++) {
					if (startMins[i] <= mins) idx = i;
					else break;
				}
				const slotNum = starttimes[idx]?.number ?? idx + 1;
				const key = `${dayNum},${slotNum}`;
				(map[key] ??= []).push(e);
			}
			return map;
		})()
	);

	function forbiddenSlot(/** @type {any} */ day, /** @type {any} */ time) {
		const key = `${day},${time}`;
		return data.globalSlotStatus.get(key) === 'forbidden';
	}

	function unplannedExams(/** @type {any} */ program) {
		let count = 0;
		for (const exam of examsWithoutSlot) {
			if (exam.constraints && exam.constraints.notPlannedByMe) {
				continue;
			}
			if (
				exam.primussExams.some(
					(/** @type {any} */ primussExam) =>
						primussExam.exam.program === program && primussExam.studentRegs.length > 0
				)
			) {
				count++;
			}
		}
		return count;
	}
</script>

{#if !data.semesterConfig}
	<NoSemesterConfig />
{:else}
	<div class="mx-2 mt-4 flex flex-col gap-4">
		<div class="flex flex-wrap items-center gap-3">
			<h1 class="text-2xl font-semibold">Prüfungsplan</h1>
			<div class="join">
				<button
					class="btn join-item btn-sm {view === 'kalender' ? 'btn-primary' : 'btn-ghost'}"
					onclick={() => (view = 'kalender')}
				>
					🗓 Raster
				</button>
				<button
					class="btn join-item btn-sm {view === 'zeit' ? 'btn-primary' : 'btn-ghost'}"
					onclick={() => (view = 'zeit')}
				>
					⏱ Zeit
				</button>
			</div>
			{#if selectedExam !== -1}
				<span class="flex items-center gap-1 text-sm text-base-content/60">
					Ancode <span class="font-mono">{selectedExam}</span> gewählt:
					<span class="badge badge-success badge-sm">erlaubt</span>
					<span class="badge badge-warning badge-sm">ungünstig</span>
					<span class="badge badge-error badge-sm">verboten</span>
				</span>
			{/if}
		</div>

		<p class="max-w-3xl text-sm text-base-content/70">
			Der Terminplan zum Ansehen und Nachbessern von Hand. „Raster“ zeigt je Prüfungstag und
			Startzeit eine Zelle, „Zeit“ die Prüfungen nach ihrer echten Dauer. Klickst du eine Prüfung
			an, färben sich die Zellen: grün erlaubt, gelb ungünstig, rot verboten; dann „＋ hier“ in
			einer Zelle oder unten eine freie Zeit wählen. Mit „🔒 Termin fixieren“ hältst du den Termin
			einer gewählten Prüfung fest; „Terminplan generieren“ verschiebt sie dann nicht mehr. Jede
			Änderung ist sofort gespeichert und lässt sich unter „Letzte Änderungen von Hand“ rückgängig
			machen. Danach „Terminplanung validieren“ laufen lassen. Den Entwurf je Studiengang als CSV
			oder PDF gibt es unter
			<a class="link" href="/exports">Downloads & Exporte</a>.
			<a class="link link-hover whitespace-nowrap text-base-content/50" href="/hilfe#phase1">
				Mehr dazu in der Hilfe →
			</a>
		</p>

		<ExamTimeChanges changes={data.examTimeChanges ?? []} onundone={() => placeNonce++} />

		<!-- Platzierungsleiste: bei gewählter Prüfung „＋ hier" im Slot oder freie Zeit -->
		{#if selectedExam !== -1}
			<div class="flex flex-col gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
				<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
					<span class="font-medium">
						Ancode <span class="font-mono">{selectedExam}</span> platzieren:
					</span>
					<span class="text-base-content/60">
						in einer Zelle auf „＋ hier“ klicken oder eine freie Zeit setzen:
					</span>
					<input type="date" class="input input-bordered input-xs w-36" bind:value={placeDate} />
					<input type="time" class="input input-bordered input-xs w-24" bind:value={placeTime} />
					<button
						class="btn btn-primary btn-xs"
						disabled={placeBusy || !placeDate || !placeTime}
						onclick={() => submitFreeTime(false)}
					>
						{placeBusy ? '…' : 'setzen'}
					</button>
					{#if selectedPlanned}
						<WriteButton
							class="btn btn-outline btn-xs"
							disabled={lockBusy}
							onclick={toggleLock}
							title={selectedLocked
								? 'Gibt den Termin wieder frei: „Terminplan generieren“ darf die Prüfung dann verschieben.'
								: '„Terminplan generieren“ lässt die Prüfung dann an ihrem Termin. Verschiebst du sie von Hand, bleibt sie fixiert.'}
						>
							{lockBusy ? '…' : selectedLocked ? '🔓 Fixierung aufheben' : '🔒 Termin fixieren'}
						</WriteButton>
					{/if}
					<button class="btn btn-ghost btn-xs" onclick={handleUnselect}>Auswahl aufheben</button>
				</div>
				{#if nonStandard}
					<div class="flex flex-wrap items-center gap-2">
						<span class="badge badge-warning badge-sm">keine Standard-Anfangszeit</span>
						<span class="text-base-content/60">
							{placeTime} ist keine der Anfangszeiten des Semesters.
						</span>
						<button
							class="btn btn-warning btn-xs"
							disabled={placeBusy}
							onclick={() => submitFreeTime(true)}
						>
							trotzdem übernehmen
						</button>
					</div>
				{/if}
				{#if placeError}<div class="text-xs text-error">{placeError}</div>{/if}
			</div>
		{/if}

		{#if filterError}
			<div class="alert alert-warning py-2 text-sm"><span>{filterError}</span></div>
		{/if}

		<!-- Filter-Toolbar -->
		<div
			class="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-base-300 bg-base-100 p-3 text-sm"
		>
			<label class="flex cursor-pointer items-center gap-2">
				<input type="checkbox" class="toggle toggle-sm" bind:checked={onlyPlannedByMe} /> nur eigene
			</label>
			<label
				class="flex items-center gap-2 {view === 'zeit'
					? 'cursor-not-allowed opacity-40'
					: 'cursor-pointer'}"
				title={view === 'zeit' ? 'in der Zeitansicht ohne Wirkung' : undefined}
			>
				<input
					type="checkbox"
					class="toggle toggle-sm"
					bind:checked={onlyConflicts}
					disabled={view === 'zeit'}
				/> nur Konflikte
			</label>
			<label
				class="flex items-center gap-2 {view === 'zeit'
					? 'cursor-not-allowed opacity-40'
					: 'cursor-pointer'}"
				title={view === 'zeit' ? 'in der Zeitansicht ohne Wirkung' : undefined}
			>
				<input
					type="checkbox"
					class="toggle toggle-sm"
					bind:checked={details}
					disabled={view === 'zeit'}
				/> Details
			</label>
			<label class="flex cursor-pointer items-center gap-2">
				<input type="checkbox" class="toggle toggle-sm" bind:checked={showOnlyExahm} /> EXaHM/SEB
			</label>
			<label
				class="flex items-center gap-2 {view === 'zeit'
					? 'cursor-not-allowed opacity-40'
					: 'cursor-pointer'}"
				title={view === 'zeit' ? 'in der Zeitansicht ohne Wirkung' : undefined}
			>
				<input
					type="checkbox"
					class="toggle toggle-sm"
					bind:checked={showOnlyEXaHMRooms}
					disabled={view === 'zeit'}
				/> EXaHM-Räume
			</label>
			{#if jointPrograms.length > 0}
				<div
					class="flex items-center gap-1 {view === 'zeit' ? 'opacity-40' : ''}"
					title={view === 'zeit' ? 'in der Zeitansicht ohne Wirkung' : undefined}
				>
					<span class="text-sm text-base-content/60">reservierte Zeiten zeigen:</span>
					<button
						class="badge {jointSlotProgram === '' ? 'badge-neutral' : 'badge-ghost'}"
						disabled={view === 'zeit'}
						onclick={() => (jointSlotProgram = '')}
					>
						aus
					</button>
					{#each jointPrograms as p}
						<button
							class="badge gap-1 {jointSlotProgram === p ? 'badge-primary' : 'badge-ghost'}"
							disabled={view === 'zeit'}
							onclick={() => (jointSlotProgram = p)}
						>
							<span class="inline-block h-2 w-2 rounded-full ring-2 {jointRingByProgram[p]}"></span>
							{p}
						</button>
					{/each}
					{#if jointPrograms.length > 1}
						<button
							class="badge {jointSlotProgram === '*' ? 'badge-primary' : 'badge-ghost'}"
							disabled={view === 'zeit'}
							title="alle Studiengänge, je Studiengang eine Farbe"
							onclick={() => (jointSlotProgram = '*')}
						>
							alle
						</button>
					{/if}
				</div>
			{/if}
			<div class="flex-1"></div>
			<select class="select select-bordered select-sm" bind:value={showExam}>
				<option value="all">Alle Gruppen</option>
				{#each allProgramsInPlan as program}
					{@const count = unplannedExams(program)}
					<option value={program}>
						{program}{#if count > 0}
							({count} offen){/if}
					</option>
				{/each}
			</select>
			<select class="select select-bordered select-sm" bind:value={showExamerID}>
				<option value="all">Alle Prüfende</option>
				{#each allExamer as examer}
					<option value={examer.mainExamerID}>{examer.mainExamer}</option>
				{/each}
			</select>
			<select class="select select-bordered select-sm" bind:value={showAncode}>
				<option value="0">Alle Ancodes</option>
				{#each allAncodes as ancode}
					<option>{ancode}</option>
				{/each}
			</select>
		</div>

		<!-- Off-grid-Prüfung: echte Startzeit nicht auf dem Standard-Raster. Deutlich
		     abgesetzt (⏱ + amber, gestrichelt), damit sie nicht mit einer Raster-Prüfung
		     der Zeile verwechselt wird. Externe/fremdgeplante sind read-only (Fremd-FK). -->
		{#snippet offGridCard(/** @type {any} */ e)}
			<div
				class="relative z-10 m-1 rounded-lg border border-warning/60 border-l-4 border-dashed border-l-warning bg-warning/10 p-2 text-xs shadow-sm"
				title="{otherFkAncode(e)} · {e.zpaExam?.module} ({e.zpaExam
					?.mainExamer}) — echte Startzeit {offGridTime(
					e.planEntry?.starttime
				)}, liegt nicht auf einer Startzeit des Rasters"
			>
				{#if !details}
					<!-- kompakt: nur Ancode (+ Konflikt-Badge/Wiederholung); Rest im Tooltip -->
					<div class="flex items-center gap-1 whitespace-nowrap font-semibold">
						<span class="font-mono">{otherFkAncode(e)}</span>
						{#if conflictCountFor(e) != null}
							<span
								class="badge badge-error badge-sm gap-1 tabular-nums"
								title="Konflikt mit gewählter Prüfung (gemeinsame Studierende)"
							>
								⚠️ {conflictCountFor(e)}
							</span>
						{/if}
						{#if e.zpaExam?.isRepeaterExam}<span class="ml-auto" title="Wiederholung">🔁</span>{/if}
					</div>
				{:else}
					<div class="flex items-center gap-1">
						<span class="badge badge-warning badge-sm gap-1 tabular-nums" title="echte Startzeit">
							⏱ {offGridTime(e.planEntry?.starttime)}
						</span>
						{#if conflictCountFor(e) != null}
							<span
								class="badge badge-error badge-sm gap-1 tabular-nums"
								title="Konflikt mit gewählter Prüfung (gemeinsame Studierende)"
							>
								⚠️ {conflictCountFor(e)}
							</span>
						{/if}
						{#if e.zpaExam?.isRepeaterExam}<span class="ml-auto" title="Wiederholung">🔁</span>{/if}
					</div>
					<div class="mt-1 flex items-center gap-1 font-semibold">
						<span class="font-mono">{otherFkAncode(e)}</span>
						<span class="text-base-content/50">&sum;{e.studentRegsCount}</span>
					</div>
					<div class="truncate text-base-content/70">{e.zpaExam?.module}</div>
					{#if e.constraints?.notPlannedByMe}
						<div class="mt-1">
							<span class="badge badge-outline badge-sm">
								nicht von mir geplant{otherFk(e) ? ` · ${otherFk(e)}` : ''}
							</span>
						</div>
					{/if}
				{/if}
			</div>
		{/snippet}

		<!-- Slot-Zelle: in beiden Ansichten identisch (eigenes Fetching + Events) -->
		{#snippet slotCell(/** @type {any} */ day, /** @type {any} */ time)}
			<div
				class="h-full rounded {statusColor(
					slotsStatus[`${day.number},${time.number}`]
				)} {globalForbiddenSlot(day.number, time.number) ?? ''} {jointSlotToShow[
					`${day.number},${time.number}`
				] ?? ''}"
			>
				<Slot
					{day}
					{time}
					forbiddenSlot={forbiddenSlot(day.number, time.number)}
					buildingLoad={data.buildingLoad?.get(`${day.number},${time.number}`)}
					exahmrooms={(data.roomsForSlots.get(`${day.number},${time.number}`) ?? []).filter(
						(/** @type {any} */ r) => r.exahm
					)}
					{selectedExam}
					{selectedExamerID}
					{onlyPlannedByMe}
					{onlyConflicts}
					{details}
					{showExam}
					{showAncode}
					{showExamerID}
					{showOnlyOnline}
					{showOnlyExahm}
					{showOnlyEXaHMRooms}
					{conflictingAncodes}
					refresh={refresh[`${day.number},${time.number}`]}
					onselected={handleSelect}
					onunselected={handleUnselect}
					onplace={handlePlace}
				/>
				{#each offGridBySlot[`${day.number},${time.number}`] ?? [] as e (e.ancode)}
					{#if showOffGrid(e)}{@render offGridCard(e)}{/if}
				{/each}
			</div>
		{/snippet}

		<!-- Nach einer Platzierung (placeNonce++) baut {#key} das Raster + die Listen neu
		     auf, damit die Slots (die ihre Prüfungen selbst laden) frisch holen. -->
		{#key placeNonce}
			{#if view === 'kalender'}
				<div class="flex flex-col gap-6">
					{#each weeks.weekList as w}
						<div class="flex flex-col gap-1">
							<div class="text-sm font-semibold text-base-content/70">KW {w.weekNum}</div>
							<div class="overflow-x-auto rounded-lg border border-base-300">
								<!-- table-fixed: alle Tagesspalten gleich breit (auch über Wochen hinweg);
								     min-width sorgt für ≥ 11rem je Tag → horizontales Scrollen auf schmalen
								     Screens, während w-full auf breiten Screens gleichmäßig füllt. -->
								<table
									class="table table-sm w-full table-fixed"
									style="min-width: calc(4rem + {weeks.cols.length} * 11rem)"
								>
									<thead>
										<tr>
											<th class="w-16 bg-base-200"></th>
											{#each weeks.cols as wd}
												{@const d = w.byWd.get(wd)}
												<th class="bg-base-200 text-center">
													<div>{WD2[wd]}</div>
													{#if d}
														<div class="text-xs font-normal text-base-content/60">
															{ddmm(/** @type {Date} */ (dateObj(d.date)))}
														</div>
													{/if}
												</th>
											{/each}
										</tr>
									</thead>
									<tbody>
										{#each data.semesterConfig.starttimes as time}
											<tr>
												<td class="bg-base-200 text-center align-top text-xs tabular-nums">
													<div class="font-semibold">{time.start.slice(0, 5)}</div>
												</td>
												{#each weeks.cols as wd}
													{@const d = w.byWd.get(wd)}
													<td class="relative align-top">
														{#if d}{@render slotCell(d, time)}{/if}
													</td>
												{/each}
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						</div>
					{/each}
				</div>
			{:else if !timeCal.weekList.length}
				<div class="text-sm text-base-content/50">Keine geplanten Prüfungen mit Zeit.</div>
			{:else}
				<div class="flex flex-col gap-6">
					{#each timeCal.weekList as w}
						<div class="flex flex-col gap-1">
							<div class="text-sm font-semibold text-base-content/70">KW {w.weekNum}</div>
							<div class="overflow-x-auto">
								<div class="flex gap-2" style="min-width:max-content">
									<div
										class="relative w-12 shrink-0"
										style="height:{(timeCal.max - timeCal.min) * PX_PER_MIN}px"
									>
										{#each timeCal.hours as h}
											<div
												class="absolute right-1 -translate-y-1/2 text-[10px] tabular-nums text-base-content/50"
												style="top:{(h - timeCal.min) * PX_PER_MIN}px"
											>
												{hhmm(h)}
											</div>
										{/each}
									</div>
									{#each timeCal.cols as wd}
										{@const dd = w.byWd.get(wd)}
										<div class="flex-1" style="min-width:11rem">
											<div class="mb-1 text-center text-xs font-medium text-base-content/60">
												{WD2[wd]}{#if dd}
													· {ddmm(dd.items[0].dt)}{/if}
											</div>
											<div
												class="relative rounded border border-base-200 bg-base-100"
												style="height:{(timeCal.max - timeCal.min) * PX_PER_MIN}px"
											>
												{#each timeCal.hours as h}
													<div
														class="absolute inset-x-0 border-t border-base-200/70"
														style="top:{(h - timeCal.min) * PX_PER_MIN}px"
													></div>
												{/each}
												{#if dd}
													{#each dd.items as x}
														<div
															class="absolute overflow-hidden rounded border border-l-4 border-base-300 bg-base-100 p-1 shadow-sm {blockColor(
																x
															)}"
															style="top:{(x.startMin - timeCal.min) *
																PX_PER_MIN}px; height:{x.dur * PX_PER_MIN}px; left:calc({(x.col /
																dd.ncols) *
																100}% + 2px); width:calc({100 / dd.ncols}% - 4px)"
															title="{fmtAncode(x.e.zpaExam)} · {x.e.zpaExam.module} ({x.e.zpaExam
																.mainExamer}) · {hhmm(x.startMin)}–{hhmm(
																x.endMin
															)} · {x.dur} Min · ∑{x.e.studentRegsCount}"
														>
															<div
																class="flex items-center gap-1 text-[11px] font-semibold leading-tight"
															>
																<span class="font-mono">{fmtAncode(x.e.zpaExam)}</span>
																<!-- Status-Icons rechts, damit die Ancodes links bündig stehen -->
																<span class="ml-auto flex items-center gap-0.5">
																	{#if x.e.planEntry?.locked}<span
																			title="Termin fixiert (von Hand oder aus der Vorplanung): „Terminplan generieren“ verschiebt die Prüfung nicht"
																		>
																			🔒
																		</span>{/if}
																	{#if x.e.planEntry?.phaseFixed}<span title="Raumphase fixiert">
																			🏗️
																		</span>{/if}
																	{#if x.e.zpaExam?.isRepeaterExam}<span title="Wiederholung">
																			🔁
																		</span>{/if}
																</span>
															</div>
															<div class="truncate text-[10px] leading-tight">
																{x.e.zpaExam.module}
															</div>
															<div
																class="text-[10px] leading-tight tabular-nums text-base-content/60"
															>
																{hhmm(x.startMin)} · {x.dur}′ · ∑{x.e.studentRegsCount}
															</div>
														</div>
													{/each}
												{/if}
											</div>
										</div>
									{/each}
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}

			<!-- Warn-Streifen: Prüfungen außerhalb des Standardrasters. Sie erscheinen in der
			     Slot-Ansicht in ihrer Zeitfenster-Spalte (⏱-Markierung); hier die Gesamtliste. -->
			{#if examsNotOnGrid.length}
				<div class="flex flex-col gap-2 rounded-lg border border-warning/50 bg-warning/10 p-3">
					<div class="flex items-center gap-2">
						<span class="text-lg">⏱</span>
						<h2 class="text-lg font-semibold">Außerhalb des Standardrasters</h2>
						<span class="badge badge-warning badge-sm tabular-nums">{examsNotOnGrid.length}</span>
					</div>
					<p class="text-sm text-base-content/60">
						Diese Prüfungen beginnen nicht auf einer Slot-Anfangszeit (externe/fremdgeplante
						Prüfungen bzw. abweichende Zeiten). In der Slot-Ansicht stehen sie ⏱-markiert in der
						Spalte ihres Zeitfensters — die echte Startzeit ist dort als Badge angezeigt.
					</p>
					<div class="flex flex-wrap gap-2">
						{#each [...examsNotOnGrid].sort((/** @type {any} */ a, /** @type {any} */ b) => a.ancode - b.ancode) as e (e.ancode)}
							<div
								class="flex flex-col gap-0.5 rounded-md border border-l-4 border-dashed border-warning/50 border-l-warning bg-warning/10 p-2 text-xs"
							>
								<div class="flex items-center gap-2">
									<span class="badge badge-warning badge-sm gap-1 tabular-nums">
										⏱ {offGridTime(e.planEntry?.starttime)}
									</span>
									<span class="text-base-content/60">{fmtDateTime(e.planEntry?.starttime)}</span>
								</div>
								<div class="flex items-center gap-1 font-semibold">
									<span class="font-mono">{otherFkAncode(e)}</span>
									{#if e.zpaExam?.isRepeaterExam}<span title="Wiederholung">🔁</span>{/if}
								</div>
								<div class="truncate">{e.zpaExam?.module}</div>
								<div class="text-base-content/50">
									{e.zpaExam?.mainExamer} · &sum;{e.studentRegsCount}
								</div>
								{#if e.constraints?.notPlannedByMe}
									<span class="badge badge-outline badge-sm mt-0.5 self-start">
										nicht von mir geplant{otherFk(e) ? ` · ${otherFk(e)}` : ''}
									</span>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			{/if}

			<ExamsWithoutSlot
				{examsWithoutSlot}
				{showExam}
				{showAncode}
				{showExamerID}
				{showOnlyOnline}
				{showOnlyExahm}
				{selectedExam}
				{selectedExamerID}
				{onlyPlannedByMe}
				{details}
				{conflictingAncodes}
				onselected={handleSelect}
				onunselected={handleUnselect}
			/>

			{#if otherFkNoSlot.length}
				<div class="flex flex-col gap-2 rounded-lg border border-base-300 bg-base-200 p-3">
					<div class="flex items-center gap-2">
						<h2 class="text-lg font-semibold">Von anderen FKs geplant (ohne Slot)</h2>
						<span class="badge badge-neutral badge-sm tabular-nums">{otherFkNoSlot.length}</span>
					</div>
					<p class="text-sm text-base-content/60">
						Diese Prüfungen plant eine andere Fakultät — sie bekommen von dir keinen Slot. Sobald
						sie eine Zeit haben, erscheinen sie zur Konflikt-Übersicht an ihrer Zeit im Raster.
						Zeiten setzt du unter <a href="/exam/external" class="link link-primary">
							Prüfungen anderer FKs
						</a>.
					</p>
					<div class="flex flex-wrap gap-2">
						{#each otherFkNoSlot as e (e.ancode)}
							{@const t = fmtDateTime(e.planEntry?.starttime)}
							<div
								class="flex flex-col gap-0.5 rounded-md border border-l-4 border-dashed border-base-300 border-l-base-content/30 bg-base-200 p-2 text-xs opacity-90"
							>
								<div class="flex items-center gap-1 font-semibold">
									<span class="font-mono">{otherFkAncode(e)}</span>
									{#if e.zpaExam?.isRepeaterExam}<span class="ml-auto" title="Wiederholung">
											🔁
										</span>{/if}
								</div>
								<div class="truncate">{e.zpaExam?.module}</div>
								<div class="text-base-content/50">
									{e.zpaExam?.mainExamer} · ∑{e.studentRegsCount}
								</div>
								{#if t}
									<div class="tabular-nums text-base-content/70">
										{t} Uhr <span class="text-base-content/40">(außerhalb Zeitraum)</span>
									</div>
								{:else}
									<div class="text-warning">noch keine Zeit</div>
								{/if}
							</div>
						{/each}
					</div>
				</div>
			{/if}
		{/key}
	</div>
{/if}
