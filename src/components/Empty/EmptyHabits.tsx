import { Sparkles } from "lucide-react";
import { EmptyContainer } from "./EmptyContainer";

export function EmptyHabits() {
    return (
        <EmptyContainer
            title="No habits found."
            description="You haven't created any habits yet. Tap on '+' below to add a new habit!"
        >
            <Sparkles className="w-16 h-16" />
        </EmptyContainer>
    )
}