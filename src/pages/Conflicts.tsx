import { motion } from "framer-motion";
import { BrutalNav } from "@/components/BrutalNav";
import { useFlowra } from "@/store/flowra";
import { Link } from "react-router-dom";

const Conflicts = () => {
  const { result, rooms } = useFlowra();
  const conflicts = result?.conflicts || [];

  const groups = {
    critical: conflicts.filter((c) => c.severity === "critical"),
    warning: conflicts.filter((c) => c.severity === "warning"),
  };
  const totalCap = rooms.reduce((s, r) => s + r.capacity, 0);

  return (
    <div className="min-h-screen bg-background">
      <BrutalNav />
      <div className="px-6 md:px-12 py-10 max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-end gap-4 mb-10">
          <div>
            <div className="font-mono-bold text-xs text-muted-foreground">// CONFLICT_ENGINE</div>
            <h1 className="font-display font-black text-5xl md:text-7xl tracking-tight">CONFLICTS.</h1>
            <p className="mt-3 text-muted-foreground max-w-xl">
              Real-time validation of overlaps, capacity violations and back-to-back exams.
            </p>
          </div>
          <Link to="/schedule">
            <motion.button
              whileHover={{ x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
              className="bg-primary text-primary-foreground brutal-border px-5 py-3 font-mono-bold text-sm brutal-shadow-sm"
            >
              ← BACK_TO_SCHEDULE
            </motion.button>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 brutal-border-thick mb-10">
          {[
            { k: "CRITICAL", v: groups.critical.length, c: "bg-destructive text-destructive-foreground" },
            { k: "WARNING", v: groups.warning.length, c: "bg-primary text-primary-foreground" },
            { k: "TOTAL_CAP", v: totalCap, c: "bg-background" },
            { k: "EFFICIENCY", v: `${result?.efficiency || 0}%`, c: "bg-foreground text-background" },
          ].map((s, i) => (
            <div key={i} className={`p-5 ${s.c} ${i < 3 ? "border-r-[3px] border-foreground" : ""}`}>
              <div className="font-mono-bold text-[10px]">{s.k}</div>
              <div className="font-display font-black text-3xl md:text-4xl mt-1">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <div className="font-mono-bold text-xs mb-3 flex items-center gap-2">
              <span className="w-3 h-3 bg-destructive animate-pulse-brutal" />
              CRITICAL ({groups.critical.length})
            </div>
            <div className="space-y-3">
              {groups.critical.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ x: 4 }}
                  className="brutal-border-thick brutal-shadow p-4 bg-destructive text-destructive-foreground"
                >
                  <div className="flex justify-between mb-2">
                    <div className="font-mono-bold text-xs">{c.type.toUpperCase()}</div>
                    <div className="font-mono-bold text-xs animate-blink">●●●</div>
                  </div>
                  <div className="font-display font-black text-lg">{c.message}</div>
                  {c.details && <div className="font-mono-bold text-xs mt-1 opacity-90">{c.details}</div>}
                </motion.div>
              ))}
              {groups.critical.length === 0 && (
                <div className="brutal-border p-6 text-center font-display font-black text-xl bg-primary text-primary-foreground">
                  ✓ NO CRITICAL ISSUES
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="font-mono-bold text-xs mb-3 flex items-center gap-2">
              <span className="w-3 h-3 bg-primary" />
              WARNINGS ({groups.warning.length})
            </div>
            <div className="space-y-3 max-h-[600px] overflow-auto pr-1">
              {groups.warning.map((c, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  whileHover={{ x: -4 }}
                  className="brutal-border p-4 bg-background"
                >
                  <div className="flex justify-between mb-1">
                    <div className="font-mono-bold text-xs">{c.type.toUpperCase()}</div>
                    <div className="font-mono-bold text-xs text-muted-foreground">WARN</div>
                  </div>
                  <div className="font-display font-bold">{c.message}</div>
                  {c.details && <div className="font-mono-bold text-xs mt-1 text-muted-foreground">{c.details}</div>}
                </motion.div>
              ))}
              {groups.warning.length === 0 && (
                <div className="brutal-border p-6 text-center font-display font-black text-xl">
                  ✓ NO WARNINGS
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Conflicts;
