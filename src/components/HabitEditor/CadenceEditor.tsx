

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Cadence } from "@/domain";
import { cn } from "cn";
import type { Day } from "date-fns";
import { useCallback } from "react";
import { match } from "ts-pattern";

const WEEKDAYS: { value: Day; short: string }[] = [
    { value: 0, short: "S" },
    { value: 1, short: "M" },
    { value: 2, short: "T" },
    { value: 3, short: "W" },
    { value: 4, short: "T" },
    { value: 5, short: "F" },
    { value: 6, short: "S" },
]

function DaysOfWeekEditor({ days, toggleDay }: { days: Day[] | null; toggleDay: (day: Day) => void }) {
    return (
        <div className="flex justify-between gap-1 pt-1">
            {WEEKDAYS.map((day) => {
                const active = days?.includes(day.value)
                return (
                    <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                            active
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                        )}
                    >
                        {day.short}
                    </button>
                )
            })}
        </div>
    )
}

function IntervalEditor({ interval, setInterval }: { interval: number; setInterval: (interval: number) => void }) {
    if (interval === null) return null;

    return (
        <div className="flex items-center gap-2 pt-1">
            <span className="text-sm text-muted-foreground">
                Repeat every
            </span>
            <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={365}
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                className="h-9 w-20 text-center text-base"
            />
            <span className="text-sm text-muted-foreground">
                days
            </span>
        </div>
    )
}

function TimesEditor({ times, setTimes, range }: { times: number; setTimes: (times: number) => void; range: "week" | "month" }) {
    if (times === null) return null;

    return (
        <div className="flex items-center gap-2 pt-1">
            <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={match(range)
                    .with("week", () => 7)
                    .with("month", () => 31)
                    .exhaustive()}
                value={times}
                onChange={(e) => setTimes(Number(e.target.value))}
                className="h-9 w-20 text-center text-base"
            />
            <span className="text-sm text-muted-foreground">
                {match(range)
                    .with("week", () => "times / week")
                    .with("month", () => "times / month")
                    .exhaustive()}
            </span>
        </div>
    )
}

interface CadenceEditorProps {
    cadence: Cadence;
    setCadence: (cadence: Cadence) => void;
}

export function CadenceEditor({
    cadence,
    setCadence,
}: CadenceEditorProps) {
    const resetCadence = (newType: Cadence["cadence_type"]) => {
        match(newType)
            .with("daily", () => {
                setCadence({
                    cadence_type: "daily",
                    cadence_days: null,
                    cadence_interval: null,
                    cadence_times: null,
                })
            })
            .with("days-of-week", () => {
                setCadence({
                    cadence_type: "days-of-week",
                    cadence_days: [1, 2, 3, 4, 5],
                    cadence_interval: null,
                    cadence_times: null,
                })
            })
            .with("day-interval", () => {
                setCadence({
                    cadence_type: "day-interval",
                    cadence_days: null,
                    cadence_interval: 1,
                    cadence_times: null,
                })
            })
            .with("times-per-week", () => {
                setCadence({
                    cadence_type: "times-per-week",
                    cadence_days: null,
                    cadence_interval: null,
                    cadence_times: 1,
                })
            })
            .with("times-per-month", () => {
                setCadence({
                    cadence_type: "times-per-month",
                    cadence_days: null,
                    cadence_interval: null,
                    cadence_times: 1,
                })
            })
            .exhaustive();
    };

    const toggleDay = useCallback((day: Day) => {
        const days = cadence.cadence_days
        if (!days) return

        if (days.includes(day)) {
            setCadence({
                ...cadence,
                cadence_days: days.filter(d => d !== day),
            })
        } else {
            setCadence({
                ...cadence,
                cadence_days: [...days, day],
            });
        }
    }, [cadence, setCadence]);

    return (
        <div className="space-y-2.5">
            <Label htmlFor="cadence-select">Frequency</Label>
            <select
                id="cadence-select"
                value={cadence.cadence_type}
                onChange={(e) => resetCadence(e.target.value as Cadence["cadence_type"])}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground"
            >
                <option value="daily">Every Day</option>
                <option value="days-of-week">Specific Days of Week</option>
                <option value="day-interval">Every N Days</option>
                <option value="times-per-week">Times per Week</option>
                <option value="times-per-month">Times per Month</option>
            </select>

            {match(cadence)
                .with({ cadence_type: "days-of-week" }, (c) => (
                    <DaysOfWeekEditor days={c.cadence_days} toggleDay={toggleDay} />
                ))
                .with({ cadence_type: "day-interval" }, (c) => (
                    <IntervalEditor
                        interval={c.cadence_interval}
                        setInterval={(interval) => setCadence({
                            ...c,
                            cadence_interval: interval,
                        })}
                    />
                ))
                .with({ cadence_type: "times-per-week" }, (c) => (
                    <TimesEditor
                        times={c.cadence_times}
                        setTimes={(times) => setCadence({
                            ...c,
                            cadence_times: times,
                        })}
                        range="week"
                    />
                ))
                .with({ cadence_type: "times-per-month" }, (c) => (
                    <TimesEditor
                        times={c.cadence_times}
                        setTimes={(times) => setCadence({
                            ...c,
                            cadence_times: times,
                        })}
                        range="month"
                    />
                ))
                .otherwise(() => null)}
        </div>
    )
}