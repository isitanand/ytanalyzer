"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Search, Bell, LogOut, Settings, Clock } from "lucide-react";
import { supabaseClient } from "@/lib/supabase";
import Sidebar from "./Sidebar";
import SourceManagerModal from "./SourceManagerModal";

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Real-time processing status
  const [recentInputs, setRecentInputs] = useState<any[]>([]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") || "";

  // ── Header Search logic ──
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    // Update URL without full page reload, enabling dynamic filtering on dashboard
    router.replace(`?${params.toString()}`, { scroll: false });
  };

  // ── Notifications Fetch (Processing Status) ──
  useEffect(() => {
    supabaseClient
      .from("audience_inputs")
      .select("id, raw_text, created_at")
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data) setRecentInputs(data);
      });

    const channel = supabaseClient
      .channel("header_inputs")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "audience_inputs" },
        (payload) => {
          setRecentInputs((prev) => [payload.new, ...prev].slice(0, 3));
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, []);

  return (
    <>
      <Sidebar onCreateView={() => setIsSourceOpen(true)} />

      {/* ── Main Wrapper ── */}
      <div className={cn("ml-64 h-screen flex flex-col relative")}>
        <header className={cn("sticky top-0 z-40 bg-neutral-950/80 backdrop-blur-md flex justify-between items-center w-full h-14 pl-6 pr-6 border-b border-outline-variant/10 shadow-sm shrink-0")}>
          <div className={cn("flex items-center flex-1 max-w-xl")}>
            <div className={cn("relative w-full flex items-center group")}>
              <Search className={cn("absolute left-3 w-4 h-4 text-neutral-500 group-focus-within:text-brand transition-colors")} />
              <input
                onChange={handleSearch}
                defaultValue={currentQuery}
                className={cn("w-full bg-neutral-900/50 border-none rounded-lg pl-10 pr-4 py-1.5 text-sm text-on-surface focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-neutral-600 font-body")}
                placeholder="Search Clustered Insights..."
                type="text"
              />
              <div className={cn("absolute right-3 flex items-center gap-1")}>
                <kbd className={cn("px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] text-neutral-400 font-sans")}>⌘</kbd>
                <kbd className={cn("px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] text-neutral-400 font-sans")}>K</kbd>
              </div>
            </div>
          </div>
          <div className={cn("flex items-center gap-4 ml-6 relative")}>
            
            {/* ── Notifications Dropdown ── */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className={cn("w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-800 transition-colors", showNotifications ? "text-neutral-100 bg-neutral-800" : "text-neutral-400")}
              >
                <Bell className={cn("w-[18px] h-[18px]")} />
                {recentInputs.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full animate-pulse" />}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-10 w-72 bg-surface-container-high border border-outline-variant/20 shadow-2xl rounded-xl z-50 overflow-hidden transform origin-top-right transition-all">
                  <div className="px-4 py-3 border-b border-outline-variant/10 bg-surface-container-low">
                    <h4 className="text-xs font-bold text-neutral-200 font-display uppercase tracking-wider">Processing Status</h4>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {recentInputs.length === 0 ? (
                      <div className="p-4 text-center text-xs text-neutral-500 font-body">No activity yet.</div>
                    ) : (
                      recentInputs.map((input, idx) => (
                        <div key={idx} className="px-4 py-3 border-b border-outline-variant/5 last:border-0 hover:bg-neutral-800/40 transition-colors">
                          <p className="text-xs text-neutral-300 font-body line-clamp-1">"{input.raw_text}"</p>
                          <div className="flex items-center gap-1 text-[10px] text-emerald-400 mt-1 uppercase tracking-wider font-bold">
                            <Clock className="w-3 h-3" /> Processed & Vectorized
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className={cn("h-8 w-[1px] bg-neutral-800 mx-1")} />

            {/* ── Profile Dropdown ── */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className={cn("flex items-center gap-3 p-1 pr-2 rounded-full hover:bg-neutral-800 transition-all", showProfileMenu && "bg-neutral-800")}
              >
                <div className={cn("w-7 h-7 rounded-full border border-neutral-700 bg-gradient-to-br from-brand to-[#491bb5] flex items-center justify-center text-xs font-bold text-white shadow-inner")}>
                  AC
                </div>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 top-10 w-48 bg-surface-container-high border border-outline-variant/20 shadow-2xl rounded-xl z-50 overflow-hidden p-1">
                  <div className="px-3 py-2.5 mb-1 border-b border-outline-variant/10">
                    <p className="text-xs font-bold text-neutral-200 font-display">Alex Creator</p>
                    <p className="text-[10px] text-primary uppercase tracking-widest font-body mt-0.5">Free Tier</p>
                  </div>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors font-body text-left">
                    <Settings className="w-3.5 h-3.5 text-neutral-500 relative" /> Account Settings
                  </button>
                  <button className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition-colors font-body text-left mt-0.5">
                    <LogOut className="w-3.5 h-3.5 text-red-500" /> Sign Out
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Scrollable content area */}
        <div className={cn("flex-1 overflow-y-auto overflow-x-hidden scroll-smooth")}>
          {children}
        </div>
      </div>

      {/* Source Manager Modal */}
      <SourceManagerModal open={isSourceOpen} onOpenChange={setIsSourceOpen} />
    </>
  );
}
