interface EmptyContainerProps {
    children: React.ReactNode
    title: string
    description: string
}

export const EmptyContainer = ({ children, title, description }: EmptyContainerProps) => {
    return (
        <div className="w-full h-full flex flex-col flex-1 items-center justify-center gap-4 text-muted-foreground px-6 text-center">
            {children}
            <p className="font-bold">{title}</p>
            <p className="text-sm">{description}</p>
        </div>
    )
}