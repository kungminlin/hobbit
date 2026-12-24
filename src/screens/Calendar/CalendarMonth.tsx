import type { HydratedHabit } from "@/domain";
import { getDateKey, getHabitColor, type HabitColor } from "@/lib";
import { eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek, type Month } from "date-fns";

interface CellProps {
    disabled: boolean
    percentage: number
    color: HabitColor
}

function Cell({ disabled = false, percentage, color }: CellProps) {
    return <div
        style={{
            backgroundColor: disabled ? "var(--color-gray-50)" : `color-mix(in oklab, var(--color-${getHabitColor(color).active}) ${percentage}%, var(--color-${getHabitColor(color).cell})`
        }}
        className="h-3 w-3 rounded-[3px] transition-colors"
    />
}

interface MonthProps {
    habit: HydratedHabit,
    year: number,
    month: Month
}

export function CalendarMonth({ habit, year, month }: MonthProps) {
    const monthStart = startOfMonth(new Date(year, month, 1));
    const monthEnd = endOfMonth(monthStart);

    const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const days = eachDayOfInterval({ start: gridStart, end: gridEnd })

    const completions = habit.my_logs.reduce((acc, log) => {
        acc[log.logged_at] = { value: log.value, goal: habit.tracking_goal ?? 1 }
        return acc
    }, {} as Record<string, { value: number; goal: number }>)

    return (
        <div className="flex flex-col p-3 rounded-xl border-1 border-gray-200 items-center gap-4">
            <p style={{color: `var(--color-${getHabitColor(habit.color).active})`}} className="font-semibold">{habit.name}</p>
            <div className="inline-grid grid-cols-7 gap-1.5">
                {days.map((day) => {
                    const dateKey = getDateKey(day)
                    const percentage = completions[dateKey] ? completions[dateKey].value / completions[dateKey].goal * 100 : 0

                    return <Cell disabled={!isSameMonth(day, monthStart)} percentage={percentage} color={habit.color} />
                })}
            </div>
        </div>
    )
}