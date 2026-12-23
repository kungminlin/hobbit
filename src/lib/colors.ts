export const HABIT_COLORS = {
    emerald: {
        label: "Emerald",
        swatch: "bg-emerald-500",
        badge: "bg-emerald-100 text-emerald-600 dark:text-emerald-400",
        cell: "emerald-50",
        active: "emerald-600",
        card: "bg-linear-to-b from-emerald-50/50 to-background"
    },
    blue: {
        label: "Blue",
        swatch: "bg-blue-500",
        badge: "bg-blue-100 text-blue-600 dark:text-blue-400",
        cell: "blue-50",
        active: "blue-600",
        card: "bg-linear-to-b from-blue-50/50 to-background"
    },
    violet: {
        label: "Violet",
        swatch: "bg-violet-500",
        badge: "bg-violet-100 text-violet-600 dark:text-violet-400",
        cell: "violet-50",
        active: "violet-600",
        card: "bg-linear-to-b from-violet-50/50 to-background"
    },
    orange: {
        label: "Orange",
        swatch: "bg-orange-500",
        badge: "bg-orange-100 text-orange-600 dark:text-orange-400",
        cell: "orange-50",
        active: "orange-600",
        card: "bg-linear-to-b from-orange-50/50 to-background"
    },
    rose: {
        label: "Rose",
        swatch: "bg-rose-500",
        badge: "bg-rose-100 text-rose-600 dark:text-rose-400",
        cell: "rose-50",
        active: "rose-600",
        card: "bg-linear-to-b from-rose-50/50 to-background"
    },
    amber: {
        label: "Amber",
        swatch: "bg-amber-500",
        badge: "bg-amber-100 text-amber-600 dark:text-amber-400",
        cell: "amber-50",
        active: "amber-600",
        card: "bg-linear-to-b from-amber-50/50 to-background"
    },
    cyan: {
        label: "Cyan",
        swatch: "bg-cyan-500",
        badge: "bg-cyan-100 text-cyan-600 dark:text-cyan-400",
        cell: "cyan-50",
        active: "cyan-600",
        card: "bg-linear-to-b from-cyan-50/50 to-background"
    },
    pink: {
        label: "Pink",
        swatch: "bg-pink-500",
        badge: "bg-pink-100 text-pink-600 dark:text-pink-400",
        cell: "pink-50",
        active: "pink-600",
        card: "bg-linear-to-b from-pink-50/50 to-background"
    },
} as const

export type HabitColor = keyof typeof HABIT_COLORS

export function getHabitColor(color: HabitColor) {
    return HABIT_COLORS[color]
}