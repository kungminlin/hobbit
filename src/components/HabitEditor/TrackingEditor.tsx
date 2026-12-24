

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Tracking } from "@/domain"
import { cn } from "cn"
import { match } from "ts-pattern"

interface TrackingEditorProps {
    tracking: Tracking
    setTracking: (tracking: Tracking) => void
}

export function TrackingEditor({
    tracking,
    setTracking
}: TrackingEditorProps) {
    const resetTracking = (newType: Tracking["tracking_type"]) => {
        match(newType)
            .with("binary", () => {
                setTracking({ tracking_type: "binary", tracking_goal: null, tracking_unit: null })
            })
            .with("count", () => {
                setTracking({ tracking_type: "count", tracking_goal: 1, tracking_unit: null })
            })
            .with("quantity", () => {
                setTracking({ tracking_type: "quantity", tracking_goal: 1, tracking_unit: "" })
            })
            .exhaustive()
    }

    return (
        <div className="space-y-2.5">
            <Label>Goal Type</Label>
            <div className="grid grid-cols-3 rounded-lg bg-muted p-1">
                {(
                    [
                        { id: "binary", label: "Yes/No" },
                        { id: "count", label: "Count" },
                        { id: "quantity", label: "Quantity" },
                    ] as const
                ).map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => resetTracking(item.id)}
                        className={cn(
                            "rounded-md py-1.5 text-xs font-medium transition-all",
                            tracking.tracking_type === item.id
                                ? "bg-background text-foreground shadow-xs"
                                : "text-muted-foreground"
                        )}
                    >
                        {item.label}
                    </button>
                ))}
            </div>
            {match(tracking)
                .with({ tracking_type: "binary" }, () => null)
                .with({ tracking_type: "count" }, (t) => (
                    <div className="flex items-center gap-2 pt-1">
                        <Input
                            type="number"
                            inputMode="decimal"
                            min={1}
                            placeholder="Goal"
                            value={t.tracking_goal ?? 1}
                            onChange={(e) => setTracking({ ...t, tracking_goal: Number(e.target.value) })}
                            className="h-10 w-24 text-base"
                        />
                        <span className="text-sm text-muted-foreground">times per day</span>
                    </div>
                ))
                .with({ tracking_type: "quantity" }, (t) => (
                    <div className="flex items-center gap-2 pt-1">
                        <Input
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            placeholder="Goal"
                            value={t.tracking_goal ?? 1}
                            onChange={(e) => setTracking({ ...t, tracking_goal: Number(e.target.value) })}
                            className="h-10 w-24 text-base"
                        />
                        <Input
                            type="text"
                            placeholder="Unit (e.g. oz, pages, mins)"
                            value={t.tracking_unit ?? ""}
                            onChange={(e) => setTracking({ ...t, tracking_unit: e.target.value })}
                            className="h-10 flex-1 text-base"
                        />

                    </div>
                ))
                .exhaustive()
            }
        </div>
    )
}