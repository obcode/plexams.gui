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

	function badgeColor(count: any) {
		if (count < 50) {
			return 'badge-success';
		}
		if (count < 100) {
			return 'badge-warning';
		}
		return 'badge-error';
	}

	// R-/T-building load (from the backend's buildingLoadPerSlot): students vs. seats.
	function loadColor(students: number, seats: number) {
		if (seats <= 0) return students > 0 ? 'text-error' : 'text-base-content/60';
		const ratio = students / seats;
		if (ratio > 1) return 'text-error font-semibold';
		if (ratio > 0.8) return 'text-warning';
		return 'text-base-content/70';
	}

	const SOURCE_TEXT: Record<string, string> = {
		ROOMS: 'aus dem Raumplan',
		PREPLAN: 'aus der Vorplanung (vorgeplante Räume), Rest im R-Bau',
		INFERRED: 'geschätzt: EXaHM/SEB-Prüfungen im T-Bau, alle anderen im R-Bau'
	};

	let rbauTitle = $derived(
		buildingLoad
			? `R-Bau: ${buildingLoad.rbauStudents} Studierende auf ${buildingLoad.rbauSeats} Plätzen ` +
					`(alle in diesem Slot verfügbaren Räume außer dem T-Bau, inkl. NTA-Räume und Labore — eine Obergrenze).` +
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
		<div class="flex justify-between">
			{#if !forbiddenSlot}
				<div class="badge gap-2 m-1">{mkDateShort(day.date)}, {time.start}</div>
			{/if}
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
				<div class="flex justify-end">
					{#if count > 0}
						<div class="badge {badgeColor(count)} gap-2 m-1 rounded-lg border-black">{count}</div>
					{/if}
				</div>
			{/if}
		</div>
		{#if buildingLoad && !forbiddenSlot && (buildingLoad.rbauStudents > 0 || buildingLoad.tbauSeats > 0)}
			<div class="mx-1 flex gap-3 text-xs tabular-nums">
				<span
					class={loadColor(buildingLoad.rbauStudents, buildingLoad.rbauSeats)}
					title={rbauTitle}
				>
					R {buildingLoad.rbauStudents}/{buildingLoad.rbauSeats}
				</span>
				{#if buildingLoad.tbauSeats > 0 || buildingLoad.tbauStudents > 0}
					<span
						class={loadColor(buildingLoad.tbauStudents, buildingLoad.tbauSeats)}
						title={tbauTitle}
					>
						T {buildingLoad.tbauStudents}/{buildingLoad.tbauSeats}
					</span>
				{/if}
				{#if buildingLoad.source === 'INFERRED' && buildingLoad.rbauStudents + buildingLoad.tbauStudents > 0}
					<span class="text-base-content/50" title={SOURCE_TEXT.INFERRED}>≈</span>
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
			<div class="m-1 text-xs text-error" title={loadError}>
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
