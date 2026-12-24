import { cn } from "cn"
import type { HydratedHabit } from "@/domain/hydratedHabit"
import { getHabitColor } from "@/lib"
import { useHabits } from "@/hooks"
import { useCallback, useMemo, useState, type CSSProperties } from "react"
import { CircleCheck, Plus } from "lucide-react"
import { CircularProgress } from "../CircularProgress"

interface QuantityControllerProps {
    habit: HydratedHabit
    goal: number
    onOverflow: () => void
}

export function QuantityController({ habit, goal, onOverflow }: QuantityControllerProps) {
    const { logToday } = useHabits()
    const totalValue = useMemo(() =>
        habit.today_logs.reduce((acc, curr) => acc + curr.value, 0)
        , [habit.today_logs, goal]
    )

    const [value, setValue] = useState(totalValue)

    const isComplete = useMemo(() =>
        value >= goal
        , [value, goal]
    )

    const increment = useCallback(() => {
        setValue(v => {
            if (v >= goal) {
                logToday(habit.id, 0)
                onOverflow()
                return 0
            }
            const newValue = Math.min(v + 1, goal)
            logToday(habit.id, newValue)
            return newValue
        })
    }, [habit.id, goal])

    return <div
        onClick={(e) => {
            e.stopPropagation()
            increment()
        }}
        style={{ backgroundColor: isComplete ? `var(--color-${getHabitColor(habit.color).active})` : undefined }}
        className="inline-flex p-2 rounded-xl border-1 border-gray-200 transition-color duration-300"
    >
        {isComplete
            ? <CircleCheck className="transition-color duration-300 text-secondary" />
            : (
                <CircularProgress
                    size={24}
                    value={value / goal * 100}
                    style={{
                        "--track-color": value > 0 ? `var(--color-${getHabitColor(habit.color).cell})` : "transparent",
                        "--indicator-color": `var(--color-${getHabitColor(habit.color).active})`
                    } as CSSProperties}
                >
                    <Plus style={{ color: value > 0 ? `var(--color-${getHabitColor(habit.color).active})` : "var(--muted-foreground)" }} strokeWidth={3} className={cn("absolute transition-size duration-300", value > 0 ? "size-4" : "size-6")} />
                </CircularProgress>
            )}
    </div>
}