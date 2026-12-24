interface SettingsSectionProps {
    title: string
    children: React.ReactNode
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
    return (
        <section className="space-y-2">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {title}
            </h2>

            <div className="space-y-2 rounded-2xl border bg-card p-4 shadow-xs">
                {children}
            </div>
        </section>
    )
}