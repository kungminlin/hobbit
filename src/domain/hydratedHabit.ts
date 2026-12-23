import z from "zod";
import { habitSchema } from "./habit";
import { profileSchema, type Profile } from "./profile";

export const hydratedHabitSchema = habitSchema
    .and(
        z.object({
            habit_members: z.array(
                z.object({
                    profiles: profileSchema.nullable(),
                })
            ),
            my_logs: z.array(
                z.object({
                    logged_at: z.string(),
                    value: z.coerce.number(),
                })
            ),
            today_logs: z.array(
                z.object({
                    user_id: z.string(),
                    value: z.coerce.number(),
                })
            ),
        })
    )
    .transform(({ habit_members, ...rest }) => ({
        ...rest,
        members: habit_members
            .map((m) => m.profiles)
            .filter((p): p is Profile => p !== null),
    }))

export type HydratedHabit = z.infer<typeof hydratedHabitSchema>

export interface Completion {
    value: number;
    goal: number;
}