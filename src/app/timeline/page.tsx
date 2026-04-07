import { cn } from "@/lib/utils";
import { CalendarClock } from "lucide-react";

export default function TimelinePage() {
  return (
    <main className={cn("p-8 flex-1")}>
      <section>
        <h2 className={cn("text-3xl font-extrabold tracking-tighter text-on-surface mb-1 font-display")}>Timeline</h2>
        <p className={cn("text-sm text-neutral-500 font-medium font-body mb-10")}>Track audience engagement over time.</p>
      </section>

      <div className={cn("bg-surface-container-low rounded-2xl p-8 border border-outline-variant/10")}>
        <div className={cn("flex items-center gap-3 mb-6")}>
          <CalendarClock className={cn("w-5 h-5 text-primary")} />
          <h3 className={cn("text-lg font-bold text-neutral-100 font-display")}>Activity Feed</h3>
        </div>
        <div className={cn("space-y-4")}>
          {["Engagement spike detected (+340%)", "New theme cluster identified: AI Ethics", "YouTube sync completed — 42 new comments"].map((event, i) => (
            <div key={i} className={cn("flex items-center gap-4 p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/5 card-hover")}>
              <div className={cn("w-2 h-2 rounded-full", i === 0 ? "bg-primary" : i === 1 ? "bg-blue-400" : "bg-emerald-500")} />
              <p className={cn("text-sm text-neutral-300 font-body")}>{event}</p>
              <span className={cn("ml-auto text-[10px] text-neutral-500 font-body")}>{i === 0 ? "2m ago" : i === 1 ? "1h ago" : "3h ago"}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
