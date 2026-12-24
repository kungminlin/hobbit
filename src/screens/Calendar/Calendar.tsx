import type { Month } from "date-fns";
import { CalendarMonth } from "./CalendarMonth";
import { useHabits } from "@/hooks/useHabits";
import { useState } from "react";
import { MonthPicker } from "./MonthPicker";

export function Calendar() {
    const { habits } = useHabits()
    const [year, setYear] = useState((new Date()).getFullYear())
    const [month, setMonth] = useState((new Date()).getMonth() as Month)

    return <div className="flex-1 p-4 w-full flex flex-col pb-[calc(7rem+env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-4">
            <MonthPicker
                month={month}
                year={year}
                onChange={(newMonth, newYear) => {
                    setMonth(newMonth)
                    setYear(newYear)
                }}
            />
            <div className="grid grid-cols-2 gap-4">
                {habits.map(habit => <CalendarMonth habit={habit} year={year} month={month} />)}
            </div>
        </div>
    </div>
}