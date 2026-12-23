import { Grid3X3, ListTodo, Calendar, Settings, Plus, type LucideIcon, Users } from "lucide-react";
import { TABS, type Tab } from "./types";
import { cn } from "cn";
import { match } from "ts-pattern";

interface ToolbarTabProps {
    Icon: LucideIcon;
    isActive: boolean;
    onClick: () => void;
}

function ToolbarTab({ Icon, isActive, onClick }: ToolbarTabProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "rounded-full p-3 transition-colors",
                isActive ? "text-primary bg-secondary" : "text-muted-foreground"
            )}
        >
            <Icon className="h-5 w-5" />
        </button>
    );
}

interface ToolbarProps {
    active: Tab;
    onChange: (tab: Tab) => void;
    onAddHabit: () => void;
}

export function Toolbar({ active, onChange, onAddHabit }: ToolbarProps) {
    return (
        <nav className="fixed w-full flex flex-col items-center bottom-0 z-30 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <div className="flex flex-row gap-3 rounded-full p-2 bg-background/50 backdrop-blur-md border-1 border-gray-100">
                {TABS.map((tab) => (
                    match(tab).with("grid", () => (
                        <ToolbarTab
                            key={tab}
                            Icon={Grid3X3}
                            isActive={active === tab}
                            onClick={() => onChange(tab)}
                        />
                    )).with("week", () => (
                        <ToolbarTab
                            key={tab}
                            Icon={ListTodo}
                            isActive={active === tab}
                            onClick={() => onChange(tab)}
                        />
                    )).with("calendar", () => (
                        <ToolbarTab
                            key={tab}
                            Icon={Calendar}
                            isActive={active === tab}
                            onClick={() => onChange(tab)}
                        />
                    )).with("friends", () => (
                        <ToolbarTab
                            key={tab}
                            Icon={Users}
                            isActive={active === tab}
                            onClick={() => onChange(tab)}
                        />
                    )).with("settings", () => (
                        <ToolbarTab
                            key={tab}
                            Icon={Settings}
                            isActive={active === tab}
                            onClick={() => onChange(tab)}
                        />
                    )).exhaustive()
                ))}
                <button
                    type="button"
                    onClick={onAddHabit}
                    className="rounded-full p-3 text-xs font-medium text-white bg-primary"

                >
                    <Plus className="h-5 w-5" />
                </button>
            </div>
        </nav>
    )
}