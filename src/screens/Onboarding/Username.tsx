import { supabase } from "@/lib"
import { useState, useEffect } from "react"
import { useAuth } from "@/auth"
import { Label } from "@/components/ui/label"
import { AtSign, CheckCircle2, Loader2, UserCheck, XCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { match } from "ts-pattern"
import { OnboardingHeader } from "./OnboardingHeader"

type Availability = "idle" | "checking" | "available" | "taken" | "invalid"

interface UsernameProps {
    username: string
    onUsernameChange: (username: string) => void
    onProceedableChange: (isProceedable: boolean) => void
}

export function Username({ username, onUsernameChange, onProceedableChange }: UsernameProps) {
    const { user } = useAuth()
    const [availability, setAvailability] = useState<Availability>("idle")

    const cleanUsername = username.trim().toLowerCase()
    const isValidFormat = /^[a-z0-9_]{3,24}$/.test(cleanUsername)

    useEffect(() => match(availability)
        .with("available", () => onProceedableChange(true))
        .otherwise(() => onProceedableChange(false))
    , [availability])

    useEffect(() => {
        if (!cleanUsername) {
            setAvailability("idle")
            return
        }

        if (!isValidFormat) {
            setAvailability("invalid")
            return
        }

        setAvailability("checking")

        const timer = setTimeout(async () => {
            const { data } = await supabase
                .from("profiles")
                .select("id")
                .eq("username", cleanUsername)
                .neq("id", user?.id)
                .maybeSingle()

            setAvailability(data ? "taken" : "available")
        }, 350)

        return () => clearTimeout(timer)
    }, [cleanUsername, isValidFormat, user?.id])

    return (
        <div className="space-y-4">
            <OnboardingHeader
                Icon={UserCheck}
                title="Choose your handle"
                subtitle="Pick a unique username so friends can find you and share habits."
            />

            <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                    <AtSign className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        id="username"
                        type="text"
                        required
                        autoFocus
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        maxLength={24}
                        placeholder="leo_lin"
                        value={username}
                        onChange={(e) => onUsernameChange(e.target.value.trim().toLowerCase())}
                        className="h-11 pr-10 pl-9 text-base"
                    />

                    {/* Live status indicator inside input */}
                    <div className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
                        {availability === "checking" && (
                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                        )}
                        {availability === "available" && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        )}
                        {(availability === "taken" || availability === "invalid") && (
                            <XCircle className="h-4 w-4 text-destructive" />
                        )}
                    </div>
                </div>

                <div className="min-h-[18px] text-xs">
                    {availability === "available" && (
                        <span className="text-emerald-600 dark:text-emerald-400">
                            @{cleanUsername} is available
                        </span>
                    )}
                    {availability === "taken" && (
                        <span className="text-destructive">
                            @{cleanUsername} is already taken
                        </span>
                    )}
                    {availability === "invalid" && (
                        <span className="text-muted-foreground">
                            Must be 3–24 chars (a–z, 0–9, underscores only)
                        </span>
                    )}
                    {availability === "idle" && (
                        <span className="text-muted-foreground">
                            3–24 lowercase letters, numbers, or underscores.
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}