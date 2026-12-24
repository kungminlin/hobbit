import { useHabits } from "@/hooks"
import { Card } from "./Card"
import type { HydratedHabit } from "@/domain"
import { EmptyHabits } from "@/components/Empty"

interface GridProps {
    onHabitSelected: (habit: HydratedHabit) => void
}

export function Grid({ onHabitSelected }: GridProps) {
    const { habits } = useHabits()

    return (
        <div className="flex-1 p-4 w-full flex flex-col gap-4 pb-[calc(7rem+env(safe-area-inset-bottom))]">
            {habits.length === 0 && <EmptyHabits />}
            {habits.map((habit) => (
                <Card key={habit.id} habit={habit} onClick={() => onHabitSelected(habit)} />
            ))}
        </div>
    )
}
