export type OnboardingStage = "username" | "display_name"

export const ONBOARDING_FLOW: Record<OnboardingStage, { prev: OnboardingStage | null, next: OnboardingStage | null }> = {
    "username": { prev: null, next: "display_name" },
    "display_name": { prev: "username", next: null }
}