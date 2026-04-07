import { cn } from "@/lib/utils";

export default function SettingsPage() {
  return (
    <main className={cn("p-8 flex-1")}>
      <section>
        <h2 className={cn("text-3xl font-extrabold tracking-tighter text-on-surface mb-1 font-display")}>Settings</h2>
        <p className={cn("text-sm text-neutral-500 font-medium font-body mb-10")}>Configure your workspace preferences.</p>
      </section>

      <div className={cn("max-w-2xl space-y-6")}>
        {[
          { label: "Workspace Name", value: "Studio Intelligence" },
          { label: "API Key", value: "••••••••••••••••" },
          { label: "Sync Frequency", value: "Every 5 minutes" },
        ].map((setting, i) => (
          <div key={i} className={cn("flex items-center justify-between bg-surface-container-low rounded-xl p-5 border border-outline-variant/10")}>
            <div>
              <p className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 mb-1 font-body")}>{setting.label}</p>
              <p className={cn("text-sm text-neutral-200 font-body")}>{setting.value}</p>
            </div>
            <button className={cn("px-4 py-2 bg-surface-container text-neutral-400 text-xs font-bold rounded-lg hover:bg-surface-container-high hover:text-white transition-all active:scale-95")}>Edit</button>
          </div>
        ))}
      </div>
    </main>
  );
}
