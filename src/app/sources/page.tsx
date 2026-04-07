import { cn } from "@/lib/utils";
import { PlayCircle, FileText, MessageSquare, Hash, ChevronRight } from "lucide-react";

const SOURCES = [
  { name: "YouTube Primary", Icon: PlayCircle, status: "Live", color: "text-red-400", bgColor: "bg-[#2A1E1E]" },
  { name: "Knowledge Base", Icon: FileText, status: "8.2GB Connected", color: "text-blue-400", bgColor: "bg-[#1E252A]" },
  { name: "Twitter / X", Icon: MessageSquare, status: "Disconnected", color: "text-neutral-500", bgColor: "bg-neutral-800" },
  { name: "Discord Server", Icon: Hash, status: "Pending", color: "text-amber-400", bgColor: "bg-[#2A271E]" },
];

export default function SourcesPage() {
  return (
    <main className={cn("p-8 flex-1")}>
      <section>
        <h2 className={cn("text-3xl font-extrabold tracking-tighter text-on-surface mb-1 font-display")}>Sources</h2>
        <p className={cn("text-sm text-neutral-500 font-medium font-body mb-10")}>Manage your connected data feeds.</p>
      </section>

      <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-6")}>
        {SOURCES.map((source, i) => (
          <div key={i} className={cn("flex items-center gap-4 bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10 card-hover cursor-pointer group")}>
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", source.bgColor)}>
              <source.Icon className={cn("w-6 h-6", source.color)} />
            </div>
            <div className={cn("flex-1")}>
              <h3 className={cn("text-base font-bold text-neutral-100 font-display")}>{source.name}</h3>
              <p className={cn("text-xs text-neutral-500 font-body")}>{source.status}</p>
            </div>
            <ChevronRight className={cn("w-4 h-4 text-neutral-600 opacity-50 group-hover:text-neutral-300 group-hover:opacity-100 transition-all")} />
          </div>
        ))}
      </div>
    </main>
  );
}
