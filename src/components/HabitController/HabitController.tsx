
import type { HydratedHabit } from "@/domain"
import { match } from "ts-pattern"
import { BinaryController } from "./BinaryController"
import { QuantityController } from "./QuantityController"

interface HabitControllerProps {
    habit: HydratedHabit
}

export function HabitController({ habit }: HabitControllerProps) {
    return match(habit)
        .with({ tracking_type: "binary" }, () => <BinaryController habit={habit} />)
        .otherwise((t) => <QuantityController habit={habit} goal={t.tracking_goal} onOverflow={() => { }} />)
}