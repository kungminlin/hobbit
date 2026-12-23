import { disablePushNotifications, enablePushNotifications, getCurrentPushSubscription } from "@/lib"
import { useEffect, useState } from "react"
import { useAuth } from "@/auth"
import { Switch } from "@/components/ui/switch"
import { match } from "ts-pattern"

export function Notifications() {
    const { user } = useAuth()
    const [permission, setPermission] = useState<NotificationPermission | "unsupported">(() =>
        typeof window !== "undefined" && "Notification" in window
            ? Notification.permission
            : "unsupported"
    )
    // Optimistic toggle state (initializes from Notification.permission so there's no loading flash)
    const [enabled, setEnabled] = useState(
        () =>
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted"
    )
    const [error, setError] = useState<string | null>(null)

    // Sync actual PushManager subscription in the background on mount
    useEffect(() => {
        let active = true
        getCurrentPushSubscription()
            .then((sub) => {
                if (active) setEnabled(Boolean(sub))
            })
            .catch(() => {
                if (active) setEnabled(false)
            })
        return () => {
            active = false
        }
    }, [])

    const handleToggle = async (nextChecked: boolean) => {
        if (!user?.id) return

        setError(null)
        const previous = enabled

        setEnabled(nextChecked)

        try {
            if (nextChecked) {
                await enablePushNotifications(user?.id)
            } else {
                await disablePushNotifications()
            }
            if ("Notification" in window) {
                setPermission(Notification.permission)
            }
        } catch (err) {
            // 2. Roll back the toggle if permission was denied or Supabase failed
            setEnabled(previous)
            if ("Notification" in window) {
                setPermission(Notification.permission)
            }
            setError(
                err instanceof Error ? err.message : "Could not update notification settings."
            )
        }
    }

    return (
        <section>
            <div className="space-y-3 rounded-2xl border bg-card p-4 shadow-xs">
                <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notifications
                </h2>

                <div className="space-y-2 rounded-2xl border bg-card p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                            <label
                                htmlFor="push-toggle"
                                className="cursor-pointer text-sm font-medium"
                            >
                                Push Notifications
                            </label>
                            <p className="text-xs text-muted-foreground">
                                {match(permission)
                                    .with("unsupported", () => "Install Hobbit to your Home Screen to enable alerts.")
                                    .with("denied", () => "Blocked in device Settings → Notifications → Hobbit.")
                                    .otherwise(() => "Get notified about friend requests and daily habits.")}
                            </p>
                        </div>

                        <Switch
                            id="push-toggle"
                            checked={enabled}
                            disabled={permission === "unsupported"}
                            onCheckedChange={handleToggle}
                        />
                    </div>

                    {error && <p className="text-xs text-destructive">{error}</p>}
                </div>
            </div>
        </section>
    )
}