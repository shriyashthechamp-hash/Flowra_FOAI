import { create } from "zustand";
import type { Room, Student, Subject, ScheduleResult } from "@/lib/scheduler";

type State = {
  rooms: Room[];
  students: Student[];
  subjects: Subject[];
  startDate: string;
  endDate: string;
  slots: string[];
  result: ScheduleResult | null;
  setRooms: (r: Room[]) => void;
  setStudents: (s: Student[]) => void;
  setSubjects: (s: Subject[]) => void;
  setDates: (s: string, e: string) => void;
  setSlots: (s: string[]) => void;
  setResult: (r: ScheduleResult | null) => void;
};

const today = new Date();
const inFive = new Date(Date.now() + 5 * 86400000);
const fmt = (d: Date) => d.toISOString().slice(0, 10);

export const useFlowra = create<State>((set) => ({
  rooms: [],
  students: [],
  subjects: [],
  startDate: fmt(today),
  endDate: fmt(inFive),
  slots: ["08:00 - 09:30", "10:00 - 11:30", "12:00 - 13:30", "14:00 - 15:30"],
  result: null,
  setRooms: (rooms) => set({ rooms }),
  setStudents: (students) => set({ students }),
  setSubjects: (subjects) => set({ subjects }),
  setDates: (startDate, endDate) => set({ startDate, endDate }),
  setSlots: (slots) => set({ slots }),
  setResult: (result) => set({ result }),
}));

export function getDateRange(start: string, end: string): string[] {
  const dates: string[] = [];
  const s = new Date(start);
  const e = new Date(end);
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}
