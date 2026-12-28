<script lang="ts">
	import { onMount } from 'svelte';
	import { mkDateShort } from '#lib/jshelper/misc.js';
	import { combineStarttime } from '#lib/exam/setExamTime.ts';
	import { errorMessage, postApi } from '#lib/apiClient.js';

	import SlotExam from '#lib/examsInPlan/SlotExam.svelte';
	let {
		day,
		time,
		forbiddenSlot,
		buildingLoad = null,
		exahmrooms,
		selectedExam,
		selectedExamerID,
		onlyPlannedByMe,
		onlyConflicts,
		details,
		showExam,
		showAncode,
		showExamerID,
		showOnlyOnline,
		showOnlyExahm,
		showOnlyEXaHMRooms,
		conflictingAncodes,
		refresh = $bindable(),
		onselected,
		onunselected,
		onplace
	} = $props();

	let exams = $state<any[]>([]);

	// Leerer (freier) Slot: keine von mir zu planende Prüfung platziert und nicht global
	// gesperrt. Prüfungen anderer FKs / notPlannedByMe (auch external) zählen NICHT als
	// belegt — für sie wird ohnehin kein Sitzplatz-Count angezeigt. So gelten auch Slots,
	// die nur solche Prüfungen enthalten, als frei und werden dezent hervorgehoben.
	// Erst nach dem ersten Laden (loaded) werten, sonst blitzt jeder Slot kurz „leer".
	let loaded = $state(false);
	let loadError = $state('');
	let myExamsCount = $derived(
		exams.filter((exam: any) => !exam.constraints || !exam.constraints.notPlannedByMe).length
	);
	let isEmpty = $derived(loaded && !loadError && myExamsCount === 0 && !forbiddenSlot);

	async function fetchExams() {
		try {
			const data = await postApi('/api/slot/examsAt', {
				starttime: combineStarttime(day.date, time.start, day.date)
			});
			exams = data.examsAt ?? [];
			loadError = '';
		} catch (e) {
			exams = [];
			loadError = errorMessage(e);
		}
		loaded = true;
		countIt();
	}

	let exahm = exahmrooms;

	let count = $state(0);

	function countIt() {
		let counted = 0;
		for (const exam of exams) {
			if (!exam.constraints || (exam.constraints && !exam.constraints.notPlannedByMe)) {
				counted += exam.studentRegsCount;
			}
		}
		count = counted;
	}

	// Severity of one building's load: 0 = fine, 1 = above 80 %, 2 = overbooked (or
	// students without any seats); null = nothing there (no seats, no students).
	function loadLevel(students: number, seats: number): number | null {
		if (seats <= 0) return students > 0 ? 2 : null;
		const ratio = students / seats;
		if (ratio > 1) return 2;
		if (ratio > 0.8) return 1;
		return 0;
	}

	// The total badge takes the colour of the more critical building (R or T), so it agrees
	// with the R/T figures below it. Without building figures the old fixed thresholds apply.
	function badgeColor(count: number) {
		if (buildingLoad) {
			const levels = [
				loadLevel(buildingLoad.rbauStudents, buildingLoad.rbauSeats),
				loadLevel(buildingLoad.rbauPlainStudents, buildingLoad.rbauPlainSeats)
			];
			if (buildingLoad.tbauSeats > 0 || buildingLoad.tbauStudents > 0) {
				levels.push(loadLevel(buildingLoad.tbauStudents, buildingLoad.tbauSeats));
			}
			const worst = Math.max(...levels.map((l) => l ?? 0));
			return ['badge-success', 'badge-warning', 'badge-error'][worst];
		}
		if (count < 50) return 'badge-success';
		if (count < 100) return 'badge-warning';
		return 'badge-error';
	}

	// R-/T-building load (from the backend's buildingLoadPerSlot): students vs. seats.
	function loadColor(students: number, seats: number) {
		const level = loadLevel(students, seats);
		if (level === 2) return 'text-error-ink font-semibold';
		if (level === 1) return 'text-warning-ink';
		return level === null ? 'text-muted' : 'text-muted';
	}

	const SOURCE_TEXT: Record<string, string> = {
		ROOMS: 'aus dem Raumplan',
		PREPLAN: 'aus der Vorplanung (vorgeplante Räume), Rest im R-Bau',
		INFERRED: 'geschätzt: EXaHM/SEB-Prüfungen im T-Bau, alle anderen im R-Bau'
	};

	// R-building: the ordinary rooms are what counts for most exams. Labs, SEB and NTA rooms
	// are shown separately, because an exam without special room needs cannot use them.
	let rbauSpecialStudents = $derived(
		buildingLoad ? buildingLoad.rbauStudents - buildingLoad.rbauPlainStudents : 0
	);
	let rbauSpecialSeats = $derived(
		buildingLoad ? buildingLoad.rbauSeats - buildingLoad.rbauPlainSeats : 0
	);
	let rbauTitle = $derived(
		buildingLoad
			? `R-Bau, normale Räume: ${buildingLoad.rbauPlainStudents} Studierende auf ${buildingLoad.rbauPlainSeats} Plätzen. ` +
					`Nur diese Räume kann eine Prüfung ohne besondere Raumanforderungen nutzen; ` +
					`angefragte Räume (z. B. R1.046) zählen nur, wenn sie für diesen Slot angefragt sind.\n` +
					`Dazu Labore, SEB- und NTA-Räume: ${rbauSpecialStudents} Studierende auf ${rbauSpecialSeats} Plätzen ` +
					`(R-Bau insgesamt ${buildingLoad.rbauStudents} auf ${buildingLoad.rbauSeats}).` +
					(buildingLoad.rbauStudents + buildingLoad.tbauStudents > 0
						? `\nAufteilung ${SOURCE_TEXT[buildingLoad.source] ?? ''}.`
						: '')
			: ''
	);
	let tbauTitle = $derived(
		buildingLoad
			? `T-Bau (in Anny gebucht): ${buildingLoad.tbauStudents} Studierende auf ${buildingLoad.tbauSeats} nutzbaren Plätzen ` +
					`(${buildingLoad.tbauSeatsPhysical} Plätze abzüglich Reserve für defekte Rechner).` +
					(buildingLoad.rbauStudents + buildingLoad.tbauStudents > 0
						? `\nAufteilung ${SOURCE_TEXT[buildingLoad.source] ?? ''}.`
						: '')
			: ''
	);

	onMount(() => {
		fetchExams();
	});

	$effect(() => {
		if (refresh) {
			fetchExams();
			refresh = false;
		}
	});
