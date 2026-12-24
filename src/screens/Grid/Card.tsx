import { getHabitColor, HABIT_ICONS } from "@/lib";
import { cn } from "cn";
import { Heatmap } from "@/components/Heatmap";
import type { HydratedHabit } from "@/domain";
import { HabitController } from "@/components/HabitController";

interface CardHeaderProps {
    habit: HydratedHabit
}

const Header = ({ habit }: CardHeaderProps) => {
    const Icon = HABIT_ICONS[habit.icon]

    return (<div className="flex flex-row items-center gap-4">
        <div className={cn("p-2 rounded-xl", getHabitColor(habit.color).badge)}>
            <Icon />
        </div>
        <p className="flex-1">{habit.name}</p>
        <HabitController habit={habit} />
    </div>
    )
}

interface CardProps {
    habit: HydratedHabit;
    onClick: () => void;
}

export const Card = ({ habit, onClick }: CardProps) => {
    const completions = habit.my_logs.reduce((acc, log) => {
        acc[log.logged_at] = { value: log.value, goal: habit.tracking_goal ?? 1 }
        return acc
    }, {} as Record<string, { value: number; goal: number }>)

    return (
        <div onClick={onClick} className={cn("p-4 shadow-lg rounded-2xl border-1 border-gray-100 bg-white", getHabitColor(habit.color).card)}>
            <Header habit={habit} />
            <span className="h-2 block" />
            <Heatmap color={habit.color} completions={completions} />
        </div>
    )
}