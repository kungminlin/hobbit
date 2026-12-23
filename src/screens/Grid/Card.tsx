import type { HabitColor } from "@/lib";
import { getDateKey, getHabitColor, HABIT_ICONS } from "@/lib";
import type { LucideIcon } from "lucide-react"
import { CircleCheck } from "lucide-react"
import { cn } from "cn";
import { Heatmap } from "@/components/Heatmap";
import type { HydratedHabit } from "@/domain";

interface CardHeaderProps {
    Icon: LucideIcon;
    color: HabitColor;
    name: string;
    checked: boolean;
    onCheckChange: (checked: boolean) => void;
}

const Header = ({ Icon, color, name, checked, onCheckChange }: CardHeaderProps) => (
    <div className="flex flex-row items-center gap-4">
        <div className={cn("p-2 rounded-xl", getHabitColor(color).badge)}>
            <Icon />
        </div>
        <p className="flex-1">{name}</p>
        <div
            onClick={(e) => {
                e.stopPropagation()
                onCheckChange(!checked)
            }}
            style={{ backgroundColor: checked ? `var(--color-${getHabitColor(color).active})` : undefined }}
            className="p-2 rounded-xl border-1 border-gray-200 transition-color duration-300"
        >
            <CircleCheck className={cn("transition-color duration-300", checked ? "text-secondary" : "text-primary")} />
        </div>
    </div>
)

export interface CardProps {
    habit: HydratedHabit;
    onClick: () => void;
    onCheckChange: (checked: boolean) => void;
}

export const Card = ({ habit, onClick, onCheckChange }: CardProps) => {
    const completions = habit.my_logs.reduce((acc, log) => {
        acc[log.logged_at] = { value: log.value, goal: habit.tracking_goal ?? 1 }
        return acc
    }, {} as Record<string, { value: number; goal: number }>)

    return (
        <div onClick={onClick} className={cn("p-4 shadow-lg rounded-2xl border-1 border-gray-100 bg-white", getHabitColor(habit.color).card)}>
            <Header Icon={HABIT_ICONS[habit.icon]} color={habit.color} name={habit.name} checked={habit.today_logs.length > 0} onCheckChange={onCheckChange} />
            <span className="h-2 block" />
            <Heatmap color={habit.color} completions={completions} />
        </div>
    )
}