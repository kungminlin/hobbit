import type { LucideIcon } from "lucide-react"

interface OnboardingHeaderProps {
    Icon: LucideIcon
    title: string
    subtitle: string
}

export function OnboardingHeader({ Icon, title, subtitle }: OnboardingHeaderProps) {
    return (
        <div className="flex flex-col items-center space-y-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">
                {title}
            </h1>
            <p className="text-sm text-muted-foreground">
                {subtitle}
            </p>
        </div>
    )
}