export const MAIN_GOALS = [
  "playlist_adds",
  "blog_coverage",
  "radio_play",
  "social_growth",
  "more_streams",
] as const;

export const BUDGET_BANDS = ["none", "small", "medium", "large"] as const;
export const RELEASE_TYPES = ["single", "ep", "album"] as const;
export const RELEASE_STATUSES = ["draft", "scheduled", "released"] as const;
export const CLIP_STATUSES = ["queued", "processing", "ready", "failed"] as const;
export const CAMPAIGN_STATUSES = [
  "draft",
  "researching",
  "drafting",
  "active",
  "completed",
] as const;
export const TARGET_TYPES = ["blog", "curator", "radio", "creator", "community", "label"] as const;
export const TARGET_STATUSES = [
  "researched",
  "drafted",
  "approved",
  "sent",
  "followed_up",
  "replied",
  "won",
  "declined",
  "no_response",
] as const;
export const PITCH_STATUSES = ["draft", "flagged", "approved", "rejected", "sent"] as const;
export const FOLLOW_UP_STATUSES = [
  "scheduled",
  "drafted",
  "approved",
  "sent",
  "cancelled",
] as const;
export const TARGET_EVENT_TYPES = ["sent", "follow_up_sent", "reply", "declined", "note"] as const;
export const WIN_TYPES = ["coverage", "playlist_add", "radio_play", "interview", "other"] as const;
export const AGENT_RUN_TYPES = ["research", "drafting", "summary"] as const;
export const AGENT_RUN_STATUSES = ["queued", "running", "succeeded", "failed"] as const;
export const METRIC_SOURCES = ["manual", "connected"] as const;
export const EMAIL_PROVIDERS = ["gmail"] as const;
export const EMAIL_CONNECTION_STATUSES = ["active", "revoked", "error"] as const;

export type MainGoal = (typeof MAIN_GOALS)[number];
export type BudgetBand = (typeof BUDGET_BANDS)[number];