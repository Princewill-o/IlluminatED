/** Every study hour of a pathway drawn as a block, week by week, so its size is easy to compare with a 30-minute simulation. */
export function HoursGrid({ hours, label, tone = "accent" }: { hours: number[]; label: string; tone?: "accent" | "light" }) {
  const max = Math.max(...hours);
  return (
    <div role="img" aria-label={label} className="flex items-end gap-1.5 sm:gap-2">
      {hours.map((h, i) => (
        <span key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <span className="hours-bar flex w-full flex-col-reverse gap-1" style={{ minHeight: `${max * 1.3}rem` }}>
            {Array.from({ length: h }, (_, n) => <span key={n} className={`block h-4 w-full sm:h-5 rounded-[4px] ${tone === "light" ? "bg-[#b9b1ff]" : "bg-[var(--site-accent)]"}`} />)}
          </span>
          <span className="text-sm tabular-nums">{i + 1}</span>
        </span>
      ))}
    </div>
  );
}
