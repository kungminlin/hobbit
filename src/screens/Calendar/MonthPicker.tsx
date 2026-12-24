import * as React from "react"
import {
    addYears,
    eachMonthOfInterval,
    endOfYear,
    format,
    isSameMonth,
    startOfYear,
    subYears,
    type Month,
} from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "cn"

interface MonthPickerProps {
    /** Zero-indexed month (0 = January, 11 = December) */
    month: Month
    year: number
    onChange: (month: Month, year: number) => void
}

export function MonthPicker({
    month,
    year,
    onChange
}: MonthPickerProps) {
    const [open, setOpen] = React.useState(false)

    // Construct a Date from props (day 1 avoids month-overflow bugs like Feb 30)
    const selectedDate = React.useMemo(() => new Date(year, month, 1), [year, month])
    const [viewDate, setViewDate] = React.useState(selectedDate)

    React.useEffect(() => {
        setViewDate(selectedDate)
    }, [selectedDate])

    const months = React.useMemo(
        () =>
            eachMonthOfInterval({
                start: startOfYear(viewDate),
                end: endOfYear(viewDate),
            }),
        [viewDate]
    )

    const handleMonthSelect = (monthDate: Date) => {
        onChange(monthDate.getMonth() as Month, monthDate.getFullYear())
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger>
                <Button
                    variant="outline"
                    className="w-60 relative font-normal p-5"
                >
                    <CalendarIcon className="absolute left-4 h-4 w-4 text-muted-foreground" />
                    <span className="text-lg text-muted-foreground">{format(selectedDate, "MMM yyyy")}</span>
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-64 p-3" align="center">
                {/* Year Navigation */}
                <div className="flex items-center justify-between pb-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setViewDate((d) => subYears(d, 1))}
                    >
                        <ChevronLeft className="h-4 w-4" />
                        <span className="sr-only">Previous year</span>
                    </Button>

                    <div className="text-sm font-semibold">{format(viewDate, "yyyy")}</div>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setViewDate((d) => addYears(d, 1))}
                    >
                        <ChevronRight className="h-4 w-4" />
                        <span className="sr-only">Next year</span>
                    </Button>
                </div>

                {/* 3x4 Month Grid */}
                <div className="grid grid-cols-3 gap-2">
                    {months.map((monthDate) => {
                        const isSelected = isSameMonth(monthDate, selectedDate)

                        return (
                            <Button
                                key={monthDate.toISOString()}
                                type="button"
                                variant={isSelected ? "default" : "ghost"}
                                size="sm"
                                className={cn("h-9 font-normal", isSelected && "font-medium")}
                                onClick={() => handleMonthSelect(monthDate)}
                            >
                                {format(monthDate, "MMM")}
                            </Button>
                        )
                    })}
                </div>
            </PopoverContent>
        </Popover>
    )
}
