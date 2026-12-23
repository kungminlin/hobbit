import { TopBar, TopBarButton } from "@/components/TopBar";
import { useState } from "react";
import type { HydratedHabit } from "@/domain";
import { HABIT_ICONS, HABIT_COLORS } from "@/lib";
import { cn } from "cn";
import { Trash, ChevronLeft, Edit } from "lucide-react";
import { HabitEditor } from "@/components/HabitEditor";
import { Heatmap } from "@/components/Heatmap";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useHabits } from "@/hooks";

interface HabitProps {
    habit: HydratedHabit
    onBack: () => void
}

export function Habit({ habit, onBack }: HabitProps) {
    const { deleteHabit } = useHabits()
    const [editing, setEditing] = useState(false)

    const Icon = HABIT_ICONS[habit.icon];
    const color = HABIT_COLORS[habit.color];

    const completions = habit.my_logs.reduce((acc, log) => {
        acc[log.logged_at] = { value: log.value, goal: habit.tracking_goal ?? 1 }
        return acc
    }, {} as Record<string, { value: number; goal: number }>)

    return (
        <>
            <TopBar>
                <TopBarButton Icon={ChevronLeft} onClick={onBack} />
                <div className="flex-1" />
                <TopBarButton Icon={Edit} onClick={() => setEditing(true)} />
                <Dialog>
                    <DialogTrigger render={<TopBarButton Icon={Trash} className="bg-red-700 text-white border-0" />} />
                    <DialogContent className="sm:max-w-sm">
                        <DialogHeader>
                            <DialogTitle>Delete "{habit.name}"</DialogTitle>
                            <DialogDescription>
                                Are you sure you would like to delete this habit? All data associated with it will be permanently removed. This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <DialogClose render={<Button variant="outline">Cancel</Button>} />
                            <DialogClose render={<Button onClick={() => {
                                deleteHabit(habit.id)
                                onBack()
                            }} variant="destructive">Delete</Button>} />
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </TopBar>
            <div className="pt-20 p-6 flex flex-col gap-4">
                <div className="flex flex-row items-center gap-4">
                    <div className={cn("p-4 rounded-xl", color.badge)}>
                        <Icon className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-xl font-bold">{habit.name}</p>
                        <p className="text-sm text-muted-foreground">{habit.description ?? "No Description"}</p>
                    </div>
                </div>
                <div className="rounded-2xl border-1 border-gray-100 p-4 shadow-xl">
                    <Heatmap color={habit.color} completions={completions} />
                </div>
            </div>
            <HabitEditor editing={habit} open={editing} onOpenChange={setEditing} />
        </>
    )
}