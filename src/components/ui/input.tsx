import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-14 w-full bg-surface-lowest border-[0.5px] border-ghost px-5 py-3 text-sm text-[#e5e2e1] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#888888] placeholder:font-body placeholder:text-[13px] placeholder:tracking-wide focus-visible:outline-none focus-visible:border-cobalt disabled:cursor-not-allowed disabled:opacity-50 transition-colors rounded-none",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"
export { Input }
