/**
 * Which exams sit in which room at one start time — so a room card can show that a room
 * is shared with another exam (the room plan seats concurrent exams together only when
 * rooms run short).
 *
 * @param {any[]} examsInSlot planned exams of one start time (each with plannedRooms)
 * @returns {Map<string, {ancode: number, students: number}[]>} room name → exams in it
 */
export function roomOccupancy(examsInSlot) {
	/** @type {Map<string, {ancode: number, students: number}[]>} */
	const byRoom = new Map();
	for (const pe of examsInSlot ?? []) {
		const ancode = pe?.zpaExam?.ancode;
		if (ancode == null) continue;
		for (const r of pe.plannedRooms ?? []) {
			const name = r?.room?.name;
			if (!name || name === 'No Room' || name === 'ONLINE') continue;
			const list = byRoom.get(name) ?? [];
			const students = r.studentsInRoom?.length ?? 0;
			const same = list.find((x) => x.ancode === ancode);
			if (same) same.students += students;
			else list.push({ ancode, students });
			byRoom.set(name, list);
		}
	}
	return byRoom;
}

/**
 * The other exams sharing `roomName` with exam `ancode`, sorted by ancode.
 *
 * @param {Map<string, {ancode: number, students: number}[]>} occupancy from roomOccupancy
 * @param {string} roomName
 * @param {number} ancode
 */
export function sharedWith(occupancy, roomName, ancode) {
	return (occupancy.get(roomName) ?? [])
		.filter((x) => x.ancode !== ancode)
		.sort((a, b) => a.ancode - b.ancode);
}
