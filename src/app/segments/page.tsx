import { cn } from "@/lib/utils";
import { Users } from "lucide-react";

export default function SegmentsPage() {
  return (
    <main className={cn("p-8 flex-1")}>
      <section>
        <h2 className={cn("text-3xl font-extrabold tracking-tighter text-on-surface mb-1 font-display")}>Audience Segments</h2>
        <p className={cn("text-sm text-neutral-500 font-medium font-body mb-10")}>Cluster your audience into actionable cohorts.</p>
      </section>

      <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-6")}>
        {["Power Users", "Casual Viewers", "New Subscribers"].map((segment, i) => (
          <div key={i} className={cn("bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 card-hover cursor-pointer group")}>
            <div className={cn("w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 group-hover:bg-violet-500/20 transition-colors")}>
              <Users className={cn("w-5 h-5 text-violet-400")} />
            </div>
            <h3 className={cn("text-lg font-bold text-neutral-100 font-display mb-1")}>{segment}</h3>
            <p className={cn("text-sm text-neutral-500 font-body")}>
              {i === 0 ? "2,841 members • High engagement" : i === 1 ? "12,307 members • Medium engagement" : "8,664 members • Growing fast"}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
