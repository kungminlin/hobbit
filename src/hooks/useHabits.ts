import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format, subWeeks } from "date-fns"
import { z } from "zod"
import { supabase } from "@/lib/supabase"
import {
    hydratedHabitSchema,
    type HabitDraft,
    type HydratedHabit,
} from "@/domain"
import { useAuth } from "@/auth"

export function useHabits() {
    const queryClient = useQueryClient()
    const { user } = useAuth()
    const todayKey = format(new Date(), "yyyy-MM-dd")
    const cutoffDate = format(subWeeks(new Date(), 20), "yyyy-MM-dd")
    const queryKey = ["habits", user?.id]

    // 1. Fetch & validate hydrated habits
    const { data: habits = [], isLoading } = useQuery({
        queryKey,
        enabled: Boolean(user?.id),
        queryFn: async (): Promise<HydratedHabit[]> => {
            const { data, error } = await supabase
                .from("habits")
                .select(`
    *,
    my_membership:habit_members!inner ( user_id ),
    habit_members (
      profiles ( id, display_name, username, bio, avatar_url )
    ),
    my_logs:habit_logs (
      logged_at,
      value
    ),
    today_logs:habit_logs (
      user_id,
      value
    )
  `)
                .eq("my_membership.user_id", user?.id!)
                .eq("my_logs.user_id", user?.id!)
                .gte("my_logs.logged_at", cutoffDate)
                .eq("today_logs.logged_at", todayKey)
                .order("created_at", { ascending: true })


            if (error) throw error

            return z.array(hydratedHabitSchema).parse(data ?? [])
        },
    })

    // 2. Create or Update habit (explicit insert vs update to satisfy RLS)
    const saveHabitMutation = useMutation({
        mutationFn: async ({
            payload,
            habitId,
        }: {
            payload: HabitDraft
            habitId?: string
        }) => {
            if (!user?.id) throw new Error("Not authenticated")

            if (habitId) {
                const { error } = await supabase
                    .from("habits")
                    .update(payload)
                    .eq("id", habitId)
                if (error) throw error
            } else {
                const { error } = await supabase.from("habits").insert({
                    ...payload,
                    creator: user?.id
                })
                if (error) throw error
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey })
        },
    })

    // 3. Optimistic check-off / increment mutation for today
    const logMutation = useMutation({
        mutationFn: async ({
            habitId,
            nextVal,
        }: {
            habitId: string
            nextVal: number
        }) => {
            if (!user?.id) return

            if (nextVal === 0) {
                const { error } = await supabase
                    .from("habit_logs")
                    .delete()
                    .match({ habit_id: habitId, user_id: user?.id, logged_at: todayKey })
                if (error) throw error
            } else {
                const { error } = await supabase.from("habit_logs").upsert(
                    {
                        habit_id: habitId,
                        user_id: user?.id,
                        logged_at: todayKey,
                        value: nextVal,
                    },
                    { onConflict: "habit_id,user_id,logged_at" }
                )
                if (error) throw error
            }
        },
        onMutate: async ({ habitId, nextVal }) => {
            await queryClient.cancelQueries({ queryKey })
            const previous = queryClient.getQueryData<HydratedHabit[]>(queryKey)

            queryClient.setQueryData<HydratedHabit[]>(queryKey, (old = []) =>
                old.map((h) => {
                    if (h.id !== habitId) return h

                    const filteredMyLogs = h.my_logs.filter((l) => l.logged_at !== todayKey)
                    const nextMyLogs =
                        nextVal > 0
                            ? [...filteredMyLogs, { logged_at: todayKey, value: nextVal }]
                            : filteredMyLogs

                    const filteredTodayLogs = h.today_logs.filter(
                        (l) => l.user_id !== user?.id
                    )
                    const nextTodayLogs =
                        nextVal > 0
                            ? [...filteredTodayLogs, { user_id: user?.id!, value: nextVal }]
                            : filteredTodayLogs

                    return {
                        ...h,
                        my_logs: nextMyLogs,
                        today_logs: nextTodayLogs,
                    }
                })
            )

            return { previous }
        },
        onError: (_err, _vars, context) => {
            if (context?.previous) {
                queryClient.setQueryData(queryKey, context.previous)
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey })
        },
    })

    // 4. Optimistic delete mutation
    const deleteMutation = useMutation({
        mutationFn: async (habitId: string) => {
            const { error } = await supabase.from("habits").delete().eq("id", habitId)
            if (error) throw error
        },
        onMutate: async (habitId) => {
            await queryClient.cancelQueries({ queryKey })
            const previous = queryClient.getQueryData<HydratedHabit[]>(queryKey)
            queryClient.setQueryData<HydratedHabit[]>(queryKey, (old = []) =>
                old.filter((h) => h.id !== habitId)
            )
            return { previous }
        },
        onError: (_err, _id, context) => {
            if (context?.previous) {
                queryClient.setQueryData(queryKey, context.previous)
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey })
        },
    })

    const logToday = (habitId: string) => {
        const currentHabits = queryClient.getQueryData<HydratedHabit[]>(queryKey) ?? habits
        const habit = currentHabits.find((h) => h.id === habitId)
        if (!habit) return

        const currentVal =
            habit.my_logs.find((l) => l.logged_at === todayKey)?.value ?? 0
        const goal = habit.tracking_goal ?? 1

        const nextVal =
            habit.tracking_type === "binary"
                ? currentVal >= 1
                    ? 0
                    : 1
                : currentVal >= goal
                    ? 0
                    : currentVal + 1

        logMutation.mutate({ habitId, nextVal })
    }

    return {
        habits,
        isLoading,
        saveHabit: saveHabitMutation.mutateAsync,
        logToday,
        deleteHabit: (habitId: string) => deleteMutation.mutate(habitId),
    }
}
