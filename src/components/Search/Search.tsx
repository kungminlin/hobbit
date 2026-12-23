import { useState, useMemo } from "react"
import { SearchBar } from "./SearchBar"
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer"
import { match } from "ts-pattern"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyContainer } from "../Empty"
import { SearchExclamationPoint } from "lucide-react"

interface SearchProps<T> {
    open: boolean
    title: string
    items: T[]
    isLoading: boolean
    resultsRef?: React.RefObject<HTMLDivElement | null>
    emptyQueryState?: React.ReactNode
    emptyResultsState?: React.ReactNode

    onOpenChange: (open: boolean) => void
    onQueryChange: (query: string) => void
    renderItem: (item: T) => React.ReactNode
}

export function Search<T>({
    open,
    title,
    items,
    isLoading,
    resultsRef,
    onOpenChange,
    onQueryChange,
    renderItem,
    emptyQueryState,
    emptyResultsState
}: SearchProps<T>) {
    const [query, setQuery] = useState("")

    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerContent className="mx-auto h-[92dvh] max-h-[92dvh] max-w-md">
                <DrawerHeader className="pb-2 text-left space-y-2">
                    <DrawerTitle>{title}</DrawerTitle>
                    <SearchBar query={query} onQueryChange={(q) => {
                        setQuery(q)
                        onQueryChange(q)
                    }} />
                </DrawerHeader>

                <div className="flex-1 overflow-y-auto p-4">
                    {match({ isLoading, query, items })
                        .with({ isLoading: true }, () => (
                            <ul className="space-y-2">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center justify-between rounded-md px-3 py-2.5"
                                    >
                                        <Skeleton className="h-4 w-40" />
                                        <Skeleton className="h-3 w-16" />
                                    </li>
                                ))}
                            </ul>
                        ))
                        .with({ isLoading: false, query: "" }, () => (
                            emptyQueryState ?? null
                        ))
                        .with({ isLoading: false, items: [] }, () => (
                            emptyResultsState ?? null
                        ))
                        .otherwise(() => (
                            <div ref={resultsRef} className="space-y-1">
                                {items.map(renderItem)}
                            </div>
                        ))
                    }
                </div>
            </DrawerContent>
        </Drawer>
    )
}
