import { useState } from "react"
import { habitDraftSchema, type Habit, type HabitDraft } from "@/domain"
import { useHabits } from "@/hooks"
import {
    Drawer,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"
import { HABIT_COLORS, HABIT_ICONS } from "@/lib"
import { cn } from "cn"
import { ColorSwatch } from "./ColorSwatch"
import { IconSelector } from "./IconSelector"
import { CadenceEditor } from "./CadenceEditor"
import { TrackingEditor } from "./TrackingEditor"
import { Button } from "@/components/ui/button"

const DEFAULT_FORM: HabitDraft = {
    name: "",
    description: null,
    icon: "flame",
    color: "emerald",
    type: "positive",
    privacy: "friends",
    cadence_type: "daily",
    cadence_days: null,
    cadence_interval: null,
    cadence_times: null,
    tracking_type: "binary",
    tracking_goal: null,
    tracking_unit: null,
}

interface HabitEditorProps {
    open: boolean
    editing: Habit | null
    onOpenChange: (open: boolean) => void
    onCreated: () => void
}

export function HabitEditor({
    open,
    editing = null,
    onOpenChange,
    onCreated = () => { },
}: HabitEditorProps) {
    const { saveHabit } = useHabits()
    const [form, setForm] = useState<HabitDraft>(editing ?? DEFAULT_FORM)

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const Preview = HABIT_ICONS[form.icon]

    const resetForm = () => setForm(DEFAULT_FORM)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        setSaving(true)
        setError(null)

        if (editing == null) {
            await saveHabit({ payload: form })
        } else {
            await saveHabit({ payload: form, habitId: editing.id })
        }

        setSaving(false)
        resetForm()
        onOpenChange(false)
        onCreated()
    }

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="mx-auto max-h-[92dvh] max-w-md">
                <DrawerHeader className="pb-2 text-left">
                    <DrawerTitle>{editing ? "Edit Habit" : "New Habit"}</DrawerTitle>
                </DrawerHeader>

                <form
                    id="create-habit-form"
                    onSubmit={handleSubmit}
                    className="space-y-8 overflow-y-auto px-4 pb-4"
                >
                    <div className="w-full my-4 flex flex-col items-center">
                        <div
                            className={cn("rounded-xl p-4 shadow-md", HABIT_COLORS[form.color].badge)}>
                            <Preview className="h-8 w-8" />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="habit-name">Name</Label>
                        <Input
                            id="habit-name"
                            required
                            placeholder="e.g. Morning Run, Lift Weights"
                            value={form.name}
                            onChange={(e) => setForm((prev => ({ ...prev, name: e.target.value })))}
                            className="h-11 text-base"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="habit-desc">Description (optional)</Label>
                        <Input
                            id="habit-desc"
                            placeholder="Why this habit matters..."
                            value={form.description ?? ""}
                            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                            className="h-10 text-base"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Color</Label>
                        <ColorSwatch color={form.color} setColor={(color) => setForm((prev) => ({ ...prev, color }))} />
                    </div>

                    <div className="space-y-2">
                        <Label>Icon</Label>
                        <IconSelector
                            icon={form.icon}
                            setIcon={(icon) => setForm((prev) => ({ ...prev, icon }))}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label>Type</Label>
                            <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
                                {(["positive", "negative"] as const).map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setForm((prev) => ({ ...prev, type: t }))}
                                        className={cn(
                                            "rounded-md py-1.5 text-xs font-medium capitalize transition-all",
                                            form.type === t
                                                ? "bg-background text-foreground shadow-xs"
                                                : "text-muted-foreground"
                                        )}
                                    >
                                        {t === "positive" ? "Build" : "Quit"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="privacy-select">Visibility</Label>
                            <select
                                id="privacy-select"
                                value={form.privacy}
                                onChange={(e) => setForm((prev) => ({ ...prev, privacy: e.target.value as typeof form.privacy }))}
                                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-base text-foreground"
                            >
                                <option value="friends">Friends</option>
                                <option value="public">Public</option>
                                <option value="private">Private</option>
                            </select>
                        </div>
                    </div>

                    <CadenceEditor
                        cadence={form}
                        setCadence={(cadence) => setForm((prev) => ({ ...prev, ...cadence }))}
                    />

                    <TrackingEditor
                        tracking={form}
                        setTracking={(tracking) => setForm((prev) => ({ ...prev, ...tracking }))}
                    />

                    {error && <p className="text-xs text-destructive">{error}</p>}
                </form>

                <DrawerFooter className="border-t pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    <Button
                        type="submit"
                        form="create-habit-form"
                        className="rounded-full h-11 w-full"
                        disabled={saving || !habitDraftSchema.safeParse(form).success}
                    >
                        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {editing ? "Update Habit" : "Create Habit"}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    )
}
