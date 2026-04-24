export const Marquee = ({ items }: { items: string[] }) => {
  const all = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden bg-foreground text-background border-y-[3px] border-foreground py-3">
      <div className="flex gap-8 animate-marquee whitespace-nowrap font-mono-bold text-sm">
        {all.map((t, i) => (
          <span key={i} className="flex items-center gap-8">
            <span>{t}</span>
            <span className="text-primary">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
};
