import { EmptyContainer } from "./EmptyContainer";
import { UserSearch } from "lucide-react";

export function EmptyFriends() {
    return (
        <EmptyContainer
            title="No friends found."
            description="You haven't added any friends yet. Start connecting with others to build good habits together!"
        >
            <UserSearch className="w-16 h-16" />
        </EmptyContainer>
    )
}