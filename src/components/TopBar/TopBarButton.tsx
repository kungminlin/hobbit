import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

interface TopBarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    Icon: LucideIcon
}

export function TopBarButton({ Icon, ...props }: TopBarButtonProps) {
    return (
        <button  {...props} className={cn("rounded-full p-3 border-1 border-gray-200", props.className)}>
            <Icon className="h-4 w-4" />
        </button>
    )
}