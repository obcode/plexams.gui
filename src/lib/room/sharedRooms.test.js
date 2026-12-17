import { describe, expect, it } from 'vitest';
import { roomOccupancy, seatsTaken, sharedWith } from './sharedRooms.js';

/** @param {number} ancode @param {[string, number, number?][]} rooms */
const exam = (ancode, rooms) => ({
	zpaExam: { ancode },
	plannedRooms: rooms.map(([name, n, buffer]) => ({
		room: { name },
		studentsInRoom: Array.from({ length: n }, (_, i) => `${ancode}-${name}-${i}`),
		bufferSeats: buffer ?? 0
	}))
});

describe('sharedRooms', () => {
	const occ = roomOccupancy([
		exam(289, [
			['R0.009', 13],
			['R2.007', 17]
		]),
		exam(383, [['R2.007', 4, 1]]),
		exam(117, [
			['R0.007', 17],
			['No Room', 2]
		])
	]);

	it('lists the other exams in a shared room', () => {
		expect(sharedWith(occ, 'R2.007', 289)).toEqual([{ ancode: 383, students: 4, buffer: 1 }]);
		expect(sharedWith(occ, 'R2.007', 383)).toEqual([{ ancode: 289, students: 17, buffer: 0 }]);
	});

	it('is empty for a room of its own', () => {
		expect(sharedWith(occ, 'R0.009', 289)).toEqual([]);
		expect(sharedWith(occ, 'R0.007', 117)).toEqual([]);
	});

	it('ignores the No Room placeholder', () => {
		expect(occ.has('No Room')).toBe(false);
	});

	it('adds up an NTA room and the normal room of the same exam', () => {
		const o = roomOccupancy([exam(1, [['R1.011', 1]]), exam(1, [['R1.011', 2]])]);
		expect(o.get('R1.011')).toEqual([{ ancode: 1, students: 3, buffer: 0 }]);
	});

	it('counts the Platz-Puffer as taken seats', () => {
		expect(seatsTaken(occ, 'R2.007')).toBe(17 + 4 + 1);
		expect(seatsTaken(occ, 'R0.009')).toBe(13);
		expect(seatsTaken(occ, 'nowhere')).toBe(0);
	});

	it('ignores a follower without seats of its own', () => {
		const occ = roomOccupancy([
			{
				zpaExam: { ancode: 294 },
				plannedRooms: [{ room: { name: 'R1.008' }, studentsInRoom: [1, 2] }]
			},
			{ zpaExam: { ancode: 297 }, plannedRooms: [{ room: { name: 'R1.008' }, studentsInRoom: [] }] }
		]);
		expect(sharedWith(occ, 'R1.008', 294)).toEqual([]);
		expect(sharedWith(occ, 'R1.008', 297)).toEqual([{ ancode: 294, students: 2, buffer: 0 }]);
	});
});
