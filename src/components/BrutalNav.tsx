import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const links = [
  { to: "/", label: "HOME" },
  { to: "/setup", label: "SETUP" },
  { to: "/schedule", label: "SCHEDULE" },
  { to: "/conflicts", label: "CONFLICTS" },
];

export const BrutalNav = () => {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-50 bg-background border-b-[3px] border-foreground">
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 group">
          <motion.div
            whileHover={{ rotate: 90 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="w-9 h-9 bg-primary brutal-border flex items-center justify-center"
          >
            <span className="font-display font-black text-lg text-primary-foreground">F</span>
          </motion.div>
          <span className="font-display font-black text-2xl tracking-tight">FLOWRA</span>
          <span className="hidden md:inline text-[10px] font-mono-bold bg-foreground text-background px-2 py-0.5">V2.04</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => {
            const active = pathname === l.to;
            return (
              <Link key={l.to} to={l.to}>
                <motion.div
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0 }}
                  className={`px-4 py-2 font-mono-bold text-sm border-[3px] border-foreground ${
                    active ? "bg-primary text-primary-foreground" : "bg-background hover:bg-foreground hover:text-background"
                  } transition-colors`}
                >
                  {l.label}
                </motion.div>
              </Link>
            );
          })}
        </nav>
        <Link to="/setup">
          <motion.button
            whileHover={{ scale: 1.05, x: -2, y: -2, boxShadow: "8px 8px 0 0 hsl(var(--foreground))" }}
            whileTap={{ scale: 0.97, x: 0, y: 0, boxShadow: "0px 0px 0 0 hsl(var(--foreground))" }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="bg-primary text-primary-foreground brutal-border px-4 py-2 font-mono-bold text-sm brutal-shadow-sm"
          >
            START →
          </motion.button>
        </Link>
      </div>
    </header>
  );
};
