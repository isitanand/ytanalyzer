import * as React from "react"
import { cn } from "@/lib/utils"

export function Dialog({ open, onOpenChange, children }: { open?: boolean; onOpenChange?: (open: boolean) => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Frosted Glass Overlay */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-md transition-all duration-300"
        onClick={() => onOpenChange && onOpenChange(false)}
      />
      {/* Modal Surface */}
      <div className="relative z-[101] animate-in fade-in zoom-in-95 duration-200 w-full max-w-4xl mx-4">
        {children}
      </div>
    </div>
  )
}

export function DialogContent({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={cn("bg-surface-high w-full border-[0.5px] border-ghost shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] p-0 relative rounded-none flex flex-col", className)}>
      {children}
    </div>
  )
}
