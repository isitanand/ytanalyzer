"use client";

import { useEffect, useState } from "react";
import { Layers, ArrowLeft, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabaseClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

interface AudienceInput {
  id: string;
  source_id: string;
  raw_text: string;
  author_handle: string;
  significance: number;
  created_at: string;
}

export default function AnalysisPage({ params }: { params: { sourceId: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AudienceInput[]>([]);

  useEffect(() => {
    async function fetchData() {
      // For production we would use pagination. For now we will fetch top 100
      const { data: inputs, error } = await supabaseClient
        .from("audience_inputs")
        .select("*")
        .eq("source_id", params.sourceId)
        .order("significance", { ascending: false })
        .limit(100);

      if (inputs && !error) {
        setData(inputs as AudienceInput[]);
      }
      setLoading(false);
    }
    fetchData();
  }, [params.sourceId]);

  return (
    <div className={cn("flex flex-col min-h-screen p-8 text-neutral-200 animate-in fade-in zoom-in-95 duration-500 w-full max-w-7xl mx-auto")}>
      
      {/* Header */}
      <div className={cn("flex items-center gap-4 mb-8")}>
        <button 
          onClick={() => router.push("/dashboard")}
          className={cn("p-2 rounded-xl bg-surface-container-low border border-outline-variant/10 hover:bg-surface-container transition-all text-neutral-400 hover:text-white")}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className={cn("text-2xl font-extrabold tracking-tighter text-white font-display flex items-center gap-2")}>
            <Layers className="w-6 h-6 text-primary" /> Source Analysis
          </h1>
          <p className={cn("text-xs text-neutral-500 font-body")}>
            ID: {params.sourceId}
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-6 mb-8")}>
        <div className={cn("bg-surface-container-low border border-outline-variant/10 rounded-2xl p-6 flex flex-col justify-center")}>
          <p className={cn("text-[10px] text-neutral-500 font-bold uppercase tracking-widest mb-1")}>Total Signals</p>
          <p className={cn("text-4xl font-black text-white font-display")}>{loading ? "..." : data.length}</p>
        </div>
      </div>

      {/* Data Table */}
      <div className={cn("bg-surface-container-low border border-outline-variant/10 rounded-2xl overflow-hidden")}>
        <div className={cn("p-6 border-b border-outline-variant/10 flex items-center gap-3")}>
          <MessageSquare className="w-5 h-5 text-primary" />
          <h2 className={cn("font-bold text-lg text-white font-display")}>Raw Audience Inputs</h2>
        </div>
        
        {loading ? (
          <div className={cn("p-12 flex justify-center")}>
            <span className={cn("w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin")} />
          </div>
        ) : data.length === 0 ? (
          <div className={cn("p-12 text-center text-neutral-500 font-body")}>
            No audience input data found for this source.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className={cn("w-full text-left border-collapse text-sm bg-transparent")}>
              <thead>
                <tr className={cn("bg-neutral-900/40 text-neutral-500 font-body font-bold text-[10px] uppercase tracking-widest")}>
                  <th className="py-4 px-6 border-b border-outline-variant/10 font-medium">Author</th>
                  <th className="py-4 px-6 border-b border-outline-variant/10 font-medium w-1/2">Raw Signal</th>
                  <th className="py-4 px-6 border-b border-outline-variant/10 font-medium">Significance</th>
                  <th className="py-4 px-6 border-b border-outline-variant/10 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/10 font-body">
                {data.map((row) => (
                  <tr key={row.id} className={cn("hover:bg-neutral-800/30 transition-colors")}>
                    <td className="py-4 px-6 truncate max-w-[150px] text-primary">{row.author_handle || "Anonymous"}</td>
                    <td className="py-4 px-6 text-neutral-300">
                      <p className="line-clamp-2">{row.raw_text}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs font-bold",
                        row.significance >= 100 ? "bg-red-500/10 text-red-400" :
                        row.significance >= 10 ? "bg-yellow-500/10 text-yellow-400" :
                        "bg-neutral-800 text-neutral-500"
                      )}>
                        {row.significance}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-neutral-600 text-xs">
                      {new Date(row.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
