import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2 } from "lucide-react"
import { useAuth } from "@/auth"
import { ONBOARDING_FLOW, type OnboardingStage } from "./states"
import { Username } from "./Username"
import { match } from "ts-pattern"
import { DisplayName } from "./DisplayName"

interface OnboardingProps {
    onComplete: () => void
}

export function Onboarding({ onComplete }: OnboardingProps) {
    const { user } = useAuth()

    const [stage, setStage] = useState<OnboardingStage>("username")

    const [username, setUsername] = useState("")
    const [displayName, setDisplayName] = useState("")
    const [isProceedable, setIsProceedable] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        setSaving(true)

        const res = await supabase
            .from("profiles")
            .upsert({ id: user?.id, display_name: displayName.trim(), username: username.trim().toLowerCase() }, { onConflict: "id" })

        if (res.error) {
            const updateError = res.error
            // Fallback check for Postgres unique_violation (23505)
            if (updateError.code === "23505") {
                setError("That username was just claimed. Try another!")
            } else {
                setError(updateError.message)
            }
            setSaving(false)
            return
        }

        onComplete()
    }

    return (
        <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-background px-4 py-8">
            <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-6 rounded-2xl border bg-card p-6 shadow-sm">
                {match(stage)
                    .with("username", () => (
                        <Username
                            username={username}
                            onUsernameChange={(value) => {
                                setError(null)
                                setUsername(value)
                            }}
                            onProceedableChange={setIsProceedable}
                        />
                    ))
                    .with("display_name", () => (
                        <DisplayName
                            displayName={displayName}
                            onDisplayNameChange={setDisplayName}
                            onProceedableChange={setIsProceedable}
                        />
                    ))
                    .exhaustive()
                }
                <div>
                    {error && <p className="text-xs text-destructive">{error}</p>}
                    <div className="flex flex-row gap-2">
                        {match(ONBOARDING_FLOW[stage].prev)
                            .with(null, () => null)
                            .otherwise((prev) => (
                                <Button
                                    type="button"
                                    className="h-11"
                                    onClick={() => setStage(prev)}
                                >
                                    <ArrowLeft />
                                </Button>)
                            )}
                        {match(ONBOARDING_FLOW[stage].next)
                            .with(null, () => (
                                <Button
                                    type="submit"
                                    className="h-11 flex-1"
                                    disabled={saving || !isProceedable}
                                >
                                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Continue to App
                                </Button>
                            ))
                            .otherwise((next) => (
                                <Button
                                    type="button"
                                    className="h-11 flex-1"
                                    disabled={!isProceedable}
                                    onClick={() => {
                                        setIsProceedable(false)
                                        setStage(next)
                                    }}
                                >
                                    Next
                                </Button>
                            ))}
                    </div>
                </div>
            </form>
        </div>
    )
}
