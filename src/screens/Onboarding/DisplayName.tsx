import { Eye } from "lucide-react";
import { OnboardingHeader } from "./OnboardingHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";

interface DisplayNameProps {
    displayName: string
    onDisplayNameChange: (value: string) => void
    onProceedableChange: (value: boolean) => void
}

export function DisplayName({ displayName, onDisplayNameChange, onProceedableChange }: DisplayNameProps) {
    useEffect(() => {
        onProceedableChange(displayName.length > 0)
    }, [displayName])

    return (
        <div className="space-y-4">
            <OnboardingHeader
                Icon={Eye}
                title="Choose your display name"
                subtitle="Pick a name you would like others to see."
            />
            <div className="space-y-2">
                <Label htmlFor="display_name">Display Name</Label>
                <Input
                    id="display_name"
                    type="text"
                    required
                    autoFocus
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Leo"
                    value={displayName}
                    onChange={(e) => onDisplayNameChange(e.target.value)}
                    className="h-11 text-base"
                />
            </div>
        </div>
    )
}