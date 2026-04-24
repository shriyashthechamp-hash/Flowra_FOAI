import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { BrutalNav } from "@/components/BrutalNav";
import { Marquee } from "@/components/Marquee";

const Landing = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const glowX = useTransform(sx, (v) => `${v}px`);
  const glowY = useTransform(sy, (v) => `${v}px`);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, [mx, my]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BrutalNav />

      {/* Hero */}
      <section className="relative overflow-hidden brutal-grid-bg border-b-[3px] border-foreground">
        {/* Cursor glow */}
        <motion.div
          className="pointer-events-none fixed w-[400px] h-[400px] rounded-full bg-primary/30 blur-3xl z-0"
          style={{ left: glowX, top: glowY, x: "-50%", y: "-50%" }}
        />

        {/* Floating brutal blocks */}
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-32 right-[10%] w-24 h-24 bg-primary brutal-border-thick brutal-shadow hidden md:block"
        />
        <motion.div
          animate={{ y: [0, 20, 0], rotate: [0, -8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute bottom-40 left-[8%] w-16 h-16 bg-foreground hidden md:block"
        />
        <motion.div
          animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-[40%] right-[20%] w-12 h-12 border-[4px] border-foreground bg-background hidden lg:block"
        />

        <div className="relative z-10 px-6 md:px-12 py-20 md:py-32 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 bg-foreground text-background px-3 py-1 font-mono-bold text-xs mb-8"
          >
            <span className="w-2 h-2 bg-primary animate-blink" />
            ENGINE_ONLINE · V2.04_STABLE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-black text-6xl md:text-8xl lg:text-[10rem] leading-[0.85] tracking-tighter"
          >
            SCHEDULING,
            <br />
            <span className="inline-block bg-primary text-primary-foreground px-4 -rotate-1">SOLVED.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 max-w-xl text-lg md:text-xl font-medium text-muted-foreground"
          >
            FLOWRA generates conflict-free exam timetables in seconds. Upload your data, define constraints,
            and let the engine handle the chaos.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-10 flex flex-wrap gap-4 items-center"
          >
            <Link to="/setup">
              <motion.button
                whileHover={{ x: -4, y: -4, boxShadow: "12px 12px 0 0 hsl(var(--foreground))" }}
                whileTap={{ x: 0, y: 0, boxShadow: "0px 0px 0 0 hsl(var(--foreground))" }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-primary text-primary-foreground brutal-border-thick px-8 py-5 font-display font-black text-xl brutal-shadow"
              >
                START SCHEDULING →
              </motion.button>
            </Link>
            <Link to="/schedule">
              <motion.button
                whileHover={{ x: -4, y: -4, boxShadow: "12px 12px 0 0 hsl(var(--foreground))" }}
                whileTap={{ x: 0, y: 0, boxShadow: "0px 0px 0 0 hsl(var(--foreground))" }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-background text-foreground brutal-border-thick px-8 py-5 font-display font-black text-xl brutal-shadow"
              >
                SEE DEMO
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-0 brutal-border-thick"
          >
            {[
              { v: "4.2s", k: "AVG_COMPUTE" },
              { v: "0X", k: "CONFLICTS" },
              { v: "1.8K", k: "NODES_SOLVED" },
              { v: "99.8%", k: "EFFICIENCY" },
            ].map((s, i) => (
              <div
                key={i}
                className={`p-5 ${i % 2 === 0 ? "bg-background" : "bg-foreground text-background"} ${
                  i < 3 ? "border-r-[3px] border-foreground" : ""
                }`}
              >
                <div className="font-display font-black text-3xl md:text-4xl">{s.v}</div>
                <div className="font-mono-bold text-[10px] mt-1 opacity-70">{s.k}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <Marquee items={["CONFLICT-FREE", "GREEDY × HEURISTIC", "NEO-BRUTAL", "ROOM ALLOCATION", "PDF EXPORT", "INSTANT REGEN"]} />

      {/* Features */}
      <section className="px-6 md:px-12 py-20 max-w-7xl mx-auto">
        <h2 className="font-display font-black text-4xl md:text-6xl tracking-tight mb-12">
          BUILT FOR <span className="bg-primary text-primary-foreground px-2">CHAOS.</span>
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { t: "UPLOAD", d: "Drop in CSVs of rooms, students and subjects. Done in seconds.", n: "01" },
            { t: "GENERATE", d: "Greedy + heuristic engine builds a conflict-free timetable instantly.", n: "02" },
            { t: "EXPORT", d: "Download a printable PDF or re-optimize with one click.", n: "03" },
          ].map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6, x: -2 }}
              className="bg-background brutal-border-thick p-8 brutal-shadow"
            >
              <div className="font-mono-bold text-xs text-muted-foreground">STEP_{f.n}</div>
              <div className="font-display font-black text-4xl mt-2">{f.t}</div>
              <div className="mt-4 text-muted-foreground">{f.d}</div>
              <div className="mt-6 w-12 h-12 bg-primary brutal-border" />
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t-[3px] border-foreground px-6 md:px-12 py-8 flex flex-wrap justify-between gap-4">
        <div className="font-mono-bold text-sm">© FLOWRA · ENGINE_V2.04</div>
        <div className="font-mono-bold text-sm text-muted-foreground">SCHEDULING / SOLVED / SHIPPED</div>
      </footer>
    </div>
  );
};

export default Landing;
