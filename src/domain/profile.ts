import z from "zod"

export const friendshipStatusSchema = z.enum(["pending", "accepted"])

export const profileSchema = z.object({
    id: z.string(),
    display_name: z.string().nullable(),
    username: z.string().nullable(),
    bio: z.string().nullable(),
    avatar_url: z.string().nullable(),
    friendship_status: friendshipStatusSchema.optional().nullable().default(null)
})

export type Profile = z.infer<typeof profileSchema>

export type FriendshipStatus = z.infer<typeof friendshipStatusSchema>