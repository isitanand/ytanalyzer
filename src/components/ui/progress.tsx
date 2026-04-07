import * as React from "react"
import { cn } from "@/lib/utils"

const Progress = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { value: number, indicatorColor?: string }>(
  ({ className, value, indicatorColor = "bg-cobalt", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative h-[2px] w-full overflow-hidden bg-surface-lowest",
        className
      )}
      {...props}
    >
      <div
        className={cn("h-full w-full flex-1 transition-all duration-500 ease-in-out", indicatorColor)}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </div>
  )
)
Progress.displayName = "Progress"
export { Progress }
