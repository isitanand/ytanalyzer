"use client";

import { useState } from "react";
import { UploadCloud, Database, Link as LinkIcon, RefreshCw, Layers } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

export default function SourceUpload() {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-12 right-12 z-50 flex items-center bg-primary text-[#0E0E0E] font-semibold font-body tracking-wider text-xs px-6 py-3 rounded-none shadow-[0_0_40px_rgba(208,188,255,0.15)] hover:shadow-[0_0_60px_rgba(208,188,255,0.3)] transition-all uppercase"
      >
        <Database className="w-4 h-4 mr-2" /> Inject Source
      </button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="overflow-hidden">
          
          {/* Frosted Glass Header */}
          <div className="bg-surface-high/80 backdrop-blur-3xl border-b-[0.5px] border-ghost p-12">
            <h2 className="font-display text-[2.5rem] font-medium tracking-[-0.04em] text-white flex items-center">
              <Layers className="w-8 h-8 mr-4 text-primary" />
              Source Manager
            </h2>
            <p className="text-[#888888] font-body text-sm mt-2 tracking-wide">
              Inject external data payloads mapping to your Audience Graph.
            </p>
          </div>

          <div className="p-12 space-y-12">
            
            {/* Inline Input Group */}
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#888888] block mb-4">Direct Connection</label>
              <div className="relative flex items-center">
                <LinkIcon className="absolute left-5 w-4 h-4 text-[#888888]" />
                <Input 
                  placeholder="Paste YouTube Video URL or API Token..." 
                  className="pl-12 pr-32"
                />
                <button className="absolute right-0 top-0 bottom-0 bg-surface text-primary font-body tracking-widest text-[10px] uppercase font-bold px-8 border-l-[0.5px] border-ghost hover:bg-surface-high hover:text-white transition-colors">
                  Connect
                </button>
              </div>
            </div>

            {/* Ghost Border File Zone */}
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#888888] block mb-4">Batch Ingestion</label>
              <div className="group border-[0.5px] border-dashed border-ghost bg-surface-lowest py-16 px-8 flex flex-col items-center justify-center cursor-pointer hover:scale-[1.01] hover:border-primary/50 transition-all duration-300 ease-out">
                <UploadCloud className="w-8 h-8 text-[#888888] group-hover:text-primary transition-colors mb-4" />
                <span className="font-display tracking-tight font-medium text-xl text-white mb-2">Drag & Drop Batch Archives</span>
                <span className="text-[#888888] text-[13px] font-body">Supports .CSV, .JSON, .TXT (Max 50MB)</span>
              </div>
            </div>

            {/* Simulated Live Queue */}
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-medium text-[#888888] block mb-4">Live Injection Queue</label>
              
              <div className="bg-surface-lowest border-[0.5px] border-ghost p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[#e5e2e1] text-[13px] font-medium tracking-wide">Instagram_Audience.csv</span>
                  <span className="text-cobalt text-[11px] uppercase tracking-widest font-body font-bold flex items-center">
                    <RefreshCw className="w-3 h-3 mr-2 animate-spin" /> 68%
                  </span>
                </div>
                <Progress value={68} indicatorColor="bg-cobalt" />
              </div>

              <div className="bg-surface-lowest border-[0.5px] border-ghost p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[#e5e2e1] text-[13px] font-medium tracking-wide">YouTube_Comments.json</span>
                  <span className="text-primary text-[11px] uppercase tracking-widest font-body font-bold flex items-center">
                    <RefreshCw className="w-3 h-3 mr-2 animate-spin" /> 92%
                  </span>
                </div>
                <Progress value={92} indicatorColor="bg-primary" />
              </div>

            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
