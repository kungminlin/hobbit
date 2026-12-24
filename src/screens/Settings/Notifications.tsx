import { disablePushNotifications, enablePushNotifications, getCurrentPushSubscription } from "@/lib"
import { useEffect, useState } from "react"
import { useAuth } from "@/auth"
import { Switch } from "@/components/ui/switch"
import { match } from "ts-pattern"
import { SettingsSection } from "./SettingsSection"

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

    useEffect(() => {
        let active = true

        async function syncSubscription() {
            if (!user?.id) return
            if (
                typeof window === "undefined" ||
                !("Notification" in window) ||
                Notification.permission !== "granted"
            ) {
                if (active) setEnabled(false)
                return
            }

            try {
                const sub = await getCurrentPushSubscription()
                if (sub) {
                    if (active) setEnabled(true)
                } else {
                    // Permission is already "granted" on iOS/browser, so re-create & save the subscription silently
                    await enablePushNotifications(user?.id)
                    if (active) setEnabled(true)
                }
            } catch (err) {
                console.error("Push sync error:", err)
                if (active) setEnabled(false)
            }
        }

        syncSubscription()
        return () => {
            active = false
        }
    }, [user?.id])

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
        <SettingsSection title="Notifications">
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
        </SettingsSection>
    )
}