"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { supabaseClient } from "@/lib/supabase";
import {
  TrendingUp,
  ArrowRight,
  PlayCircle,
  FileText,
  Calendar,
  GripVertical,
  Plus,
  X,
  Loader2,
  Zap,
  Database,
} from "lucide-react";

// ── Types ──
interface LiveTheme {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  demand_score: number | null;
  created_at: string;
  source_id?: string | null;
}

interface CalendarEvent {
  id: string;
  theme_id: string;
  title: string;
  description: string;
  scheduled_date: string;
  status: string;
}

// ── Edit Post Drawer ──
function EditPostDrawer({ 
  post, 
  themes,
  onClose,
  onSave
}: { 
  post: CalendarEvent | Partial<CalendarEvent> | null; 
  themes: LiveTheme[];
  onClose: () => void;
  onSave: (data: Partial<CalendarEvent>) => Promise<void>;
}) {
  const [title, setTitle] = useState(post?.title || "");
  const [description, setDescription] = useState(post?.description || "");
  const [status, setStatus] = useState(post?.status || "Draft");
  const [themeId, setThemeId] = useState(post?.theme_id || themes[0]?.id || "");
  const [loading, setLoading] = useState(false);

  if (!post) return null;
  
  const handleSave = async () => {
    setLoading(true);
    await onSave({
      id: post.id,
      title,
      description,
      status,
      theme_id: themeId,
      scheduled_date: post.scheduled_date || new Date().toISOString(),
    });
    setLoading(false);
  };

  return (
    <div className={cn("fixed inset-0 z-[100] flex justify-end")} onClick={onClose}>
      <div className={cn("absolute inset-0 bg-black/50 backdrop-blur-sm modal-overlay")} />
      <div
        className={cn("relative w-full max-w-md h-full bg-surface-container-low border-l border-outline-variant/10 p-8 flex flex-col drawer-enter")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={cn("flex items-center justify-between mb-8")}>
          <h3 className={cn("text-lg font-bold text-neutral-100 font-display")}>{post.id ? "Edit Post" : "Schedule Post"}</h3>
          <button onClick={onClose} className={cn("w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-800 transition-colors text-neutral-400 hover:text-white active:scale-95")}>
            <X className={cn("w-5 h-5")} />
          </button>
        </div>
        <div className={cn("space-y-6 flex-1 overflow-y-auto pr-2")}>
          <div>
            <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-2 font-body")}>Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={cn("w-full bg-surface-container-lowest border border-outline-variant/10 rounded-xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/40 transition-all font-body")} />
          </div>
          <div>
            <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-2 font-body")}>Associated Theme</label>
            <select value={themeId} onChange={(e) => setThemeId(e.target.value)} className={cn("w-full bg-surface-container-lowest border border-outline-variant/10 rounded-xl px-4 py-3 text-sm text-neutral-300 focus:ring-1 focus:ring-primary/40 transition-all font-body appearance-none")}>
              {themes.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </div>
          <div>
            <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-2 font-body")}>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={cn("w-full bg-surface-container-lowest border border-outline-variant/10 rounded-xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/40 transition-all font-body resize-none")} />
          </div>
          <div>
            <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-2 font-body")}>Status</label>
            <div className={cn("flex gap-2")}>
              {["Draft", "Scheduled", "Published"].map(s => (
                <button 
                  key={s}
                  onClick={() => setStatus(s)}
                  className={cn(
                    "px-4 py-2 text-xs font-bold rounded-lg transition-all active:scale-95 border",
                    status === s 
                      ? s === "Published" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                        : s === "Scheduled" ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        : "bg-neutral-700 text-neutral-200 border-neutral-600"
                      : "bg-surface-container text-neutral-500 border-transparent hover:bg-surface-container-high"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading || !title || !themeId}
          className={cn("w-full py-3 bg-gradient-to-r from-primary to-primary-container text-on-primary-container text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_-5px_rgba(208,188,255,0.4)] transition-all active:scale-95 mt-6 disabled:opacity-50")}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

// ── Demand score to numeric ──
function demandToNumber(score: string | number | null): number {
  if (score === null || score === undefined) return 0;
  if (typeof score === "number") return score;
  
  const s = String(score).toLowerCase();
  if (s === "high") return 92;
  if (s === "medium") return 68;
  if (s === "low") return 35;
  const parsed = parseInt(s, 10);
  return isNaN(parsed) ? 50 : parsed;
}

// ── Color by theme title hash ──
const TAG_COLORS = [
  { bg: "bg-violet-500/10", text: "text-violet-400", score: "text-violet-400" },
  { bg: "bg-blue-500/10", text: "text-blue-400", score: "text-blue-400" },
  { bg: "bg-emerald-500/10", text: "text-emerald-400", score: "text-emerald-400" },
  { bg: "bg-amber-500/10", text: "text-amber-400", score: "text-amber-400" },
  { bg: "bg-rose-500/10", text: "text-rose-400", score: "text-rose-400" },
  { bg: "bg-brand/10", text: "text-brand", score: "text-brand" },
];

function getColorSet(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = title.charCodeAt(i) + ((hash << 5) - hash);
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { upsertCalendarEvent } from "@/app/actions";

export default function DashboardPage() {
  const router = useRouter();
  const [editPost, setEditPost] = useState<CalendarEvent | Partial<CalendarEvent> | null>(null);
  const [themes, setThemes] = useState<LiveTheme[]>([]);
  const [scheduleItems, setScheduleItems] = useState<CalendarEvent[]>([]);
  const [audienceCount, setAudienceCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Filters & State
  const searchParams = useSearchParams();
  const rawSourceId = searchParams.get("sourceId");
  const [activeSourceId, setActiveSourceId] = useState<string | null>(rawSourceId);
  const query = searchParams.get("q")?.toLowerCase() || "";
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"latest" | "demand-desc" | "demand-asc">("demand-desc");

  useEffect(() => {
    let currentSourceId = activeSourceId || rawSourceId;

    const fetchData = async () => {
      setLoading(true);

      // ── Step 1: If no source ID, try sessionStorage, then DB ──
      if (!currentSourceId) {
        const stored = typeof window !== "undefined" ? sessionStorage.getItem("last_viewed_source") : null;
        if (stored) {
          currentSourceId = stored;
        } else {
          // Auto-fetch latest source from DB
          const { data: latestSource } = await supabaseClient
            .from("sources")
            .select("id")
            .order("created_at", { ascending: false })
            .limit(1)
            .single();
          if (latestSource) {
            currentSourceId = latestSource.id;
          }
        }
      }

      if (!currentSourceId) {
        // Genuinely no data — show empty/onboarding state
        setLoading(false);
        return;
      }

      setActiveSourceId(currentSourceId);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("last_viewed_source", currentSourceId);
      }

      // ── Step 2: Fetch segmented data ──
      const [themesRes, inputsRes, scheduleRes] = await Promise.all([
        supabaseClient.from("content_themes").select("*").eq("source_id", currentSourceId),
        supabaseClient.from("audience_inputs").select("id", { count: "exact", head: true }).eq("source_id", currentSourceId),
        supabaseClient.from("content_schedule").select("*").eq("source_id", currentSourceId).order("scheduled_date", { ascending: true })
      ]);

      if (themesRes.data) setThemes(themesRes.data as LiveTheme[]);
      if (inputsRes.count !== null) setAudienceCount(inputsRes.count);
      if (scheduleRes.data) setScheduleItems(scheduleRes.data as CalendarEvent[]);
      
      setLoading(false);
    };

    fetchData();

    if (!currentSourceId) return;

    // ── Real-time: new themes ──
    const themeChannel = supabaseClient
      .channel("themes_live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "content_themes", filter: `source_id=eq.${currentSourceId}` },
        (payload) => {
          setThemes((prev) => [payload.new as LiveTheme, ...prev]);
        }
      )
      .subscribe();

    // ── Real-time: new audience inputs ──
    const inputChannel = supabaseClient
      .channel("inputs_live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "audience_inputs", filter: `source_id=eq.${currentSourceId}` },
        () => {
          setAudienceCount((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(themeChannel);
      supabaseClient.removeChannel(inputChannel);
    };
  }, [activeSourceId, rawSourceId]); // Redo fetch when source changes

  // Derived filtered data
  const filteredThemes = themes
    .filter(t => {
      const matchQuery = t.title.toLowerCase().includes(query) || (t.description?.toLowerCase().includes(query) ?? false);
      const matchCat = activeCategory === "All" || t.category === activeCategory;
      return matchQuery && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === "demand-desc") return (b.demand_score ?? 0) - (a.demand_score ?? 0);
      if (sortBy === "demand-asc") return (a.demand_score ?? 0) - (b.demand_score ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const categories = ["All", ...Array.from(new Set(themes.map(t => t.category).filter(Boolean) as string[]))];
  const topTheme = filteredThemes[0] || themes[0] || null;
  const hasData = themes.length > 0 || audienceCount > 0;

  return (
    <div key={activeSourceId || "loading"}>
      <main className={cn("p-8 pt-10 flex-1 grid grid-cols-12 gap-8")}>
        {/* Left Side (8 columns) */}
        <div className={cn("col-span-12 lg:col-span-8 space-y-10")}>

          {/* Page Title */}
          <section>
            <h2 className={cn("text-3xl font-extrabold tracking-tighter text-on-surface mb-1 font-display")}>Intelligence Pulse</h2>
            <p className={cn("text-sm text-neutral-500 font-medium font-body")}>Real-time audience sentiment and trend tracking.</p>
          </section>

          {/* ── Loading State / Skeletons ── */}
          {loading ? (
            <div className={cn("space-y-8 animate-pulse")}>
              <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-6")}>
                <div className={cn("h-32 bg-surface-container-low rounded-2xl")} />
                <div className={cn("h-32 bg-surface-container-low rounded-2xl")} />
                <div className={cn("h-32 bg-surface-container-low rounded-2xl")} />
              </div>
              <div className={cn("space-y-4")}>
                <div className={cn("h-40 bg-surface-container-low rounded-2xl")} />
                <div className={cn("h-40 bg-surface-container-low rounded-2xl")} />
              </div>
            </div>
          ) : !hasData ? (
            <section className={cn("bg-surface-container-low rounded-2xl border border-outline-variant/10 p-12 flex flex-col items-center text-center")}>
              <div className={cn("w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-violet-600/10 flex items-center justify-center mb-6 relative")}>
                <Zap className={cn("w-10 h-10 text-primary")} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-neutral-900 animate-pulse" />
              </div>
              <h3 className={cn("text-2xl font-extrabold text-neutral-100 font-display mb-3")}>Welcome to Studio Intelligence</h3>
              <p className={cn("text-sm text-neutral-400 font-body max-w-lg mb-8 leading-relaxed")}>
                Your audience intelligence engine is ready. Inject a YouTube video to unlock AI-powered theme clustering, demand scoring, and content scheduling.
              </p>
              <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-xl mb-8")}>
                {[
                  { step: "1", title: "Inject Source", desc: "Paste a YouTube URL" },
                  { step: "2", title: "AI Analysis", desc: "50 signals vectorized" },
                  { step: "3", title: "Get Insights", desc: "Themes & demand scores" },
                ].map((s) => (
                  <div key={s.step} className={cn("bg-neutral-800/40 rounded-xl p-4 text-left border border-neutral-800/60")}>
                    <span className={cn("text-[10px] font-bold text-primary uppercase tracking-widest")}>Step {s.step}</span>
                    <p className={cn("text-sm font-bold text-neutral-200 mt-1 font-display")}>{s.title}</p>
                    <p className={cn("text-xs text-neutral-500 font-body mt-0.5")}>{s.desc}</p>
                  </div>
                ))}
              </div>
              <button
                id="empty-state-inject-btn"
                className={cn(
                  "py-3 px-8 bg-gradient-to-r from-primary to-violet-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.5)] transition-all active:scale-95"
                )}
                onClick={() => document.getElementById('sidebar-inject-btn')?.click()}
              >
                Inject Your First Source
              </button>
            </section>
          ) : (
            <>
              <section className={cn("grid grid-cols-1 md:grid-cols-3 gap-6")}>

                {/* Demand Pulse — live count */}
                <div className={cn("md:col-span-2 bg-surface-container-high rounded-2xl p-6 border-2 border-transparent shadow-none hover:border-brand/50 hover:shadow-[0_0_20px_rgba(89,37,220,0.3)] transition-all duration-300 relative overflow-hidden group card-hover cursor-pointer")}>
                  <div className={cn("flex justify-between items-start mb-6")}>
                    <div>
                      <p className={cn("text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1 font-body")}>Audience Signals</p>
                      <h3 className={cn("text-2xl font-bold text-neutral-100 font-display")}>
                        {audienceCount.toLocaleString()}
                        <span className={cn("text-sm font-normal text-primary ml-2")}>Audience Signals Analyzed</span>
                      </h3>
                    </div>
                    <TrendingUp className={cn("w-5 h-5 text-brand")} />
                  </div>

                  {/* Semantic Intersection Points — Horizontal Bars */}
                  <div className={cn("space-y-3 mt-2 mb-4")}>
                    <p className={cn("text-[10px] text-neutral-600 font-bold uppercase tracking-widest mb-4")}>Semantic Intersection Points</p>
                    {[...themes].sort((a,b) => (b.demand_score ?? 0) - (a.demand_score ?? 0)).slice(0, 4).map((t, i) => {
                      const score = (t.demand_score ?? 0);
                      return (
                        <div key={t.id} className={cn("space-y-1 group/row")}>
                          <div className={cn("flex justify-between text-[10px] text-neutral-400 group-hover/row:text-neutral-100 transition-colors")}>
                            <span>{t.title}</span>
                            <span>{score}% Match</span>
                          </div>
                          <div className={cn("h-1.5 w-full bg-surface-container rounded-full overflow-hidden")}>
                            <div className={cn("h-full rounded-full transition-all duration-1000", score > 80 ? "bg-primary" : "bg-neutral-600")} style={{ width: `${score}%` }} />
                          </div>
                        </div>
                      );
                    })}
                    {themes.length === 0 && Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className={cn("h-1 w-full bg-neutral-800 rounded-full")} />
                    ))}
                  </div>
                </div>

                {/* Top Theme — Viral Potential */}
                <div className={cn("bg-surface-container-high rounded-2xl p-6 border-2 border-transparent shadow-none hover:border-brand/50 hover:shadow-[0_0_20px_rgba(89,37,220,0.3)] transition-all duration-300 flex flex-col justify-between card-hover cursor-pointer")}>
                  {topTheme ? (
                    <>
                      <div>
                        <p className={cn("text-[10px] uppercase tracking-widest text-primary font-bold mb-1 font-body")}>Top Priority</p>
                        <h3 className={cn("text-xl font-bold text-neutral-100 leading-tight font-display")}>{topTheme.title}</h3>
                      </div>
                      <div className={cn("mt-4")}>
                        <p className={cn("text-xs text-neutral-400 line-clamp-2 font-body mb-4")}>{topTheme.description}</p>
                        <button 
                          onClick={() => router.push(`/dashboard/insight/${topTheme.id}?sourceId=${topTheme.source_id || activeSourceId}`)}
                          className={cn("text-xs font-bold text-primary group flex items-center font-body transition-all active:scale-95")}
                        >
                          View Clusters <ArrowRight className={cn("w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform")} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className={cn("flex items-center justify-center h-full")}>
                      <p className={cn("text-sm text-neutral-500 font-body")}>Awaiting analysis...</p>
                    </div>
                  )}
                </div>

                {/* Engine Vitality */}
                <div className={cn("md:col-span-1 bg-surface-container-low rounded-2xl p-6 border-2 border-transparent shadow-none hover:border-brand/50 hover:shadow-[0_0_20px_rgba(89,37,220,0.3)] transition-all duration-300 flex flex-col gap-4 card-hover")}>
                  <div className={cn("flex items-center justify-between")}>
                    <span className={cn("text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-body")}>Engine Vitality</span>
                    <span className={cn("w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse")} />
                  </div>
                  <div className={cn("flex flex-col gap-3 mt-2")}>
                    <div className={cn("flex items-center gap-3")}>
                      <div className={cn("w-10 h-10 rounded-xl bg-[#2A1E1E] flex items-center justify-center")}>
                        <PlayCircle className={cn("w-5 h-5 text-red-400")} />
                      </div>
                      <div className={cn("flex-1")}>
                        <p className={cn("text-sm font-semibold text-neutral-200 font-body leading-tight")}>YouTube<br/>Primary</p>
                        <p className={cn("text-[10px] text-neutral-500 font-body")}>Live • {audienceCount > 0 ? `${audienceCount} signals` : "Idle"}</p>
                      </div>
                    </div>
                    <div className={cn("flex items-center gap-3 mt-1")}>
                      <div className={cn("w-10 h-10 rounded-xl bg-[#1E252A] flex items-center justify-center")}>
                        <FileText className={cn("w-5 h-5 text-brand")} />
                      </div>
                      <div className={cn("flex-1")}>
                        <p className={cn("text-sm font-semibold text-neutral-200 font-body leading-tight")}>Learned<br/>Audience Patterns</p>
                        <p className={cn("text-[10px] text-neutral-500 font-body")}>{themes.length > 0 ? `${themes.length} patterns` : "Empty"}</p>
                      </div>
                    </div>
                  </div>
                </div>

              </section>

              {/* ── Clustered Insights Feed — 100% from Supabase ── */}
              <section className={cn("space-y-6")}>
                <div className={cn("flex flex-col md:flex-row items-start md:items-center justify-between gap-4")}>
                  <h3 className={cn("text-lg font-bold text-neutral-100 font-display")}>Clustered Insights</h3>
                  <div className={cn("flex flex-wrap gap-2 font-body items-center")}>
                    {/* Sort Cycle: Demand (High-Low) -> Demand (Low-High) -> Latest */}
                    <button
                      onClick={() => {
                        if (sortBy === "demand-desc") setSortBy("demand-asc");
                        else if (sortBy === "demand-asc") setSortBy("latest");
                        else setSortBy("demand-desc");
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all uppercase tracking-widest flex items-center gap-2",
                        sortBy.startsWith("demand") ? "bg-primary/10 border-primary/20 text-primary" : "bg-surface-container-low border-outline-variant/10 text-neutral-500 hover:text-neutral-300"
                      )}
                    >
                      <TrendingUp className="w-3 h-3" />
                      {sortBy === "demand-desc" ? "Demand (H-L)" : sortBy === "demand-asc" ? "Demand (L-H)" : "Latest"}
                    </button>

                    <div className={cn("relative")}>
                      <select 
                        value={activeCategory}
                        onChange={(e) => setActiveCategory(e.target.value)}
                        className={cn(
                          "appearance-none bg-surface-container-low border border-outline-variant/10 rounded-lg px-3 py-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-widest focus:outline-none hover:border-neutral-700 transition-all pr-8"
                        )}
                      >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-600">
                        <ArrowRight className="w-3 h-3 rotate-90" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className={cn("space-y-4")}>
                  {filteredThemes.length > 0 ? filteredThemes.map((theme) => {
                    const colorSet = getColorSet(theme.title);
                    const score = (theme.demand_score ?? 0);
                    return (
                      <div 
                        key={theme.id} 
                        onClick={() => router.push(`/dashboard/insight/${theme.id}?sourceId=${theme.source_id || activeSourceId}`)}
                        className={cn("group bg-surface-container-low border-2 border-transparent shadow-none hover:border-brand/50 hover:shadow-[0_0_20px_rgba(89,37,220,0.3)] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6 hover:bg-surface-container transition-all duration-300 card-hover cursor-pointer")}
                      >
                        <div className={cn("flex-1 space-y-2")}>
                          <div className={cn("flex items-center gap-2")}>
                            <span className={cn("px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-tighter", colorSet.bg, colorSet.text)}>
                              {theme.category || "General"}
                            </span>
                            <span className={cn("text-[10px] text-neutral-500 font-body")}>
                              • {theme.created_at ? new Date(theme.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Recent"}
                            </span>
                          </div>
                          <h4 className={cn("text-xl font-bold text-neutral-100 font-display")}>{theme.title}</h4>
                          <p className={cn("text-sm text-neutral-500 line-clamp-2 font-body")}>{theme.description}</p>
                        </div>
                        <div className={cn("flex items-center gap-6 md:border-l md:border-neutral-800 md:pl-8 shrink-0")}>
                          <div className={cn("flex items-center gap-4")}>
                            {/* Vertical Signal Bar */}
                            <div className={cn(
                              "w-[2px] h-12 rounded-full",
                              score >= 90 ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" 
                              : score >= 50 ? "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]"
                              : "bg-gray-500"
                            )} />
                            <div className="font-body text-left">
                              <p className={cn("text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-0.5")}>Demand Score</p>
                              <div className="flex items-baseline gap-0.5">
                                <span className={cn(
                                  "text-2xl font-black tracking-tighter",
                                  score >= 90 ? "text-white drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]" 
                                  : score >= 50 ? "text-white drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]"
                                  : "text-neutral-300"
                                )}>{score}</span>
                                <span className="text-sm font-bold text-neutral-600">/100</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className={cn("text-center py-20 bg-surface-container-low rounded-2xl border border-dashed border-neutral-800")}>
                      <p className={cn("text-sm text-neutral-500 font-body")}>No insights found matching your filters.</p>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Right Sidebar (4 columns) */}
        <aside className={cn("hidden lg:col-span-4 lg:flex flex-col gap-6 sticky top-24 self-start max-h-[calc(100vh-8rem)]")}>

          <div className={cn("bg-surface-container-low rounded-2xl border border-outline-variant/10 flex flex-col overflow-hidden")}>
            <div className={cn("p-4 border-b border-neutral-800/50 flex justify-between items-center bg-neutral-900/20")}>
              <h3 className={cn("text-sm font-bold text-neutral-200 font-display")}>Content Schedule</h3>
              <button 
                onClick={() => setViewMode(v => v === "list" ? "calendar" : "list")}
                className="hover:bg-neutral-800 p-1.5 rounded-lg transition-colors text-neutral-500 hover:text-white"
              >
                <Calendar className={cn("w-4 h-4")} />
              </button>
            </div>

            <div className={cn("flex-1 overflow-y-auto p-4")}>
              
              {viewMode === "calendar" ? (
                <div className="flex flex-col items-center justify-center">
                  <CalendarUI
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="rounded-xl border border-outline-variant/10 shadow bg-surface-container-lowest"
                  />
                  <div className="mt-4 w-full">
                     <p className="text-xs text-neutral-500 font-body mb-2 px-2 uppercase tracking-widest font-bold">Scheduled for {selectedDate?.toLocaleDateString()}</p>
                     {scheduleItems.filter(i => new Date(i.scheduled_date).toDateString() === selectedDate?.toDateString()).map(item => (
                       <div key={item.id} className="text-xs text-neutral-300 font-body px-2 py-1.5 border-l-2 border-primary/50 bg-neutral-800/20 mb-1 rounded-r">
                         {item.title}
                       </div>
                     ))}
                  </div>
                </div>
              ) : (
                <div className={cn("relative")}>
                  <div className={cn("absolute left-[7px] top-4 bottom-0 w-[1px] bg-neutral-800")} />
                  <div className={cn("space-y-8")}>
                    {scheduleItems.length === 0 ? (
                      <div className="text-xs text-neutral-500 pl-8 font-body">No posts scheduled.</div>
                    ) : scheduleItems.map((item) => {
                      const isActive = item.status === "Published";
                      return (
                        <div key={item.id} className={cn("relative pl-8")}>
                          <div className={cn(
                            "absolute left-0 top-1.5 w-4 h-4 rounded-full border-4 border-[#1c1b1b] z-10 box-content",
                            item.status === 'Published' ? "bg-emerald-400 ring-1 ring-emerald-500/20" 
                            : item.status === 'Scheduled' ? "bg-blue-400 ring-1 ring-blue-500/20"
                            : "bg-neutral-600"
                          )} />
                          <div>
                            <div className={cn("flex items-center justify-between mb-1")}>
                              <p className={cn(
                                "text-[10px] font-bold uppercase tracking-widest font-body",
                                item.status === 'Published' ? "text-emerald-400" 
                                : item.status === 'Scheduled' ? "text-blue-400"
                                : "text-neutral-500"
                              )}>
                                {new Date(item.scheduled_date).toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' })} • {item.status}
                              </p>
                              <GripVertical className={cn("w-3.5 h-3.5 text-neutral-600 cursor-grab")} />
                            </div>
                            <div
                              onClick={() => setEditPost(item)}
                              className={cn(
                                "p-3 rounded-xl transition-all cursor-pointer active:scale-[0.98]",
                                item.status !== 'Draft'
                                  ? "bg-neutral-800/40 border border-neutral-700 hover:bg-neutral-800/60"
                                  : "bg-neutral-800/20 border border-neutral-800/50 hover:bg-neutral-800/40"
                              )}
                            >
                              <p className={cn(
                                "text-sm font-semibold font-body transition-colors text-neutral-200"
                              )}>{item.title}</p>
                              <p className={cn("text-xs text-neutral-400 mt-1 font-body line-clamp-1")}>{item.description}</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className={cn("p-4 bg-neutral-900/40 border-t border-neutral-800/50")}>
              <button 
                onClick={() => setEditPost({})}
                className={cn("w-full py-2 flex items-center justify-center gap-2 text-xs font-bold text-neutral-400 hover:text-neutral-100 bg-neutral-800/50 rounded-lg transition-all active:scale-95 font-body")}
              >
                <Plus className={cn("w-4 h-4")} />
                Schedule Post
              </button>
            </div>
          </div>
        </aside>
      </main>

      <EditPostDrawer 
        post={editPost} 
        themes={themes}
        onClose={() => setEditPost(null)} 
        onSave={async (data) => {
          await upsertCalendarEvent(data as any);
          const res = await supabaseClient.from("content_schedule").select("*").order("scheduled_date", { ascending: true });
          if(res.data) setScheduleItems(res.data as CalendarEvent[]);
          setEditPost(null);
        }}
      />
    </div>
  );
}
