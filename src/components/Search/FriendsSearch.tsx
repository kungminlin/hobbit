import { useFriends, useFriendSearch, useIntersectionObserver } from "@/hooks/"
import { useEffect, useState } from "react"
import { Search } from "./Search"
import type { FriendshipStatus } from "@/domain"
import { SearchExclamationPoint, UserSearch } from "lucide-react"
import { EmptyContainer } from "../Empty"

interface FriendsSearchItemProps {
    userId: string,
    username: string | null,
    displayName: string | null,
    avatarUrl: string | null,
    friendshipStatus: FriendshipStatus | null
}

function FriendsSearchItem({ userId, username, displayName, avatarUrl, friendshipStatus }: FriendsSearchItemProps) {

    return (
        <div className="flex flex-row items-center">
            <img src={avatarUrl ?? "/default-avatar.png"} alt={displayName} />
            <p>{displayName}</p>
            <p>@{username}</p>
        </div>
    )
}

interface FriendsSearchProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function FriendsSearch({ open, onOpenChange }: FriendsSearchProps) {
    const [rawInput, setRawInput] = useState("")
    const [debouncedQuery, setDebouncedQuery] = useState("")

    // Debounce typing by 300ms so we don't query on every keystroke
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(rawInput), 300)
        return () => clearTimeout(timer)
    }, [rawInput])

    const {
        data,
        isLoading,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useFriendSearch(debouncedQuery)

    // Automatically triggers fetchNextPage when scrolling near the bottom
    const sentinelRef = useIntersectionObserver(
        () => fetchNextPage(),
        Boolean(hasNextPage) && !isFetchingNextPage
    )

    return <Search
        open={open}
        title="Find Friends"
        items={data?.pages.flat() ?? []}
        isLoading={isLoading}
        resultsRef={sentinelRef}
        onOpenChange={onOpenChange}
        onQueryChange={setRawInput}
        renderItem={(item) => (
            <FriendsSearchItem
                key={item.id}
                userId={item.id}
                username={item.username}
                displayName={item.display_name}
                avatarUrl={item.avatar_url}
                friendshipStatus={item.friendship_status}
            />
        )}
        emptyQueryState={
            <EmptyContainer
                title="Find Friends"
                description="Enter your friend's username or name to get started."
            >
                <UserSearch className="w-16 h-16" />
            </EmptyContainer>
        }
        emptyResultsState={
            <EmptyContainer
                title="No friends found."
                description="Try searching by the person's username or name."
            >
                <SearchExclamationPoint className="w-16 h-16" />
            </EmptyContainer>
        }
    />
}