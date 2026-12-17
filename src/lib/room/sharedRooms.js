/**
 * @typedef {{ancode: number, students: number, buffer: number}} Occupant
 * students: students seated; buffer: seats held for the exam's Platz-Puffer
 */

/**
 * Which exams sit in which room at one start time — so a room card can show that a room
 * is shared with another exam (the room plan seats concurrent exams together only when
 * rooms run short).
 *
 * @param {any[]} examsInSlot planned exams of one start time (each with plannedRooms)
 * @returns {Map<string, Occupant[]>} room name → exams in it
 */
export function roomOccupancy(examsInSlot) {
	/** @type {Map<string, Occupant[]>} */
	const byRoom = new Map();
	for (const pe of examsInSlot ?? []) {
		const ancode = pe?.zpaExam?.ancode;
		if (ancode == null) continue;
		for (const r of pe.plannedRooms ?? []) {
			const name = r?.room?.name;
			if (!name || name === 'No Room' || name === 'ONLINE') continue;
			const list = byRoom.get(name) ?? [];
			const students = r.studentsInRoom?.length ?? 0;
			const buffer = r.bufferSeats ?? 0;
			const same = list.find((x) => x.ancode === ancode);
			if (same) {
				same.students += students;
				same.buffer += buffer;
			} else list.push({ ancode, students, buffer });
			byRoom.set(name, list);
		}
	}
	return byRoom;
}

/**
 * The other exams sharing `roomName` with exam `ancode`, sorted by ancode. An exam taking no
 * seat there (a follower — "gleicher Termin und Raum wie" — writes with its host's students)
 * does not count as sharing.
 *
 * @param {Map<string, Occupant[]>} occupancy from roomOccupancy
 * @param {string} roomName
 * @param {number} ancode
 */
export function sharedWith(occupancy, roomName, ancode) {
	return (occupancy.get(roomName) ?? [])
		.filter((x) => x.ancode !== ancode && x.students + x.buffer > 0)
		.sort((a, b) => a.ancode - b.ancode);
}

/**
 * Seats taken in `roomName` by all exams at this start time: students plus Platz-Puffer.
 *
 * @param {Map<string, Occupant[]>} occupancy from roomOccupancy
 * @param {string} roomName
 */
export function seatsTaken(occupancy, roomName) {
	return (occupancy.get(roomName) ?? []).reduce((n, x) => n + x.students + x.buffer, 0);
}
