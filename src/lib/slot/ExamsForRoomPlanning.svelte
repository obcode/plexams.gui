<script lang="ts">
	import ExamWithNTAsForRoomPlanning from '#lib/exam/ExamWithNTAsForRoomPlanning.svelte';
	import { onMount } from 'svelte';
	import { errorMessage, postApi } from '#lib/apiClient.js';
	import { roomOccupancy } from '#lib/room/sharedRooms.js';

	let {
		day,
		time,
		starttime,
		showOnlyExamsWithNTAs,
		details,
		showRooms,
		dimOthers = false,
		showOnlyWithoutRoom = false,
		highlightNotPrePlanned = false,
		// fix vorgeplante Platzzahlen je „ancode|raum|mtknr"
		prePlannedSeats = {},
		// Ancodes mit nicht zugeordneten Studierenden
		unplacedAncodes = new Set()
	}: {
		day: number;
		time: number;
		starttime: string;
		showOnlyExamsWithNTAs: boolean;
		details: boolean;
		showRooms: any;
		dimOthers?: boolean;
		showOnlyWithoutRoom?: boolean;
		highlightNotPrePlanned?: boolean;
		prePlannedSeats?: Record<string, number>;
		unplacedAncodes?: Set<number>;
	} = $props();

	let examsInSlot = $state<any[]>([]);

	let loadError = $state('');

	// which exams sit in which room at this start time (shows shared rooms on the cards)
	let occupancy = $derived(roomOccupancy(examsInSlot));

	async function fetchExamsInSlot() {
		try {
			const data = await postApi('/api/slot/examsAt', { starttime });
			examsInSlot = data.examsAt ?? [];
			loadError = '';
		} catch (e) {
			examsInSlot = [];
			loadError = errorMessage(e);
		}
	}

	onMount(() => {
		fetchExamsInSlot();
	});
</script>

{#if loadError}
	<div class="m-1 text-xs text-error-ink">Prüfungen nicht ladbar: {loadError}</div>
{/if}

{#each examsInSlot as plannedExam}
	{#if !plannedExam.constraints || !plannedExam.constraints.notPlannedByMe}
		<ExamWithNTAsForRoomPlanning
			{plannedExam}
			{showOnlyExamsWithNTAs}
			{details}
			{showRooms}
			{dimOthers}
			{day}
			{time}
			{starttime}
			{showOnlyWithoutRoom}
			{highlightNotPrePlanned}
			{prePlannedSeats}
			{unplacedAncodes}
			{occupancy}
		/>
	{/if}
{/each}
