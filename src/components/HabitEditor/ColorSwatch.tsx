import { HABIT_COLORS, type HabitColor } from "@/lib"
import { cn } from "cn"
import { Check } from "lucide-react"

interface ColorSwatchProps {
    color: HabitColor
    setColor: (color: HabitColor) => void
}

export function ColorSwatch({ color, setColor }: ColorSwatchProps) {
    return (<div className="flex flex-wrap gap-2.5">
        {Object.entries(HABIT_COLORS).map(([c, { label, swatch }]) => {
            const isSelected = c == color
            return (
                <button
                    key={c}
                    type="button"
                    aria-label={label}
                    onClick={() => setColor(c as HabitColor)}
                    className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform",
                        swatch,
                        isSelected
                            ? "scale-110 ring-2 ring-ring ring-offset-2 ring-offset-background"
                            : "opacity-80 hover:opacity-100"
                    )}
                >
                    {isSelected && <Check className="h-4 w-4 stroke-[3]" />}
                </button>
            )
        })}
    </div>)
}