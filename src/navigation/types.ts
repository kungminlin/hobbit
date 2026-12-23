export const TABS = ["grid", "week", "calendar", "friends", "settings"] as const;

export type Tab = (typeof TABS)[number];
