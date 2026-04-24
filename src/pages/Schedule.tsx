import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { BrutalNav } from "@/components/BrutalNav";
import { useFlowra, getDateRange } from "@/store/flowra";
import { generateSchedule, demoData, type ScheduledExam } from "@/lib/scheduler";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";

const COLORS = ["bg-primary text-primary-foreground", "bg-foreground text-background", "bg-background text-foreground"];

const Schedule = () => {
  const store = useFlowra();
  const [selected, setSelected] = useState<ScheduledExam | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  // Auto-generate with demo if empty
  if (!store.result && store.rooms.length === 0) {
    const d = demoData();
    store.setRooms(d.rooms);
    store.setStudents(d.students);
    store.setSubjects(d.subjects);
    const dates = getDateRange(store.startDate, store.endDate);
    const r = generateSchedule(d.rooms, d.students, d.subjects, dates, store.slots);
    store.setResult(r);
  } else if (!store.result) {
    const dates = getDateRange(store.startDate, store.endDate);
    const r = generateSchedule(store.rooms, store.students, store.subjects, dates, store.slots);
    store.setResult(r);
  }

  const result = store.result!;
  const dates = getDateRange(store.startDate, store.endDate);

  const grid = useMemo(() => {
    const map = new Map<string, ScheduledExam>();
    result.exams.forEach((e) => map.set(`${e.day}-${e.slot}`, e));
    return map;
  }, [result]);

  const reoptimize = async () => {
    setOptimizing(true);
    await new Promise((r) => setTimeout(r, 800));
    // Shuffle subject order for variation
    const shuffled = [...store.subjects].sort(() => Math.random() - 0.5);
    const r = generateSchedule(store.rooms, store.students, shuffled, dates, store.slots);
    store.setResult(r);
    setOptimizing(false);
    toast.success("Re-optimized");
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("FLOWRA · EXAM TIMETABLE", 14, 20);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated · Efficiency: ${result.efficiency}%  ·  Conflicts: ${result.conflicts.length}`, 14, 28);

    const head = [["TIME", ...dates.map((d, i) => `Day ${i + 1} · ${d}`)]];
    const body = store.slots.map((slot) => {
      const row = [slot];
      dates.forEach((_, d) => {
        const e = grid.get(`${d}-${slot}`);
        row.push(e ? `${e.subject}\n${e.rooms.map((r) => r.room).join(", ")}\n${e.totalStudents} students` : "—");
      });
      return row;
    });
    autoTable(doc, {
      head, body, startY: 34,
      styles: { fontSize: 8, cellPadding: 3, lineColor: [13, 13, 13], lineWidth: 0.5 },
      headStyles: { fillColor: [13, 13, 13], textColor: [223, 255, 0], fontStyle: "bold" },
    });
    doc.save("flowra-timetable.pdf");
    toast.success("PDF exported");
  };

  return (
    <div className="min-h-screen bg-background">
      <BrutalNav />
      <div className="px-4 md:px-8 py-8 max-w-[1600px] mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono-bold text-xs text-muted-foreground">// TIMETABLE_VISUALIZER</div>
            <h1 className="font-display font-black text-5xl md:text-6xl tracking-tight">SCHEDULE.</h1>
          </div>
          <div className="flex gap-3 items-stretch">
            <div className="brutal-border px-4 py-2 bg-background">
              <div className="font-mono-bold text-[10px] text-muted-foreground">EFFICIENCY</div>
              <div className="font-display font-black text-2xl">{result.efficiency}%</div>
            </div>
            <div className="brutal-border px-4 py-2 bg-background">
              <div className="font-mono-bold text-[10px] text-muted-foreground">CONFLICTS</div>
              <div className="font-display font-black text-2xl">{String(result.conflicts.length).padStart(2, "0")}</div>
            </div>
            <motion.button
              whileHover={{ x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
              whileTap={{ x: 0, y: 0, boxShadow: "0 0 0 0 hsl(var(--foreground))" }}
              onClick={reoptimize}
              disabled={optimizing}
              className="bg-background brutal-border px-4 py-2 font-mono-bold text-sm brutal-shadow-sm"
            >
              {optimizing ? "⟳ ..." : "↻ OPTIMIZE"}
            </motion.button>
            <motion.button
              whileHover={{ x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
              whileTap={{ x: 0, y: 0, boxShadow: "0 0 0 0 hsl(var(--foreground))" }}
              onClick={exportPDF}
              className="bg-primary text-primary-foreground brutal-border px-4 py-2 font-mono-bold text-sm brutal-shadow-sm"
            >
              ↓ EXPORT_PDF
            </motion.button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* Grid */}
          <div className="brutal-border-thick brutal-shadow bg-background overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header */}
              <div className="grid" style={{ gridTemplateColumns: `120px repeat(${dates.length}, 1fr)` }}>
                <div className="bg-foreground text-background p-3 font-mono-bold text-xs border-b-[3px] border-r-[3px] border-foreground">
                  TIME / DAY
                </div>
                {dates.map((d, i) => (
                  <div
                    key={i}
                    className={`p-3 font-mono-bold text-xs border-b-[3px] border-foreground ${
                      i < dates.length - 1 ? "border-r-[3px]" : ""
                    } bg-foreground text-background`}
                  >
                    DAY_{i + 1}
                    <div className="opacity-60 text-[10px]">{d}</div>
                  </div>
                ))}
              </div>

              {store.slots.map((slot, slotIdx) => (
                <div
                  key={slot}
                  className="grid"
                  style={{ gridTemplateColumns: `120px repeat(${dates.length}, 1fr)` }}
                >
                  <div
                    className={`p-3 font-mono-bold text-xs bg-muted border-r-[3px] border-foreground ${
                      slotIdx < store.slots.length - 1 ? "border-b-[3px]" : ""
                    }`}
                  >
                    {slot}
                  </div>
                  {dates.map((_, d) => {
                    const exam = grid.get(`${d}-${slot}`);
                    return (
                      <div
                        key={d}
                        className={`p-2 min-h-[100px] ${d < dates.length - 1 ? "border-r-[3px]" : ""} ${
                          slotIdx < store.slots.length - 1 ? "border-b-[3px]" : ""
                        } border-foreground`}
                      >
                        <AnimatePresence>
                          {exam && (
                            <motion.button
                              layoutId={`exam-${exam.subject}-${exam.day}-${exam.slot}`}
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              whileHover={{ scale: 1.04, rotate: -1 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setSelected(exam)}
                              className={`w-full h-full text-left p-3 brutal-border ${COLORS[(slotIdx + d) % COLORS.length]} brutal-shadow-sm`}
                            >
                              <div className="font-display font-black text-sm leading-tight">{exam.subject}</div>
                              <div className="font-mono-bold text-[10px] mt-1 opacity-80">
                                {exam.rooms.map((r) => r.room).join(" + ")}
                              </div>
                              <div className="font-mono-bold text-[10px] mt-2">
                                👥 {exam.totalStudents}
                              </div>
                            </motion.button>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar conflicts */}
          <div className="space-y-4">
            <Link to="/conflicts">
              <motion.div
                whileHover={{ x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
                className="brutal-border-thick brutal-shadow p-4 bg-background cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-mono-bold text-[10px] text-muted-foreground">CONFLICTS_PANEL</div>
                    <div className="font-display font-black text-3xl">{result.conflicts.length}</div>
                  </div>
                  <div className="text-2xl">→</div>
                </div>
              </motion.div>
            </Link>
            <div className="brutal-border-thick p-4 bg-background space-y-3 max-h-[600px] overflow-auto">
              <div className="font-mono-bold text-xs">LIVE_FEED</div>
              {result.conflicts.slice(0, 8).map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`brutal-border p-3 ${
                    c.severity === "critical" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"
                  }`}
                >
                  <div className="flex justify-between font-mono-bold text-[10px] mb-1">
                    <span>{c.type.toUpperCase()}</span>
                    <span className={c.severity === "critical" ? "animate-blink" : ""}>●</span>
                  </div>
                  <div className="font-display font-bold text-sm">{c.message}</div>
                  {c.details && <div className="font-mono-bold text-[10px] opacity-80 mt-1">{c.details}</div>}
                </motion.div>
              ))}
              {result.conflicts.length === 0 && (
                <div className="font-display font-black text-lg text-center py-8">✓ ALL CLEAR</div>
              )}
            </div>
          </div>
        </div>

        {/* Detail modal */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-foreground/60 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                layoutId={`exam-${selected.subject}-${selected.day}-${selected.slot}`}
                onClick={(e) => e.stopPropagation()}
                className="bg-background brutal-border-thick brutal-shadow-lg max-w-2xl w-full max-h-[80vh] overflow-auto"
              >
                <div className="bg-primary text-primary-foreground p-6 border-b-[3px] border-foreground">
                  <div className="font-mono-bold text-xs">EXAM_DETAIL</div>
                  <div className="font-display font-black text-4xl mt-1">{selected.subject}</div>
                  <div className="font-mono-bold text-sm mt-1">{selected.subjectName}</div>
                </div>
                <div className="p-6 grid grid-cols-3 gap-3 border-b-[3px] border-foreground">
                  <div>
                    <div className="font-mono-bold text-[10px] text-muted-foreground">DAY</div>
                    <div className="font-display font-black text-xl">{selected.day + 1}</div>
                  </div>
                  <div>
                    <div className="font-mono-bold text-[10px] text-muted-foreground">SLOT</div>
                    <div className="font-display font-black text-xl">{selected.slot}</div>
                  </div>
                  <div>
                    <div className="font-mono-bold text-[10px] text-muted-foreground">STUDENTS</div>
                    <div className="font-display font-black text-xl">{selected.totalStudents}</div>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {selected.rooms.map((r, i) => (
                    <div key={i} className="brutal-border p-3">
                      <div className="flex justify-between mb-2">
                        <div className="font-display font-black">{r.room}</div>
                        <div className="font-mono-bold text-xs">{r.students.length} STUDENTS</div>
                      </div>
                      <div className="font-mono-bold text-[10px] text-muted-foreground break-words">
                        {r.students.slice(0, 30).join(" · ")}
                        {r.students.length > 30 && ` +${r.students.length - 30} more`}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="w-full bg-foreground text-background py-3 font-mono-bold"
                >
                  CLOSE
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Schedule;
