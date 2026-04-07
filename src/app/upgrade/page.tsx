"use client";

import { cn } from "@/lib/utils";
import { Check, Star, Zap, Database, Globe } from "lucide-react";

export default function UpgradePage() {
  return (
    <main className={cn("p-8 flex-1 h-full overflow-y-auto w-full")}>
      <div className={cn("max-w-4xl mx-auto py-12")}>
        
        {/* Header */}
        <div className={cn("text-center mb-16")}>
          <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] uppercase tracking-widest text-violet-400 font-bold font-body mb-6")}>
            <Star className={cn("w-3 h-3")} /> Next-Gen Intelligence
          </div>
          <h1 className={cn("text-5xl md:text-6xl font-extrabold tracking-tighter text-on-surface mb-6 font-display")}>
            Upgrade to <span className={cn("text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-primary to-blue-500")}>Obsidian</span>
          </h1>
          <p className={cn("text-lg text-neutral-400 font-body max-w-2xl mx-auto")}>
            Unlock predictive audience modeling, boundless vector memory, and enterprise-grade Nemotron clustering for professional creators.
          </p>
        </div>

        <div className={cn("grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto")}>
          
          {/* Creator Pro (Current) */}
          <div className={cn("bg-surface-container-low border border-outline-variant/10 rounded-3xl p-8 flex flex-col")}>
            <div className={cn("mb-8")}>
              <h3 className={cn("text-xl font-bold text-neutral-100 font-display mb-2")}>Creator Pro</h3>
              <p className={cn("text-sm text-neutral-500 font-body")}>Your current plan</p>
            </div>
            <div className={cn("mb-8")}>
              <p className={cn("text-4xl font-display font-black text-neutral-100")}>$0<span className={cn("text-lg text-neutral-500 font-medium")}>/mo</span></p>
            </div>
            <div className={cn("space-y-4 mb-8 flex-1")}>
              {[
                "10,000 Vectors / Month",
                "Basic Nemotron Clustering",
                "YouTube Source Injection",
                "Standard Dashboard Analytics"
              ].map((feature, i) => (
                <div key={i} className={cn("flex items-center text-sm text-neutral-400 font-body gap-3")}>
                  <div className={cn("w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center shrink-0")}>
                    <Check className={cn("w-2.5 h-2.5 text-neutral-500")} />
                  </div>
                  {feature}
                </div>
              ))}
            </div>
            <button disabled className={cn("w-full py-4 rounded-xl bg-neutral-800/50 text-neutral-500 text-xs font-bold uppercase tracking-widest cursor-not-allowed font-body")}>
              Current Plan
            </button>
          </div>

          {/* Obsidian (Upgrade) */}
          <div className={cn("bg-surface-container-high border-2 border-primary/40 rounded-3xl p-8 shadow-[0_0_80px_-15px_rgba(208,188,255,0.2)] flex flex-col relative overflow-hidden group")}>
            <div className={cn("absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:bg-primary/20 transition-colors")} />
            
            <div className={cn("mb-8 relative z-10")}>
              <h3 className={cn("text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400 font-display mb-2")}>Obsidian</h3>
              <p className={cn("text-sm text-primary font-body")}>For intelligence-driven media brands</p>
            </div>
            <div className={cn("mb-8 relative z-10")}>
              <p className={cn("text-4xl font-display font-black text-neutral-100")}>$49<span className={cn("text-lg text-neutral-500 font-medium")}>/mo</span></p>
            </div>
            <div className={cn("space-y-4 mb-8 flex-1 relative z-10")}>
              {[
                { text: "Unlimited Vector Injection", icon: Database },
                { text: "Advanced Nemotron-3-Super", icon: Zap },
                { text: "Predictive Viral Modeling", icon: Globe },
                { text: "Cross-Platform Unified Audience Graph", icon: Users },
                { text: "Priority Real-time Queue", icon: Clock },
              ].map((feature, i) => (
                <div key={i} className={cn("flex items-center text-sm text-neutral-200 font-body gap-3")}>
                  <div className={cn("w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center shrink-0")}>
                    <Check className={cn("w-2.5 h-2.5 text-primary")} />
                  </div>
                  {feature.text}
                </div>
              ))}
            </div>
            <button className={cn("w-full py-4 rounded-xl bg-gradient-to-r from-primary to-blue-500 text-on-primary-container text-xs font-bold uppercase tracking-widest hover:shadow-[0_0_30px_-5px_rgba(208,188,255,0.4)] active:scale-95 transition-all relative z-10 font-body")}>
              Secure Early Access
            </button>
          </div>

        </div>
      </div>
    </main>
  );
}

// Ensure icon imports are correct by overriding from lucide react within this scope
import { Users, Clock } from "lucide-react";
