import { activities, HABIT_ICONS, sports, food, art, financial, miscellaneous, type HabitIcon } from "@/lib"
import { cn } from "cn"

interface IconSectionProps {
    title: string
    icons: HabitIcon[]
    icon: HabitIcon
    setIcon: (icon: HabitIcon) => void
}

const IconSection = ({ title, icons, icon, setIcon }: IconSectionProps) => (
    <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{title}</p>
        <div className="grid grid-cols-8 gap-2">
            {icons.map((key) => {
                const Icon = HABIT_ICONS[key]
                return (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setIcon(key as HabitIcon)}
                        className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
                            icon == key
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-muted-foreground hover:bg-muted"
                        )}
                    >
                        <Icon className="h-4 w-4" />
                    </button>
                )
            })}
        </div>
    </div>
)

interface IconSelectorProps {
    icon: HabitIcon
    setIcon: (icon: HabitIcon) => void
}

export function IconSelector({ icon, setIcon }: IconSelectorProps) {
    return <>
        <IconSection
            title="Activities"
            icons={activities}
            icon={icon}
            setIcon={setIcon}
        />
        <IconSection
            title="Sports"
            icons={sports}
            icon={icon}
            setIcon={setIcon}
        />
        <IconSection
            title="Food & Beverages"
            icons={food}
            icon={icon}
            setIcon={setIcon}
        />
        <IconSection
            title="Art"
            icons={art}
            icon={icon}
            setIcon={setIcon}
        />
        <IconSection
            title="Financial"
            icons={financial}
            icon={icon}
            setIcon={setIcon}
        />
        <IconSection
            title="Miscellaneous"
            icons={miscellaneous}
            icon={icon}
            setIcon={setIcon}
        />
    </>
}