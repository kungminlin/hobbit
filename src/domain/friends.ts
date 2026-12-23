import z from "zod"
import { friendshipStatusSchema, profileSchema } from "./profile"

export const friendshipSchema = z.object({
    requester_id: z.string(),
    addressee_id: z.string(),
    status: friendshipStatusSchema,
    created_at: z.coerce.date(),
    updated_at: z.coerce.date(),
    requester: profileSchema.nullable(),
    addressee: profileSchema.nullable(),
})


export type Friendship = z.infer<typeof friendshipSchema>