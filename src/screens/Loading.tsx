import { Flame, Loader2 } from "lucide-react"

export function Loading() {
    return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-background px-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
                <Flame className="h-7 w-7 animate-pulse" />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading your habits...</span>
            </div>
        </div>
    )
}