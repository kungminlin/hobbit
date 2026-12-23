import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { supabase } from "@/lib/supabase"
import {
    friendshipSchema,
    profileSchema,
    type Friendship,
    type Profile,
} from "@/domain"
import { useAuth } from "@/auth"

const PAGE_SIZE = 15

function escapeLike(input: string) {
    return input.replace(/[\\%_]/g, "\\$&")
}

// function useFriends() {
//     const queryClient = useQueryClient()
//     const { user } = useAuth()
//     const friendsQueryKey = ["friends", user?.id]

//     const { data: friendships = [], isLoading } = useQuery({
//         queryKey: friendsQueryKey,
//         enabled: Boolean(user?.id),
//         queryFn: async (): Promise<Friendship[]> => {
//             const { data, error } = await supabase
//                 .from("friendships")
//                 .select(`
//           requester_id,
//           addressee_id,
//           status,
//           created_at,
//           requester:profiles!friendships_requester_id_fkey ( id, username, display_name, avatar_url ),
//           addressee:profiles!friendships_addressee_id_fkey ( id, username, display_name, avatar_url )
//         `)
//                 .or(`requester_id.eq.${user?.id},addressee_id.eq.${user?.id}`)
//                 .order("created_at", { ascending: false })

//             if (error) throw error
//             return z.array(friendshipSchema).parse(data ?? [])
//         },
//     })

//     const friends = friendships.filter((f) => f.status === "accepted")
//     const incomingRequests = friendships.filter(
//         (f) => f.status === "pending" && f.addressee_id === user?.id
//     )
//     const outgoingRequests = friendships.filter(
//         (f) => f.status === "pending" && f.requester_id === user?.id
//     )

//     const sendRequestMutation = useMutation({
//         mutationFn: async (targetUserId: string) => {
//             if (!user?.id) throw new Error("Not authenticated")
//             const { error } = await supabase.from("friendships").insert({
//                 requester_id: user?.id,
//                 addressee_id: targetUserId,
//                 status: "pending",
//             })
//             if (error) throw error
//         },
//         onSuccess: () => {
//             queryClient.invalidateQueries({ queryKey: friendsQueryKey })
//         },
//     })

//     const acceptRequestMutation = useMutation({
//         mutationFn: async (requesterId: string) => {
//             if (!user?.id) throw new Error("Not authenticated")
//             const { error } = await supabase
//                 .from("friendships")
//                 .update({ status: "accepted" })
//                 .match({ requester_id: requesterId, addressee_id: user?.id })
//             if (error) throw error
//         },
//         onSuccess: () => {
//             queryClient.invalidateQueries({ queryKey: friendsQueryKey })
//         },
//     })

//     const removeFriendMutation = useMutation({
//         mutationFn: async (otherUserId: string) => {
//             if (!user?.id) throw new Error("Not authenticated")
//             const { error } = await supabase
//                 .from("friendships")
//                 .delete()
//                 .or(
//                     `and(requester_id.eq.${user?.id},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${user?.id})`
//                 )
//             if (error) throw error
//         },
//         onSuccess: () => {
//             queryClient.invalidateQueries({ queryKey: friendsQueryKey })
//         },
//     })

//     return {
//         friends,
//         incomingRequests,
//         outgoingRequests,
//         isLoading,
//         sendRequest: sendRequestMutation.mutateAsync,
//         acceptRequest: acceptRequestMutation.mutateAsync,
//         removeFriend: removeFriendMutation.mutateAsync,
//     }
// }

export function useFriendSearch(
    searchTerm: string
) {
    const { user } = useAuth()

    const clean = searchTerm.trim().replace(/^@/, "")

    return useInfiniteQuery({
        queryKey: ["friend-search", user?.id, clean.toLowerCase()],
        enabled: Boolean(user?.id) && clean.length >= 2,
        initialPageParam: 0,
        staleTime: 1000 * 30,
        queryFn: async ({ pageParam }): Promise<Profile[]> => {
            const escaped = escapeLike(clean)
            const from = pageParam * PAGE_SIZE
            const to = from + PAGE_SIZE - 1

            const { data, error } = await supabase
                .from("profiles")
                .select(`
          id,
          username,
          display_name,
          bio,
          avatar_url,
          sent:friendships!friendships_requester_id_fkey ( status ),
          received:friendships!friendships_addressee_id_fkey ( status )
        `)
                .not("username", "is", null)
                .neq("id", user?.id)
                .or(`username.ilike.%${escaped}%,display_name.ilike.%${escaped}%`)
                // Deterministic ordering (with `id` tie-breaker) prevents duplicate rows across pages
                .order("username", { ascending: true })
                .order("id", { ascending: true })
                .range(from, to)

            if (error) throw error

            // const mapped = (data ?? []).map((row) => {
            //     const incoming = row.sent?.[0]
            //     const outgoing = row.received?.[0]
            //     const match = incoming ?? outgoing

            //     return {
            //         ...row,
            //         friendship_status: match?.status ?? null,
            //     }
            // })

            return z.array(profileSchema).parse(data)
        },
        getNextPageParam: (lastPage, allPages) => {
            // If fewer items returned than PAGE_SIZE, we've reached the end
            return lastPage.length === PAGE_SIZE ? allPages.length : undefined
        },
    })
}