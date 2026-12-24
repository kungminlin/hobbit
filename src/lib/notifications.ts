import { supabase } from "@/lib/supabase"

function urlBase64ToUint8Array(base64String: string) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")
    const rawData = atob(base64)
    return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        return null
    }
    const registrations = await navigator.serviceWorker.getRegistrations()
    const activeReg = registrations[0]
    if (!activeReg) return null

    return activeReg.pushManager.getSubscription()
}


export async function enablePushNotifications(
    userId: string
): Promise<PushSubscription> {
    if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
    ) {
        throw new Error(
            "Push notifications require installing Hobbit to your Home Screen."
        )
    }

    const permission = await Notification.requestPermission()
    if (permission !== "granted") {
        throw new Error(
            permission === "denied"
                ? "Notifications are blocked. Enable them in your device Settings → Notifications → Hobbit."
                : "Notification permission was dismissed."
        )
    }

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
    if (!vapidPublicKey) {
        throw new Error("Missing VITE_VAPID_PUBLIC_KEY environment variable.")
    }

    const registration = await navigator.serviceWorker.ready
    const existingSub = await registration.pushManager.getSubscription()
    const subscription =
        existingSub ??
        (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        }))

    const json = subscription.toJSON()
    if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error("Invalid push subscription returned by browser.")
    }

    const { error } = await supabase.from("push_subscriptions").upsert(
        {
            user_id: userId,
            endpoint: json.endpoint,
            p256dh: json.keys.p256dh,
            auth: json.keys.auth,
        },
        { onConflict: "endpoint" }
    )

    if (error) throw error
    return subscription
}

export async function disablePushNotifications(): Promise<void> {
    const subscription = await getCurrentPushSubscription()
    if (!subscription) return

    const { error } = await supabase
        .from("push_subscriptions")
        .delete()
        .eq("endpoint", subscription.endpoint)

    if (error) throw error
    await subscription.unsubscribe()
}