</script>

<div class="h-full rounded">
	<!-- Dezente „leer"-Markierung als absolute Ebene: füllt die volle Zellenhöhe (die
	     Tabellenzeile wird durch belegte Nachbarzellen höher), während der Inhalt selbst
	     einzeilig bleibt. h-full/Prozenthöhe greift in Tabellenzellen nicht — daher der
	     inset-0-Layer gegen die relative <td>. -->
	{#if isEmpty}
		<div
			class="pointer-events-none absolute inset-0 rounded bg-base-300/70 outline-2 outline-dashed outline-base-content/25"
		></div>
	{/if}
	<div class="relative z-10">
		<!-- Date and time stand in the head of the grid; here only as a tooltip. -->
		<div
			class="flex min-h-7 justify-between"
			title={forbiddenSlot ? undefined : `${mkDateShort(day.date)}, ${time.start}`}
		>
			{#if selectedExam != null && selectedExam !== -1 && !forbiddenSlot}
				<button
					class="btn btn-primary btn-xs m-1"
					title="gewählte Prüfung auf {time.start} ({mkDateShort(day.date)}) setzen"
					onclick={() => onplace?.({ day, time })}
				>
					＋ hier
				</button>
			{/if}
			{#if exams.length > 0}
				<div class="ml-auto flex justify-end">
					{#if count > 0}
						<div
							class="badge {badgeColor(
								count
							)} gap-2 m-1 rounded-md border-transparent font-semibold"
							title="Studierende aller eigenen Prüfungen im Slot. Die Farbe zeigt den kritischeren Wert von R- und T-Bau (über 80 % gelb, überbucht rot)."
						>
							{count}
						</div>
					{/if}
				</div>
			{/if}
		</div>
		{#if buildingLoad && !forbiddenSlot && (buildingLoad.rbauStudents > 0 || buildingLoad.tbauSeats > 0)}
			<div class="mx-1 flex gap-3 text-xs tabular-nums">
				<span
					class={loadColor(buildingLoad.rbauPlainStudents, buildingLoad.rbauPlainSeats)}
					title={rbauTitle}
				>
					R {buildingLoad.rbauPlainStudents}/{buildingLoad.rbauPlainSeats}
				</span>
				{#if rbauSpecialStudents > 0}
					<span class={loadColor(rbauSpecialStudents, rbauSpecialSeats)} title={rbauTitle}>
						Lab/NTA {rbauSpecialStudents}/{rbauSpecialSeats}
					</span>
				{/if}
				{#if buildingLoad.tbauSeats > 0 || buildingLoad.tbauStudents > 0}
					<span
						class={loadColor(buildingLoad.tbauStudents, buildingLoad.tbauSeats)}
						title={tbauTitle}
					>
						T {buildingLoad.tbauStudents}/{buildingLoad.tbauSeats}
					</span>
				{/if}
				{#if buildingLoad.source === 'INFERRED' && buildingLoad.rbauStudents + buildingLoad.tbauStudents > 0}
					<span class="text-faint" title={SOURCE_TEXT.INFERRED}>≈</span>
				{/if}
			</div>
		{/if}
		{#if showOnlyEXaHMRooms}
			<div>
				{#each exahm as room}
					<div class="badge badge-warning m-1 rounded-lg border-black">{room.name}</div>
				{/each}
			</div>
		{/if}

		{#if loadError}
			<div class="m-1 text-xs text-error-ink" title={loadError}>
				Prüfungen nicht ladbar: {loadError}
			</div>
		{/if}

		{#each exams as exam}
			<SlotExam
				{exam}
				{showExam}
				{showAncode}
				{showExamerID}
				{showOnlyOnline}
				{showOnlyExahm}
				{selectedExam}
				{selectedExamerID}
				{onlyPlannedByMe}
				{onlyConflicts}
				{details}
				inSlot={true}
				{conflictingAncodes}
				{onselected}
				{onunselected}
			/>
		{/each}
	</div>
</div>
