<script>
	// Was die EXaHM/SEB-Phase im Einzelnen entschieden hat (examReport.roomsPhase):
	// je Termin die gebuchten T-Bau-Räume, welche Prüfung wo sitzt, was in den
	// R-Bau geht – und die Annahmen dahinter. Damit man für das Ergebnis nicht
	// erst in den Prüfungsplan wechseln muss. Reine Anzeige; alle Zahlen kommen
	// fertig aus dem Backend.
	import { mkDateTimeShort } from '#lib/jshelper/misc.js';

	/**
	 * @typedef {{ ancode: number, seats: number }} RoomExam
	 * @typedef {{ name: string, seats: number, usableSeats: number, exahm: boolean, seb: boolean, used: number, exams: RoomExam[] }} Room
	 * @typedef {{ ancode: number, module: string, mainExamer: string, kind: string, seats: number, fixed: boolean, carriedOver: boolean, rbauSeats: number, rooms: { room: string, seats: number }[] }} Exam
	 * @typedef {{ starttime: string, tbauUsable: number, tbauUsed: number, exahmUsed: number, sebTbauUsed: number, rbauUsed: number, rooms: Room[], exams: Exam[] }} Slot
	 * @typedef {{ reductionPercent: number, rbauSebSeats: number, roomsSaved: boolean, assumptions: string[], slots: Slot[] }} Detail
	 */

	/** @type {{ detail: Detail }} */
	let { detail } = $props();

	const used = $derived((detail?.slots ?? []).filter((s) => s.exams.length));
	const unusedBookings = $derived(
		(detail?.slots ?? []).filter((s) => !s.exams.length && s.rooms.length)
	);

	/** @param {Exam} e */
	const examName = (e) =>
		e.module ? `${e.module} (${e.mainExamer}, Ancode ${e.ancode})` : `Ancode ${e.ancode}`;
</script>

<div class="flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<h3 class="text-lg font-semibold">Wer sitzt wann in welchem Raum</h3>
		{#if detail.roomsSaved}
			<span class="badge badge-success">Raumvorschlag gespeichert</span>
		{:else}
			<span class="badge badge-ghost">Raumvorschlag – nicht gespeichert</span>
		{/if}
	</div>

	<details class="collapse-arrow collapse border border-info/40 bg-info/10" open>
		<summary class="collapse-title text-sm font-medium">Annahmen dieses Laufs</summary>
		<div class="collapse-content">
			<ul class="ml-4 list-disc text-sm">
				{#each detail.assumptions as a}
					<li>{a}</li>
				{/each}
			</ul>
		</div>
	</details>

	{#each used as slot}
		{@const over = slot.tbauUsed > slot.tbauUsable}
		<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-4">
			<div class="flex flex-wrap items-center gap-2">
				<span class="font-semibold">{mkDateTimeShort(slot.starttime)}</span>
				{#if slot.rooms.length}
					<span
						class="badge tabular-nums {over ? 'badge-error' : 'badge-outline'}"
						title="belegte von nutzbaren Plätzen im T-Bau (Abzug schon berücksichtigt)"
					>
						T-Bau {slot.tbauUsed} von {slot.tbauUsable}
					</span>
				{:else}
					<span
						class="badge badge-warning"
						title="zu diesem Termin ist der T-Bau nicht für uns gebucht"
					>
						kein T-Bau gebucht
					</span>
				{/if}
				{#if slot.rbauUsed}
					<span
						class="badge tabular-nums {slot.rbauUsed > detail.rbauSebSeats
							? 'badge-error'
							: 'badge-warning'}"
						title="SEB-Plätze, die nicht in den T-Bau passen"
					>
						R-Bau {slot.rbauUsed} von {detail.rbauSebSeats}
					</span>
				{/if}
			</div>

			<div class="overflow-x-auto">
				<table class="table table-sm">
					<thead>
						<tr>
							<th>Prüfung</th>
							<th>Art</th>
							<th class="text-right">Plätze</th>
							<th>Räume im T-Bau</th>
							<th class="text-right">R-Bau</th>
						</tr>
					</thead>
					<tbody>
						{#each slot.exams as e}
							<tr>
								<td>
									<a class="link-hover link" href="/exam/assembledExams/{e.ancode}">
										{examName(e)}
									</a>
									{#if e.fixed}
										<span
											class="badge badge-ghost badge-sm"
											title="Termin war schon vor dem Lauf fest"
										>
											fester Termin
										</span>
									{/if}
									{#if e.carriedOver}
										<span
											class="badge badge-ghost badge-sm"
											title="hat früher begonnen und belegt die Räume wegen des langen Nachlaufs noch"
										>
											läuft noch
										</span>
									{/if}
								</td>
								<td>
									<span
										class="badge badge-sm {e.kind === 'EXAHM'
											? 'badge-primary'
											: 'badge-secondary'}"
									>
										{e.kind === 'EXAHM' ? 'EXaHM' : 'SEB'}
									</span>
								</td>
								<td class="text-right tabular-nums">{e.seats}</td>
								<td>
									{#if e.rooms.length}
										<div class="flex flex-wrap gap-1">
											{#each e.rooms as r}
												<span class="badge badge-outline badge-sm tabular-nums">
													{r.room}: {r.seats}
												</span>
											{/each}
										</div>
									{:else}
										<span class="text-base-content/50">–</span>
									{/if}
								</td>
								<td class="text-right tabular-nums">{e.rbauSeats || '–'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			{#if slot.rooms.length}
				<div class="flex flex-wrap gap-2 text-xs text-base-content/60">
					{#each slot.rooms as r}
						<span
							class="rounded border border-base-300 px-2 py-1 tabular-nums"
							title="{r.seats} Plätze im Raum, davon {r.usableSeats} nutzbar"
						>
							{r.name}: {r.used} von {r.usableSeats}
							<span class="text-base-content/40">({r.seats})</span>
						</span>
					{/each}
				</div>
			{/if}
		</div>
	{/each}

	{#if unusedBookings.length}
		<div class="flex flex-col gap-1 rounded-lg border border-base-300 bg-base-100 p-3">
			<span class="text-sm font-medium">
				T-Bau gebucht, aber ohne EXaHM/SEB-Prüfung ({unusedBookings.length})
			</span>
			<div class="flex flex-wrap gap-1">
				{#each unusedBookings as s}
					<span class="badge badge-ghost badge-sm tabular-nums">
						{mkDateTimeShort(s.starttime)} · {s.tbauUsable} Plätze
					</span>
				{/each}
			</div>
		</div>
	{/if}
</div>
