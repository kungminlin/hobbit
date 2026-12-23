
interface TopBarProps {
    children: React.ReactNode
}

export function TopBar({ children }: TopBarProps) {
    return (
        <div className="fixed w-full flex flex-row items-center top-0 z-30 p-4 gap-2">
            {children}
        </div>
    )
}