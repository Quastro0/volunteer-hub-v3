import { useState, useEffect, useRef } from "react"
import { Undo2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

interface DeleteTimerProps {
  duration?: number // seconds
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteTimer({ duration = 5, onConfirm, onCancel }: DeleteTimerProps) {
  const [remaining, setRemaining] = useState(duration)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const progress = remaining / duration

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 0.1) {
          clearInterval(intervalRef.current!)
          return 0
        }
        return prev - 0.05
      })
    }, 50)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  useEffect(() => {
    if (remaining <= 0) onConfirm()
  }, [remaining, onConfirm])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 rounded-xl px-3 py-2"
    >
      {/* Circular countdown */}
      <div className="relative h-10 w-10 shrink-0">
        <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r={radius} fill="none" stroke="hsl(var(--destructive) / 0.15)" strokeWidth="3" />
          <circle
            cx="20" cy="20" r={radius} fill="none"
            stroke="hsl(var(--destructive))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="transition-none"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-destructive">
          {Math.ceil(remaining)}
        </span>
      </div>

      <span className="text-xs font-medium text-destructive whitespace-nowrap">Deleting…</span>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs gap-1 text-foreground hover:bg-background"
        onClick={onCancel}
      >
        <Undo2 className="h-3 w-3" /> Undo
      </Button>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs gap-1 text-destructive hover:bg-destructive/20"
        onClick={onConfirm}
      >
        <Check className="h-3 w-3" /> Now
      </Button>
    </motion.div>
  )
}
