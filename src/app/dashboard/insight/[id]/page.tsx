"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Quote, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { getDetailedInsightReport } from "@/app/actions";
import InsightsChatPanel from "@/components/InsightsChatPanel";

interface InsightReport {
  emotionalTrigger: string;
  blueprints: string[];
  verbatims: string[];
}

export default function InsightDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sourceId = searchParams.get("sourceId");

  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<InsightReport | null>(null);
  const [rawComments, setRawComments] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReport() {
      if (!sourceId) {
        setError("Missing sourceId. Cannot load report safely.");
        setLoading(false);
        return;
      }
      
      const res = await getDetailedInsightReport(params.id, sourceId);
      
      if (res.success && res.report) {
        setReport(res.report);
        setRawComments(res.comments || []);
      } else {
        setError(res.error || "Failed to generate report");
      }
      setLoading(false);
    }
    
    loadReport();
  }, [params.id, sourceId]);

  return (
    <div className={cn("flex flex-col min-h-screen p-8 text-neutral-200 animate-in fade-in zoom-in-95 duration-500 w-full max-w-7xl mx-auto")}>
      {/* Header */}
      <div className={cn("flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8")}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className={cn("p-2 rounded-xl bg-surface-container-low border border-outline-variant/10 hover:bg-surface-container transition-all text-neutral-400 hover:text-white")}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className={cn("text-2xl font-extrabold tracking-tighter text-white font-display flex items-center gap-2")}>
              <Target className="w-6 h-6 text-brand" /> Insight Deep-Dive
            </h1>
            <p className={cn("text-xs text-neutral-500 font-body")}>
              Analyzing clustered context for precise mappings.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className={cn("flex-1 flex items-center justify-center")}>
          <div className="flex flex-col items-center gap-4">
            <span className={cn("w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin")} />
            <p className="text-sm font-bold text-neutral-400 animate-pulse font-body uppercase tracking-widest">Compiling RAG Output...</p>
          </div>
        </div>
      ) : error ? (
        <div className={cn("p-12 text-center bg-surface-container-low rounded-2xl border border-red-500/20 text-red-400 font-body")}>
          {error}
        </div>
      ) : report ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Architect Report */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-surface-container-high rounded-2xl p-6 border-2 border-transparent hover:border-brand/50 hover:shadow-[0_0_20px_rgba(89,37,220,0.3)] transition-all">
              <h3 className="text-[10px] uppercase tracking-widest text-brand font-bold mb-3 font-body">Emotional Trigger</h3>
              <p className="text-base text-neutral-200 font-body leading-relaxed">{report.emotionalTrigger}</p>
            </div>

            <div className="bg-surface-container-low rounded-2xl p-6 border border-outline-variant/10">
              <div className="flex items-center gap-2 mb-6">
                <BookOpen className="w-5 h-5 text-brand" />
                <h3 className="text-lg font-bold text-neutral-100 font-display">Content Blueprints</h3>
              </div>
              <div className="space-y-4">
                {report.blueprints.map((bp, idx) => (
                  <div key={idx} className="p-4 bg-neutral-900/50 rounded-xl border-l-2 border-cyan-400">
                    <p className="text-sm text-neutral-300 font-body">{bp}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Context Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-surface-container-low border border-outline-variant/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Quote className="w-4 h-4 text-brand" />
                <h4 className="text-sm font-bold text-neutral-200 font-display uppercase tracking-wider">Fan Verbatims</h4>
              </div>
              <div className="flex flex-col gap-4">
                {report.verbatims.map((verb, idx) => (
                  <div key={idx} className="text-sm font-body text-neutral-400 italic border-l border-neutral-700 pl-3">
                    "{verb}"
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-surface-container-low border border-outline-variant/10 rounded-2xl p-6">
              <h4 className="text-xs font-bold text-neutral-500 font-body uppercase tracking-wider mb-2">Sources Examined</h4>
              <p className="text-3xl font-black text-white">{rawComments.length}</p>
              <p className="text-[10px] text-neutral-600 uppercase tracking-widest mt-1">Grounding Vectors</p>
            </div>

            {/* AI Grounded Experience */}
            <div className="h-[500px]">
               <InsightsChatPanel contextVerbatims={report.verbatims} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
