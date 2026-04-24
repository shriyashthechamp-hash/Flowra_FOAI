// Conflict-free exam scheduling engine (greedy + backtracking light)
export type Room = { id: string; name: string; capacity: number };
export type Student = { id: string; name: string; subjects: string[] };
export type Subject = { code: string; name: string };

export type ScheduledExam = {
  subject: string;
  subjectName: string;
  day: number; // 0-indexed
  date: string;
  slot: string;
  rooms: { room: string; students: string[] }[];
  totalStudents: number;
};

export type Conflict = {
  type: "overlap" | "capacity" | "back-to-back";
  severity: "critical" | "warning";
  message: string;
  details?: string;
};

export type ScheduleResult = {
  exams: ScheduledExam[];
  conflicts: Conflict[];
  efficiency: number;
  unscheduled: string[];
};

export function generateSchedule(
  rooms: Room[],
  students: Student[],
  subjects: Subject[],
  dates: string[],
  slots: string[]
): ScheduleResult {
  // Map subject -> students enrolled
  const subjectStudents = new Map<string, string[]>();
  subjects.forEach((s) => subjectStudents.set(s.code, []));
  students.forEach((st) => {
    st.subjects.forEach((sub) => {
      if (!subjectStudents.has(sub)) subjectStudents.set(sub, []);
      subjectStudents.get(sub)!.push(st.id);
    });
  });

  // Sort subjects largest first
  const sortedSubjects = [...subjects].sort(
    (a, b) => (subjectStudents.get(b.code)?.length || 0) - (subjectStudents.get(a.code)?.length || 0)
  );

  const totalRoomCap = rooms.reduce((s, r) => s + r.capacity, 0);
  const exams: ScheduledExam[] = [];
  const conflicts: Conflict[] = [];
  const unscheduled: string[] = [];

  // Track student -> set of "day-slot" keys
  const studentBusy = new Map<string, Set<string>>();
  // Track room -> set of "day-slot" keys
  const roomBusy = new Map<string, Set<string>>();
  rooms.forEach((r) => roomBusy.set(r.id, new Set()));

  for (const subj of sortedSubjects) {
    const enrolled = subjectStudents.get(subj.code) || [];
    if (enrolled.length === 0) continue;

    let placed = false;
    outer: for (let d = 0; d < dates.length; d++) {
      for (const slot of slots) {
        const key = `${d}-${slot}`;
        // Check no enrolled student has overlap
        const overlap = enrolled.some((sid) => studentBusy.get(sid)?.has(key));
        if (overlap) continue;

        // Pick rooms greedily (largest first) to fit all students
        const available = rooms
          .filter((r) => !roomBusy.get(r.id)!.has(key))
          .sort((a, b) => b.capacity - a.capacity);
        let need = enrolled.length;
        const allocation: { room: string; students: string[] }[] = [];
        let idx = 0;
        for (const r of available) {
          if (need <= 0) break;
          const take = Math.min(need, r.capacity);
          const slice = enrolled.slice(idx, idx + take);
          allocation.push({ room: r.name, students: slice });
          idx += take;
          need -= take;
        }
        if (need > 0) {
          // Not enough capacity at this slot
          if (enrolled.length > totalRoomCap) {
            conflicts.push({
              type: "capacity",
              severity: "critical",
              message: `${subj.code} exceeds total room capacity`,
              details: `${enrolled.length} students vs ${totalRoomCap} seats`,
            });
            unscheduled.push(subj.code);
            placed = true;
            break outer;
          }
          continue;
        }

        // Commit
        allocation.forEach((a) => {
          const room = rooms.find((r) => r.name === a.room)!;
          roomBusy.get(room.id)!.add(key);
        });
        enrolled.forEach((sid) => {
          if (!studentBusy.has(sid)) studentBusy.set(sid, new Set());
          studentBusy.get(sid)!.add(key);
        });
        exams.push({
          subject: subj.code,
          subjectName: subj.name,
          day: d,
          date: dates[d],
          slot,
          rooms: allocation,
          totalStudents: enrolled.length,
        });
        placed = true;
        break outer;
      }
    }
    if (!placed) {
      unscheduled.push(subj.code);
      conflicts.push({
        type: "overlap",
        severity: "critical",
        message: `Could not place ${subj.code}`,
        details: "No conflict-free slot available",
      });
    }
  }

  // Detect back-to-back (same student, consecutive slots same day)
  const slotIndex = new Map(slots.map((s, i) => [s, i]));
  studentBusy.forEach((set, sid) => {
    const arr = [...set].map((k) => {
      const [d, ...rest] = k.split("-");
      return { day: +d, slot: rest.join("-") };
    });
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[i].day === arr[j].day) {
          const a = slotIndex.get(arr[i].slot)!;
          const b = slotIndex.get(arr[j].slot)!;
          if (Math.abs(a - b) === 1) {
            conflicts.push({
              type: "back-to-back",
              severity: "warning",
              message: `Back-to-back exam for student ${sid}`,
              details: `Day ${arr[i].day + 1}: ${arr[i].slot} → ${arr[j].slot}`,
            });
          }
        }
      }
    }
  });

  const efficiency = subjects.length === 0 ? 0 : Math.round(((subjects.length - unscheduled.length) / subjects.length) * 1000) / 10;

  return { exams, conflicts, unscheduled, efficiency };
}

// Demo data generator
export function demoData() {
  const rooms: Room[] = [
    { id: "r1", name: "ROOM_402", capacity: 40 },
    { id: "r2", name: "ARENA_A", capacity: 120 },
    { id: "r3", name: "ARENA_B", capacity: 80 },
    { id: "r4", name: "LAB_07", capacity: 30 },
  ];
  const subjects: Subject[] = [
    { code: "ADV_CALC", name: "Advanced Calculus" },
    { code: "QUANTUM_I", name: "Quantum Physics I" },
    { code: "NEURAL_V2", name: "Neural Networks V2" },
    { code: "ALGO_DSGN", name: "Algorithm Design" },
    { code: "BIO_INFO", name: "Bioinformatics" },
    { code: "THERMO", name: "Thermodynamics" },
    { code: "RESEARCH", name: "Research Methods" },
  ];
  const students: Student[] = [];
  for (let i = 0; i < 180; i++) {
    const subs = subjects
      .map((s) => s.code)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3 + Math.floor(Math.random() * 2));
    students.push({ id: `S${1000 + i}`, name: `Student ${i + 1}`, subjects: subs });
  }
  return { rooms, subjects, students };
}
