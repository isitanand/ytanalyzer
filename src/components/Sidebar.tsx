"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Users,
  CalendarClock,
  Database,
  Settings,
  HelpCircle,
  Radio,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Intelligence", href: "/dashboard", icon: BarChart3 },
  { label: "Segments", href: "/segments", icon: Users },
  { label: "Timeline", href: "/timeline", icon: CalendarClock },
  { label: "Sources", href: "/sources", icon: Database },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  onCreateView?: () => void;
}

export default function Sidebar({ onCreateView }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={cn("fixed left-0 top-0 h-full flex flex-col p-4 bg-neutral-900/60 backdrop-blur-xl w-64 border-r border-neutral-800/50 z-50")}>
      {/* Brand */}
      <div className={cn("mb-8 px-2 flex items-center gap-3")}>
        <div className={cn("w-8 h-8 bg-gradient-to-tr from-primary to-primary-container rounded flex items-center justify-center")}>
          <BarChart3 className={cn("w-4 h-4 text-on-primary")} />
        </div>
        <div>
          <h1 className={cn("text-lg font-bold tracking-tighter text-neutral-100 font-display")}>Studio Intelligence</h1>
          <p className={cn("text-[10px] uppercase tracking-[0.2em] text-neutral-500 font-medium")}>Creator Pro</p>
        </div>
      </div>

      {/* Actions Top */}
      <div className="mb-8 px-2">
        <button
          id="sidebar-inject-btn"
          onClick={onCreateView}
          className={cn(
            "w-full py-2.5 px-4 bg-surface-container-high border border-outline-variant/20 text-neutral-300 text-xs font-bold uppercase tracking-widest rounded-xl",
            "hover:bg-brand/30 hover:border-brand/50 hover:text-white hover:shadow-glow transition-all active:scale-95"
          )}
        >
          Inject Source
        </button>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 space-y-6 px-2")}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href === "/dashboard" && pathname === "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center px-3 py-2 text-sm font-medium rounded-xl transition-colors duration-200 ease-out",
                isActive
                  ? "text-[#E5E2E1] bg-neutral-800/80 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"
                  : "text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/40"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="nav"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className={cn("absolute left-0 top-1/2 -translate-y-1/2 -ml-4 w-[3px] h-3 rounded-r-full bg-cobalt")}
                />
              )}
              <Icon className={cn("w-[18px] h-[18px] mr-3 transition-colors duration-200", isActive ? "text-violet-400" : "")} />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className={cn("mt-auto space-y-6 px-2")}>
        <Link href="/upgrade" className="block w-full">
          <div className={cn("bg-gradient-to-br from-violet-600/20 to-blue-600/20 rounded-2xl p-6 border border-primary/20 relative overflow-hidden group hover:border-primary/40 transition-all cursor-pointer card-hover")}>
            <div className={cn("relative z-10")}>
              <h4 className={cn("text-sm font-bold text-neutral-100 mb-1 font-display")}>Upgrade to Obsidian</h4>
              <p className={cn("text-xs text-neutral-400 mb-4 font-body")}>Unlock advanced predictive audience modeling.</p>
              <button className={cn("px-4 py-2 bg-primary text-on-primary-container text-[10px] font-bold font-body rounded-lg uppercase tracking-widest shadow-lg shadow-primary/10 group-hover:scale-[1.02] transition-transform active:scale-95")}>Learn More</button>
            </div>
            <div className={cn("absolute -right-4 -bottom-4 w-24 h-24 bg-primary/10 blur-2xl rounded-full group-hover:bg-primary/20 transition-colors")} />
          </div>
        </Link>
        <div className={cn("pt-4 border-t border-neutral-800/50 flex flex-col gap-1")}>
          <a className={cn("flex items-center px-3 py-1.5 text-xs text-neutral-500 hover:text-neutral-300 transition-colors")} href="#">
            <HelpCircle className={cn("w-4 h-4 mr-2")} />Support
          </a>
          <a className={cn("flex items-center px-3 py-1.5 text-xs text-neutral-500 hover:text-neutral-300 transition-colors")} href="#">
            <Radio className={cn("w-4 h-4 mr-2")} />Status
          </a>
        </div>
      </div>
    </aside>
  );
}
