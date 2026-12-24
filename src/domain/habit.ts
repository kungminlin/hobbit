import type { Day } from "date-fns"
import { z } from "zod"
import { HABIT_ICONS, HABIT_COLORS, type HabitIcon, type HabitColor } from "@/lib"

const daySchema = z.number().int().min(0).max(6) as z.ZodType<Day>

const iconSchema = z.enum(Object.keys(HABIT_ICONS)) as z.ZodType<HabitIcon>

const colorSchema = z.enum(Object.keys(HABIT_COLORS)) as z.ZodType<HabitColor>

const habitBaseSchema = z.object({
    name: z.string().nonempty("Name is required"),
    description: z.string().nullable(),
    icon: iconSchema,
    color: colorSchema,
    type: z.enum(["positive", "negative"]),
    privacy: z.enum(["public", "friends", "private"])
})

const cadenceSchema = z.discriminatedUnion("cadence_type", [
    z.object({
        cadence_type: z.literal("daily"),
        cadence_days: z.null(),
        cadence_interval: z.null(),
        cadence_times: z.null(),
    }),
    z.object({
        cadence_type: z.literal("days-of-week"),
        cadence_days: z.array(daySchema),
        cadence_interval: z.null(),
        cadence_times: z.null(),
    }),
    z.object({
        cadence_type: z.literal("day-interval"),
        cadence_days: z.null(),
        cadence_interval: z.number().int().positive(),
        cadence_times: z.null(),
    }),
    z.object({
        cadence_type: z.literal("times-per-week"),
        cadence_days: z.null(),
        cadence_interval: z.null(),
        cadence_times: z.number().int().positive(),
    }),
    z.object({
        cadence_type: z.literal("times-per-month"),
        cadence_days: z.null(),
        cadence_interval: z.null(),
        cadence_times: z.number().int().positive(),
    }),
])

const trackingSchema = z.discriminatedUnion("tracking_type", [
    z.object({
        tracking_type: z.literal("binary"),
        tracking_goal: z.null(),
        tracking_unit: z.null(),
    }),
    z.object({
        tracking_type: z.literal("count"),
        tracking_goal: z.coerce.number().int().positive(),
        tracking_unit: z.null(),
    }),
    z.object({
        tracking_type: z.literal("quantity"),
        tracking_goal: z.coerce.number().positive(),
        tracking_unit: z.string().nonempty(),
    }),
])

export const habitDraftSchema = habitBaseSchema
    .and(cadenceSchema)
    .and(trackingSchema)

export const habitSchema = habitDraftSchema
    .and(z.object({
        id: z.string(),
        creator: z.string(),
        created_at: z.coerce.date(),
        updated_at: z.coerce.date(),
    }))

export type Cadence = z.infer<typeof cadenceSchema>

export type Tracking = z.infer<typeof trackingSchema>

export type HabitDraft = z.infer<typeof habitDraftSchema>

export type Habit = z.infer<typeof habitSchema>
