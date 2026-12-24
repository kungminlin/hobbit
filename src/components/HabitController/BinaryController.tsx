import { CircleCheck } from "lucide-react"
import { cn } from "cn"
import type { HydratedHabit } from "@/domain/hydratedHabit"
import { getHabitColor } from "@/lib"
import { useHabits } from "@/hooks"
import { useCallback } from "react"

interface BinaryControllerProps {
    habit: HydratedHabit
}

export function BinaryController({ habit }: BinaryControllerProps) {
    const { logToday } = useHabits()

    const checked = habit.today_logs.length > 0

    const toggle = useCallback(() =>
        logToday(habit.id, checked ? 0 : 1)
        , [habit.id, checked])

    return <div
        onClick={(e) => {
            e.stopPropagation()
            toggle()
        }}
        style={{ backgroundColor: checked ? `var(--color-${getHabitColor(habit.color).active})` : undefined }}
        className="p-2 rounded-xl border-1 border-gray-200 transition-color duration-300"
    >
        <CircleCheck width="24" height="24" className={cn("transition-color duration-300", checked ? "text-secondary" : "text-muted-foreground")} />
    </div>
}