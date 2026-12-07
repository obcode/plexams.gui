<script>
	// Was die EXaHM/SEB-Phase im Einzelnen entschieden hat (examReport.roomsPhase):
	// je Termin die gebuchten T-Bau-Räume, welche Prüfung wo sitzt, was in den
	// R-Bau geht (oder als kleiner Rest im T-Bau auf sonst frei gehaltenen Plätzen
	// bleibt) – und die Annahmen dahinter. Damit man für das Ergebnis nicht
	// erst in den Prüfungsplan wechseln muss. Reine Anzeige; alle Zahlen kommen
	// fertig aus dem Backend.
	import { mkDateTimeShort } from '#lib/jshelper/misc.js';

	/**
	 * @typedef {{ ancode: number, seats: number }} RoomExam
	 * @typedef {{ name: string, seats: number, usableSeats: number, exahm: boolean, seb: boolean, used: number, reserveUsed?: number, exams: RoomExam[] }} Room
	 * @typedef {{ ancode: number, module: string, mainExamer: string, kind: string, seats: number, fixed: boolean, carriedOver: boolean, roomsFrom: string, roomsUntil: string, rbauSeats: number, reserveSeats?: number, rooms: { room: string, seats: number }[] }} Exam
	 * @typedef {{ starttime: string, tbauUsable: number, tbauUsed: number, exahmUsed: number, sebTbauUsed: number, rbauUsed: number, reserveUsed?: number, rooms: Room[], exams: Exam[] }} Slot
	 * @typedef {{ reductionPercent: number, rbauSebSeats: number, borrowSeats?: number, roomsSaved: boolean, assumptions: string[], warnings: string[], slots: Slot[] }} Detail
	 */

	/** @type {{ detail: Detail }} */
	let { detail } = $props();

	const used = $derived((detail?.slots ?? []).filter((s) => s.exams.length));
	const unusedBookings = $derived(
		(detail?.slots ?? []).filter((s) => !s.exams.length && s.rooms.length)
	);

	/** @param {string} iso */
	const hhmm = (iso) =>
		new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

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

	<details class="collapse-arrow collapse max-w-5xl border border-info/40 bg-info/10" open>
		<summary class="collapse-title text-sm font-medium">Annahmen dieses Laufs</summary>
		<div class="collapse-content">
			<ul class="ml-4 list-disc text-sm">
				{#each detail.assumptions as a}
					<li>{a}</li>
				{/each}
			</ul>
		</div>
	</details>

	{#if (detail.warnings ?? []).length}
		<div
			class="flex max-w-5xl flex-col gap-1 rounded-lg border border-warning/40 bg-warning/10 p-3"
		>
			<span class="text-sm font-medium">Bitte prüfen ({detail.warnings.length})</span>
			<ul class="ml-4 list-disc text-sm">
				{#each detail.warnings as w}
					<li>{w}</li>
				{/each}
			</ul>
		</div>
	{/if}

	<!-- Karten in einem Raster statt über die volle Breite: auf einem breiten
	     Bildschirm zog sich sonst jede Tabelle quer über den Monitor, und die
	     Spalten standen in jeder Karte woanders. Feste Spaltenbreiten (table-fixed)
	     halten sie über alle Karten gleich. -->
	<div class="grid grid-cols-1 gap-4 xl:grid-cols-2 min-[2200px]:grid-cols-3">
		{#each used as slot}
			{@const reserve = slot.reserveUsed ?? 0}
			{@const over = slot.tbauUsed - reserve > slot.tbauUsable}
			<div class="flex flex-col gap-3 rounded-lg border border-base-300 bg-base-100 p-4">
				<div class="flex flex-wrap items-center gap-2">
					<span class="text-base font-semibold">{mkDateTimeShort(slot.starttime)}</span>
					{#if slot.rooms.length}
						<span
							class="badge tabular-nums {over ? 'badge-error' : 'badge-outline'}"
							title="belegte von nutzbaren Plätzen im T-Bau (Abzug schon berücksichtigt)"
						>
							T-Bau {slot.tbauUsed - reserve} von {slot.tbauUsable}
						</span>
						{#if reserve}
							<span
								class="badge badge-info tabular-nums"
								title="Kleiner Überlauf: {reserve === 1
									? 'dieser SEB-Platz bleibt'
									: 'diese SEB-Plätze bleiben'} im T-Bau, auf Plätzen, die sonst wegen defekter Rechner frei gehalten werden. Dafür wird kein Raum im R-Bau gebraucht."
							>
								+ {reserve} aus der Reserve
							</span>
						{/if}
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
					<table class="table table-sm min-w-[34rem] table-fixed">
						<colgroup>
							<col />
							<col class="w-20" />
							<col class="w-16" />
							<col class="w-40" />
							<col class="w-16" />
						</colgroup>
						<thead>
							<tr>
								<th>Prüfung</th>
								<th>Art</th>
								<th class="text-right">Plätze</th>
								<th>T-Bau</th>
								<th class="text-right">R-Bau</th>
							</tr>
						</thead>
						<tbody>
							{#each slot.exams as e}
								<tr class="align-top">
									<td>
										<a
											class="link-hover link block truncate font-medium"
											href="/exam/assembledExams/{e.ancode}"
											title={examName(e)}
										>
											{e.module || `Ancode ${e.ancode}`}
										</a>
										<div class="flex flex-wrap items-center gap-1 text-xs text-base-content/60">
											<span class="truncate">
												{#if e.module}{e.mainExamer}, Ancode {e.ancode}{/if}
											</span>
											<span
												class="tabular-nums"
												title="so lange braucht die Prüfung ihre Räume: Beginn minus Vorlauf bis Ende plus Nachlauf"
											>
												· Räume {hhmm(e.roomsFrom)}–{hhmm(e.roomsUntil)}
											</span>
											{#if e.fixed}
												<span
													class="badge badge-ghost badge-xs"
													title="Termin war schon vor dem Lauf fest"
												>
													fester Termin
												</span>
											{/if}
											{#if e.carriedOver}
												<span
													class="badge badge-ghost badge-xs"
													title="hat früher begonnen und belegt die Räume wegen des langen Nachlaufs noch"
												>
													läuft noch
												</span>
											{/if}
										</div>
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
											<div class="flex flex-col gap-0.5 tabular-nums">
												{#each e.rooms as r}
													<div class="flex justify-between gap-2">
														<span>{r.room}</span>
														<span>{r.seats}</span>
													</div>
												{/each}
												{#if e.reserveSeats}
													<div
														class="text-xs text-info"
														title="Plätze, die sonst wegen defekter Rechner frei gehalten werden – so bleibt die Prüfung ganz im T-Bau"
													>
														davon {e.reserveSeats} aus der Reserve
													</div>
												{/if}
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
					<!-- Raumauslastung als Balken: belegt von nutzbar, dahinter die Raumgröße -->
					<div
						class="mt-auto grid grid-cols-2 gap-x-4 gap-y-2 border-t border-base-200 pt-3 sm:grid-cols-4"
					>
						{#each slot.rooms as r}
							{@const lent = r.reserveUsed ?? 0}
							<div
								class="flex flex-col gap-1"
								title="{r.name}: {r.used - lent} von {r.usableSeats} nutzbaren Plätzen belegt{lent
									? `, dazu ${lent} aus der Reserve`
									: ''} ({r.seats} Plätze im Raum)"
							>
								<div class="flex items-baseline justify-between gap-1 text-xs">
									<span class="font-medium">{r.name}</span>
									<span class="tabular-nums text-base-content/60">
										{r.used - lent}/{r.usableSeats}{#if lent}<span class="text-info">
												+{lent}
											</span>{/if}
									</span>
								</div>
								<progress
									class="progress h-1.5 w-full {r.used - lent > r.usableSeats
										? 'progress-error'
										: lent
											? 'progress-info'
											: 'progress-primary'}"
									value={r.used - lent}
									max={r.usableSeats}
								></progress>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/each}
	</div>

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
