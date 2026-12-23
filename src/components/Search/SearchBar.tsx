import { Search, X } from "lucide-react"

interface SearchBarProps {
    query: string
    onQueryChange: (query: string) => void
}

export function SearchBar({ query, onQueryChange }: SearchBarProps) {
    return (
        <div className="flex flex-row items-center rounded-xl border gap-3 p-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
                autoFocus
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Type to search..."
                className="text-base outline-none flex-1"
            />
            {query && (
                <button
                    onClick={() => onQueryChange("")}
                    className="text-muted-foreground"
                >
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    )
}