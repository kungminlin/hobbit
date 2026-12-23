import { getHabitColor, type HabitColor, getDateKey } from "@/lib";
import type { Completion } from "@/domain";
import { eachDayOfInterval, startOfWeek, subWeeks } from "date-fns";
import { useRef, useLayoutEffect } from "react";

interface HeatmapProps {
    color: HabitColor;
    completions: Record<string, Completion>;
}

export const Heatmap = ({ color, completions = {} }: HeatmapProps) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null)

    const weeks = 52
    const today = new Date()
    const startDate = startOfWeek(subWeeks(today, weeks - 1), { weekStartsOn: 0 })
    const days = eachDayOfInterval({ start: startDate, end: today })

    useLayoutEffect(() => {
        const el = scrollContainerRef.current
        if (el) {
            el.scrollLeft = el.scrollWidth
        }
    }, [weeks])

    return (
        <div ref={scrollContainerRef} className="w-full overflow-x-auto pb-2">
            <div className="inline-grid grid-flow-col grid-rows-7 gap-1">
                {days.map((day) => {
                    const dateKey = getDateKey(day)
                    const percentage = completions[dateKey] ? completions[dateKey].value / completions[dateKey].goal * 100 : 0

                    return (
                        <div
                            key={dateKey}
                            style={{
                                backgroundColor: `color-mix(in oklab, var(--color-${getHabitColor(color).active}) ${percentage}%, var(--color-${getHabitColor(color).cell})`
                            }}
                            className="h-3 w-3 rounded-[3px] transition-colors"
                        />
                    )
                })}
            </div>
        </div>
    )
}