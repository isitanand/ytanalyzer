"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Layers, Link2, UploadCloud, RefreshCw, X, Check, AlertCircle, FileText, PlayCircle } from "lucide-react";
import { ingestYoutubeData, ingestBatchData, type IngestionStage } from "@/app/actions";
import { parseCsvToSegments } from "@/lib/csvParser";

interface SourceManagerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STAGE_LABELS: Record<IngestionStage, string> = {
  idle: "Ready",
  scraping: "Harvesting Top 100 Interactions...",
  vectorizing: "Mapping Audience Signals (Parallel Embeddings)...",
  reasoning: "Clustering Dual-Batch Insights (Llama 8B)...",
  synthesizing: "Synthesizing Core Intelligence Themes...",
  saving: "Syncing to Intelligence Graph...",
  done: "Pipeline complete!",
  error: "Pipeline failed.",
};

export default function SourceManagerModal({ open, onOpenChange }: SourceManagerModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"youtube" | "csv">("youtube");
  const [url, setUrl] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [stage, setStage] = useState<IngestionStage>("idle");
  const [progress, setProgress] = useState(0);
  const [resultMessage, setResultMessage] = useState("");
  const [sourceId, setSourceId] = useState<string | null>(null);

  // Auto-close & Immediate Redirect
  useEffect(() => {
    if (stage === "done") {
      if (sourceId) {
        window.location.href = `/dashboard?sourceId=${sourceId}`;
      } else {
        // Fallback to fetch latest source ID if missing
        import('@/lib/supabase').then(async ({ supabaseClient }) => {
          const { data: latestSource } = await supabaseClient
            .from("sources")
            .select("id")
            .order("created_at", { ascending: false })
            .limit(1)
            .single();
            
          if (latestSource) {
            window.location.href = `/dashboard?sourceId=${latestSource.id}`;
          } else {
            window.location.href = '/dashboard';
          }
        });
      }
    }
  }, [stage, sourceId]);

  if (!open) return null;

  const handleConnect = async () => {
    if (activeTab === "youtube" && !url.trim()) return;
    if (activeTab === "csv" && !csvFile) return;

    setStage("scraping");
    setProgress(0);
    setResultMessage("");
    setSourceId(null);

    // Setup continuous steady progress
    const intv = setInterval(() => {
      setProgress(p => {
        if (p < 90) return p + 0.8;
        if (p >= 90 && p < 99) return p + 0.1;
        return p;
      });
    }, 200);

    // Imitate stage transitions based on empirical timings
    const stageSwitch1 = setTimeout(() => { setStage("vectorizing"); }, 2000);
    const stageSwitch2 = setTimeout(() => { setStage("reasoning"); }, 4500);
    const stageSwitch3 = setTimeout(() => { setStage("synthesizing"); }, 8000);
    const stageSwitch4 = setTimeout(() => { setStage("saving"); }, 9500);

    const cleanup = () => {
      clearInterval(intv);
      clearTimeout(stageSwitch1);
      clearTimeout(stageSwitch2);
      clearTimeout(stageSwitch3);
      clearTimeout(stageSwitch4);
    };

    let ingestionPromise: Promise<any>;
    if (activeTab === "youtube") {
      ingestionPromise = ingestYoutubeData(url.trim());
    } else {
      ingestionPromise = parseCsvToSegments(csvFile!).then(segments => ingestBatchData(segments, csvFile!.name));
    }

    ingestionPromise
      .then(result => {
        if (result?.success) {
          if (result.sourceId) setSourceId(result.sourceId);
          setStage("done");
          setProgress(100);
          setResultMessage(result.message);
        } else {
          setStage("error");
          setProgress(0);
          setResultMessage(result?.message || "Unknown error");
        }
      })
      .catch(err => {
        setStage("error");
        setProgress(0);
        setResultMessage(err instanceof Error ? err.message : "Connection failed");
      })
      .finally(() => {
        cleanup();
      });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleClose = () => {
    setStage("idle");
    setProgress(0);
    setUrl("");
    setCsvFile(null);
    setResultMessage("");
    onOpenChange(false);
  };

  const isRunning = stage !== "idle" && stage !== "done" && stage !== "error";
  const canConnect = (activeTab === "youtube" && url.trim()) || (activeTab === "csv" && csvFile);

  return (
    <div className={cn("fixed inset-0 z-[100] flex items-center justify-center modal-overlay")} onClick={handleClose}>
      <div className={cn("absolute inset-0 bg-black/60 backdrop-blur-sm")} />

      <div
        className={cn(
          "relative w-full max-w-2xl bg-surface-container-low border border-outline-variant/20 rounded-2xl overflow-hidden modal-content flex flex-col max-h-[90vh]",
          "shadow-[0_0_80px_-20px_rgba(208,188,255,0.15)]"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={cn("bg-surface-container-high/80 backdrop-blur-3xl border-b border-outline-variant/10 p-8 shrink-0")}>
          <h2 className={cn("font-display text-2xl font-bold tracking-tight text-white flex items-center")}>
            <Layers className={cn("w-6 h-6 text-primary mr-3")} />
            Source Manager
          </h2>
          <p className={cn("text-neutral-500 font-body text-sm mt-1.5 tracking-wide")}>
            Inject raw audience data into your Intelligence Graph.
          </p>
        </div>

        {/* Body */}
        <div className={cn("p-8 overflow-y-auto flex-1")}>

          {/* Tabs */}
          <div className={cn("flex space-x-1 bg-surface-container-lowest p-1 rounded-xl mb-8")}>
            <button
              onClick={() => setActiveTab("youtube")}
              className={cn(
                "flex-1 flex items-center justify-center py-2.5 text-xs font-bold rounded-lg transition-all font-body",
                activeTab === "youtube" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50"
              )}
            >
              <PlayCircle className="w-4 h-4 mr-2" /> YouTube Video
            </button>
            <button
              onClick={() => setActiveTab("csv")}
              className={cn(
                "flex-1 flex items-center justify-center py-2.5 text-xs font-bold rounded-lg transition-all font-body",
                activeTab === "csv" ? "bg-neutral-800 text-white shadow-sm" : "text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50"
              )}
            >
              <FileText className="w-4 h-4 mr-2" /> File Upload (CSV/JSON)
            </button>
          </div>

          <div className="space-y-8">
            {activeTab === "youtube" && (
              <div>
                <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-3 font-body")}>Video Link</label>
                <div className={cn("relative flex items-center")}>
                  <Link2 className={cn("absolute left-4 w-4 h-4 text-neutral-500")} />
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isRunning}
                    className={cn(
                      "w-full bg-surface-container-lowest border border-outline-variant/10 rounded-xl pl-11 pr-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-neutral-600 font-body",
                      isRunning && "opacity-50 cursor-not-allowed"
                    )}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>
              </div>
            )}

            {activeTab === "csv" && (
              <div>
                <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block mb-3 font-body")}>Batch Drag & Drop</label>
                <div className={cn(
                  "relative group overflow-hidden border border-dashed border-outline-variant/20 bg-surface-container-lowest rounded-xl py-12 px-8 flex flex-col items-center justify-center cursor-pointer",
                  "hover:scale-[1.005] hover:border-primary/50 transition-all duration-300 ease-out"
                )}>
                  <input type="file" accept=".csv,.json" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" disabled={isRunning} />
                  <UploadCloud className={cn("w-12 h-12 text-neutral-600 opacity-30 group-hover:text-primary group-hover:opacity-40 transition-all mb-4", csvFile && "text-primary opacity-100")} />
                  <span className={cn("font-display tracking-tight font-medium text-lg text-white mb-1")}>
                    {csvFile ? csvFile.name : "Select or Drop Analysis File"}
                  </span>
                  <span className={cn("text-neutral-500 text-[13px] font-body")}>
                    {csvFile ? `${(csvFile.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze` : "Supports .CSV, .JSON (Max 50MB)"}
                  </span>
                </div>
              </div>
            )}

            {/* Pipeline Progress */}
            {stage !== "idle" && (
              <div className={cn("space-y-4 pt-2 border-t border-outline-variant/10")}>
                <label className={cn("text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 block font-body")}>Injection Status</label>
                <div className={cn("bg-surface-container-lowest border border-outline-variant/10 rounded-xl p-5")}>
                  <div className={cn("flex justify-between items-center mb-3")}>
                    <span className={cn("text-[13px] font-medium tracking-wide flex items-center gap-2",
                      stage === "done" ? "text-emerald-400" : stage === "error" ? "text-red-400" : "text-[#e5e2e1]"
                    )}>
                      {stage === "done" && <Check className={cn("w-4 h-4")} />}
                      {stage === "error" && <AlertCircle className={cn("w-4 h-4")} />}
                      {isRunning && <RefreshCw className={cn("w-3.5 h-3.5 animate-spin")} />}
                      {STAGE_LABELS[stage]}
                    </span>
                    {progress > 0 && stage !== "error" && (
                      <span className={cn(
                        "text-[11px] uppercase tracking-widest font-body font-bold",
                        stage === "done" ? "text-emerald-400" : "text-primary"
                      )}>
                        {Math.floor(progress)}%
                      </span>
                    )}
                  </div>
                  <div className={cn("w-full bg-surface-container rounded-full h-1.5 overflow-hidden")}>
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700 ease-out",
                        stage === "done" ? "bg-emerald-400" : stage === "error" ? "bg-red-400" : "bg-brand"
                      )}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {resultMessage && (
                    <p className={cn("text-xs mt-3 font-body", stage === "error" ? "text-red-400" : "text-neutral-400")}>
                      {resultMessage}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-outline-variant/10 bg-surface-container-high/50 shrink-0 flex justify-end gap-3">
          <button
            onClick={handleClose}
            className={cn("px-6 py-2.5 rounded-xl text-neutral-400 hover:text-white font-body text-xs font-bold transition-colors")}
          >
            Cancel
          </button>
          {stage !== "done" && (
            <button
              onClick={handleConnect}
              disabled={isRunning || !canConnect}
              className={cn(
                "bg-gradient-to-r from-primary to-blue-500 text-on-primary-container font-body tracking-widest text-xs uppercase font-bold px-8 py-2.5 rounded-xl",
                "hover:shadow-[0_0_20px_-5px_rgba(208,188,255,0.4)] transition-all active:scale-95 shadow-lg",
                (isRunning || !canConnect) && "opacity-40 cursor-not-allowed grayscale"
              )}
            >
              {isRunning ? "Running..." : "Inject Source"}
            </button>
          )}
        </div>

        {/* Close button top right */}
        <button
          onClick={handleClose}
          className={cn("absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-neutral-800 transition-colors text-neutral-400 hover:text-white active:scale-95 z-10")}
        >
          <X className={cn("w-5 h-5")} />
        </button>
      </div>
    </div>
  );
}
