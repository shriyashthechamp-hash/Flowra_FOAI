import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Papa from "papaparse";
import { useNavigate } from "react-router-dom";
import { BrutalNav } from "@/components/BrutalNav";
import { useFlowra, getDateRange } from "@/store/flowra";
import { generateSchedule, demoData, type Room, type Student, type Subject } from "@/lib/scheduler";
import { toast } from "sonner";

type Drop = { name: string; rows: number } | null;

const DropZone = ({
  label,
  icon,
  status,
  onFile,
  template,
}: {
  label: string;
  icon: string;
  status: Drop;
  onFile: (file: File) => void;
  template: string;
}) => {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="bg-background brutal-border-thick brutal-shadow p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="font-display font-black text-xl">{label}</div>
        <div className="w-10 h-10 bg-primary brutal-border flex items-center justify-center font-display font-black">
          {icon}
        </div>
      </div>
      <motion.div
        animate={{
          backgroundColor: over ? "hsl(var(--primary))" : "hsl(var(--background))",
          scale: over ? 1.02 : 1,
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files[0];
          if (f) onFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer border-[3px] border-dashed border-foreground p-8 text-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        <AnimatePresence mode="wait">
          {status ? (
            <motion.div
              key="ok"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2"
            >
              <div className="font-display font-black text-2xl">✓ LOADED</div>
              <div className="font-mono-bold text-sm">{status.name}</div>
              <div className="font-mono-bold text-xs bg-foreground text-background inline-block px-2 py-1">
                {status.rows} ROWS
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="font-display font-black text-2xl">DROP CSV</div>
              <div className="font-mono-bold text-xs text-muted-foreground mt-2">{template}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <div className="mt-3 flex items-center justify-between font-mono-bold text-xs">
        <span className={status ? "text-primary" : "text-muted-foreground"}>
          STATUS: {status ? "READY" : "AWAITING_INPUT"}
        </span>
      </div>
    </motion.div>
  );
};

const Setup = () => {
  const nav = useNavigate();
  const store = useFlowra();
  const [roomsDrop, setRoomsDrop] = useState<Drop>(null);
  const [studentsDrop, setStudentsDrop] = useState<Drop>(null);
  const [subjectsDrop, setSubjectsDrop] = useState<Drop>(null);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const parseCsv = (file: File, kind: "rooms" | "students" | "subjects") => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const data = res.data as any[];
        if (kind === "rooms") {
          const rooms: Room[] = data.map((r, i) => ({
            id: `r${i}`,
            name: r.name || r.room || `ROOM_${i}`,
            capacity: parseInt(r.capacity) || 30,
          }));
          store.setRooms(rooms);
          setRoomsDrop({ name: file.name, rows: rooms.length });
        } else if (kind === "students") {
          const students: Student[] = data.map((r, i) => ({
            id: r.id || `S${i}`,
            name: r.name || `Student ${i}`,
            subjects: (r.subjects || "").split(/[;|,]/).map((s: string) => s.trim()).filter(Boolean),
          }));
          store.setStudents(students);
          setStudentsDrop({ name: file.name, rows: students.length });
        } else {
          const subjects: Subject[] = data.map((r, i) => ({
            code: r.code || `SUB_${i}`,
            name: r.name || r.code || `Subject ${i}`,
          }));
          store.setSubjects(subjects);
          setSubjectsDrop({ name: file.name, rows: subjects.length });
        }
        toast.success(`${kind.toUpperCase()} loaded`);
      },
    });
  };

  const loadDemo = () => {
    const d = demoData();
    store.setRooms(d.rooms);
    store.setStudents(d.students);
    store.setSubjects(d.subjects);
    setRoomsDrop({ name: "demo_rooms.csv", rows: d.rooms.length });
    setStudentsDrop({ name: "demo_students.csv", rows: d.students.length });
    setSubjectsDrop({ name: "demo_subjects.csv", rows: d.subjects.length });
    toast.success("Demo dataset loaded");
  };

  const addSlot = () => store.setSlots([...store.slots, "16:00 - 17:30"]);
  const removeSlot = (i: number) => store.setSlots(store.slots.filter((_, idx) => idx !== i));
  const updateSlot = (i: number, v: string) =>
    store.setSlots(store.slots.map((s, idx) => (idx === i ? v : s)));

  const run = async () => {
    if (!store.rooms.length || !store.students.length || !store.subjects.length) {
      toast.error("Upload all 3 CSVs or load demo");
      return;
    }
    setRunning(true);
    setProgress(0);
    const interval = setInterval(() => setProgress((p) => Math.min(p + 7, 95)), 80);
    await new Promise((r) => setTimeout(r, 1200));
    const dates = getDateRange(store.startDate, store.endDate);
    const result = generateSchedule(store.rooms, store.students, store.subjects, dates, store.slots);
    clearInterval(interval);
    setProgress(100);
    store.setResult(result);
    setTimeout(() => {
      setRunning(false);
      nav("/schedule");
    }, 400);
  };

  return (
    <div className="min-h-screen bg-background">
      <BrutalNav />
      <div className="px-6 md:px-12 py-10 max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-10">
          <div>
            <div className="font-mono-bold text-xs text-muted-foreground mb-2">// INPUT_DASHBOARD</div>
            <h1 className="font-display font-black text-5xl md:text-7xl tracking-tight">CONFIGURE.</h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Upload your data clusters or load the demo set to initialize the engine.
            </p>
          </div>
          <motion.button
            whileHover={{ x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
            whileTap={{ x: 0, y: 0, boxShadow: "0px 0px 0 0 hsl(var(--foreground))" }}
            onClick={loadDemo}
            className="bg-foreground text-background brutal-border px-5 py-3 font-mono-bold text-sm brutal-shadow-sm"
          >
            ⚡ LOAD_DEMO_DATA
          </motion.button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <DropZone
            label="ROOMS"
            icon="R"
            status={roomsDrop}
            template="cols: name, capacity"
            onFile={(f) => parseCsv(f, "rooms")}
          />
          <DropZone
            label="STUDENTS"
            icon="S"
            status={studentsDrop}
            template="cols: id, name, subjects"
            onFile={(f) => parseCsv(f, "students")}
          />
          <DropZone
            label="SUBJECTS"
            icon="X"
            status={subjectsDrop}
            template="cols: code, name"
            onFile={(f) => parseCsv(f, "subjects")}
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <motion.div whileHover={{ y: -2 }} className="brutal-border-thick brutal-shadow p-6 bg-background">
            <div className="font-display font-black text-xl mb-4">DATE RANGE</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-mono-bold text-xs">START</label>
                <input
                  type="date"
                  value={store.startDate}
                  onChange={(e) => store.setDates(e.target.value, store.endDate)}
                  className="w-full mt-1 brutal-border px-3 py-2 bg-background font-mono-bold"
                />
              </div>
              <div>
                <label className="font-mono-bold text-xs">END</label>
                <input
                  type="date"
                  value={store.endDate}
                  onChange={(e) => store.setDates(store.startDate, e.target.value)}
                  className="w-full mt-1 brutal-border px-3 py-2 bg-background font-mono-bold"
                />
              </div>
            </div>
            <div className="mt-3 font-mono-bold text-xs text-muted-foreground">
              {getDateRange(store.startDate, store.endDate).length} DAYS
            </div>
          </motion.div>

          <motion.div whileHover={{ y: -2 }} className="brutal-border-thick brutal-shadow p-6 bg-background">
            <div className="flex justify-between items-center mb-4">
              <div className="font-display font-black text-xl">TIME SLOTS</div>
              <button
                onClick={addSlot}
                className="bg-primary text-primary-foreground brutal-border px-3 py-1 font-mono-bold text-xs"
              >
                + ADD
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-auto pr-1">
              <AnimatePresence>
                {store.slots.map((s, i) => (
                  <motion.div
                    key={i}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex gap-2"
                  >
                    <input
                      value={s}
                      onChange={(e) => updateSlot(i, e.target.value)}
                      className="flex-1 brutal-border px-3 py-2 bg-background font-mono-bold text-sm"
                    />
                    <button
                      onClick={() => removeSlot(i)}
                      className="brutal-border px-3 bg-destructive text-destructive-foreground font-mono-bold"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-0 brutal-border-thick mb-8">
          {[
            { k: "ROOMS", v: store.rooms.length },
            { k: "STUDENTS", v: store.students.length },
            { k: "SUBJECTS", v: store.subjects.length },
          ].map((s, i) => (
            <div
              key={i}
              className={`p-5 ${i === 1 ? "bg-primary text-primary-foreground" : "bg-background"} ${
                i < 2 ? "border-r-[3px] border-foreground" : ""
              }`}
            >
              <div className="font-mono-bold text-xs">{s.k}</div>
              <div className="font-display font-black text-4xl mt-1">{String(s.v).padStart(2, "0")}</div>
            </div>
          ))}
        </div>

        <motion.button
          whileHover={!running ? { x: -4, y: -4, boxShadow: "12px 12px 0 0 hsl(var(--foreground))" } : {}}
          whileTap={!running ? { x: 0, y: 0, boxShadow: "0px 0px 0 0 hsl(var(--foreground))" } : {}}
          onClick={run}
          disabled={running}
          className="w-full bg-primary text-primary-foreground brutal-border-thick brutal-shadow py-6 font-display font-black text-2xl md:text-3xl relative overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {running ? (
              <motion.div key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="relative z-10">⚡ COMPUTING... {progress}%</div>
                <motion.div
                  className="absolute inset-0 bg-foreground/10"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </motion.div>
            ) : (
              <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                ▶ RUN_GENERATOR
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
};

export default Setup;
