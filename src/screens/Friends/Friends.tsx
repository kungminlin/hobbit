import { EmptyFriends } from "@/components/Empty";
import { TopBar, TopBarButton } from "@/components/TopBar";
import { Search } from "lucide-react";
import { FriendsSearch } from "@/components/Search";
import { useState } from "react";

export function Friends() {
    const [searchOpen, setSearchOpen] = useState(false)

    return (
        <>
            <TopBar>
                <div className="flex-1" />
                <TopBarButton Icon={Search} onClick={() => setSearchOpen(true)} />
            </TopBar>
            <div className="flex-1 p-4 w-full h-full flex flex-col gap-4 pb-[calc(7rem+env(safe-area-inset-bottom))]">
                <EmptyFriends />
            </div>
            <FriendsSearch open={searchOpen} onOpenChange={setSearchOpen} />
        </>
    )
}