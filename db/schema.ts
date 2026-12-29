import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  AGENT_RUN_STATUSES,
  AGENT_RUN_TYPES,
  BUDGET_BANDS,
  CAMPAIGN_STATUSES,
  CLIP_STATUSES,
  EMAIL_CONNECTION_STATUSES,
  EMAIL_PROVIDERS,
  FOLLOW_UP_STATUSES,
  MAIN_GOALS,
  METRIC_SOURCES,
  PITCH_STATUSES,
  RELEASE_STATUSES,
  RELEASE_TYPES,
  TARGET_EVENT_TYPES,
  TARGET_STATUSES,
  TARGET_TYPES,
  WIN_TYPES,
} from "@indie/shared";

export const mainGoalEnum = pgEnum("main_goal", MAIN_GOALS);
export const budgetBandEnum = pgEnum("budget_band", BUDGET_BANDS);
export const emailProviderEnum = pgEnum("email_provider", EMAIL_PROVIDERS);
export const emailConnectionStatusEnum = pgEnum(
  "email_connection_status",
  EMAIL_CONNECTION_STATUSES,
);
export const metricSourceEnum = pgEnum("metric_source", METRIC_SOURCES);
export const releaseTypeEnum = pgEnum("release_type", RELEASE_TYPES);
export const releaseStatusEnum = pgEnum("release_status", RELEASE_STATUSES);
export const clipStatusEnum = pgEnum("clip_status", CLIP_STATUSES);
export const campaignStatusEnum = pgEnum("campaign_status", CAMPAIGN_STATUSES);
export const targetTypeEnum = pgEnum("target_type", TARGET_TYPES);
export const targetStatusEnum = pgEnum("target_status", TARGET_STATUSES);
export const pitchStatusEnum = pgEnum("pitch_status", PITCH_STATUSES);
export const followUpStatusEnum = pgEnum("follow_up_status", FOLLOW_UP_STATUSES);
export const targetEventTypeEnum = pgEnum("target_event_type", TARGET_EVENT_TYPES);
export const winTypeEnum = pgEnum("win_type", WIN_TYPES);
export const agentRunTypeEnum = pgEnum("agent_run_type", AGENT_RUN_TYPES);
export const agentRunStatusEnum = pgEnum("agent_run_status", AGENT_RUN_STATUSES);

const tz = (name: string) => timestamp(name, { withTimezone: true });
const id = () => uuid("id").primaryKey().defaultRandom();

const timestamps = {
  createdAt: tz("created_at").notNull().defaultNow(),
  updatedAt: tz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const users = pgTable("users", {
  id: id(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  email: text("email").notNull(),
  ...timestamps,
});

export const artists = pgTable("artists", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  stageName: text("stage_name").notNull(),
  country: text("country"),
  city: text("city"),
  bio: text("bio"),
  photoKey: text("photo_key"),
  mainGenre: text("main_genre"),
  subgenres: text("subgenres").array().notNull().default([]),
  similarArtists: text("similar_artists").array().notNull().default([]),
  lyricsLanguage: text("lyrics_language"),
  highlights: text("highlights"),
  musicLinks: jsonb("music_links").$type<Record<string, string>>().notNull().default({}),
  socialHandles: jsonb("social_handles").$type<Record<string, string>>().notNull().default({}),
  targetCountries: text("target_countries").array().notNull().default([]),
  mainGoal: mainGoalEnum("main_goal"),
  budgetBand: budgetBandEnum("budget_band"),
  biggestChallenge: text("biggest_challenge"),
  onboardingStep: integer("onboarding_step").notNull().default(0),
  onboardingCompletedAt: tz("onboarding_completed_at"),
  ...timestamps,
});

export const emailConnections = pgTable(
  "email_connections",
  {
    id: id(),
    artistId: uuid("artist_id")
      .notNull()
      .references(() => artists.id, { onDelete: "cascade" }),
    provider: emailProviderEnum("provider").notNull().default("gmail"),
    email: text("email").notNull(),
    encryptedRefreshToken: text("encrypted_refresh_token").notNull(),
    status: emailConnectionStatusEnum("status").notNull().default("active"),
    ...timestamps,
  },
  (t) => [unique("email_connections_artist_provider_unique").on(t.artistId, t.provider)],
);

export const metricSnapshots = pgTable(
  "metric_snapshots",
  {
    id: id(),
    artistId: uuid("artist_id")
      .notNull()
      .references(() => artists.id, { onDelete: "cascade" }),
    platform: text("platform").notNull(),
    metric: text("metric").notNull(),
    value: integer("value").notNull(),
    source: metricSourceEnum("source").notNull().default("manual"),
    isBaseline: boolean("is_baseline").notNull().default(false),
    recordedAt: tz("recorded_at").notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [
    index("metric_snapshots_lookup_idx").on(t.artistId, t.platform, t.metric, t.recordedAt),
  ],
);

export const releases = pgTable(
  "releases",
  {
    id: id(),
    artistId: uuid("artist_id")
      .notNull()
      .references(() => artists.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    type: releaseTypeEnum("type").notNull(),
    releaseDate: date("release_date"),
    genre: text("genre"),
    explicit: boolean("explicit").notNull().default(false),
    links: jsonb("links").$type<Record<string, string>>().notNull().default({}),
    coverKey: text("cover_key"),
    snippetKey: text("snippet_key"),
    videoSnippetKey: text("video_snippet_key"),
    snippetRightsConfirmedAt: tz("snippet_rights_confirmed_at"),
    status: releaseStatusEnum("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [index("releases_artist_idx").on(t.artistId)],
);

export const clips = pgTable(
  "clips",
  {
    id: id(),
    releaseId: uuid("release_id")
      .notNull()
      .references(() => releases.id, { onDelete: "cascade" }),
    template: text("template").notNull().default("default"),
    status: clipStatusEnum("status").notNull().default("queued"),
    videoKey: text("video_key"),
    caption: text("caption"),
    hashtags: text("hashtags").array().notNull().default([]),
    ...timestamps,
  },
  (t) => [index("clips_release_idx").on(t.releaseId)],
);

export const campaigns = pgTable(
  "campaigns",
  {
    id: id(),
    artistId: uuid("artist_id")
      .notNull()
      .references(() => artists.id, { onDelete: "cascade" }),
    releaseId: uuid("release_id")
      .notNull()
      .references(() => releases.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    goal: mainGoalEnum("goal").notNull(),
    budgetBand: budgetBandEnum("budget_band").notNull(),
    startDate: date("start_date"),
    status: campaignStatusEnum("status").notNull().default("draft"),
    plan: jsonb("plan").$type<Record<string, unknown>>(),
    ...timestamps,
  },
  (t) => [
    index("campaigns_artist_idx").on(t.artistId),
    index("campaigns_release_idx").on(t.releaseId),
  ],
);

export const targets = pgTable(
  "targets",
  {
    id: id(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    type: targetTypeEnum("type").notNull(),
    name: text("name").notNull(),
    contactName: text("contact_name"),
    contactEmail: text("contact_email"),
    submissionUrl: text("submission_url"),
    sourceUrl: text("source_url"),
    reasonForFit: text("reason_for_fit"),
    status: targetStatusEnum("status").notNull().default("researched"),
    ...timestamps,
  },
  (t) => [index("targets_campaign_status_idx").on(t.campaignId, t.status)],
);

export const pitches = pgTable(
  "pitches",
  {
    id: id(),
    targetId: uuid("target_id")
      .notNull()
      .references(() => targets.id, { onDelete: "cascade" }),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: pitchStatusEnum("status").notNull().default("draft"),
    qualityFlags: jsonb("quality_flags").$type<string[]>().notNull().default([]),
    model: text("model"),
    approvedAt: tz("approved_at"),
    sentAt: tz("sent_at"),
    providerMessageId: text("provider_message_id"),
    ...timestamps,
  },
  (t) => [index("pitches_target_status_idx").on(t.targetId, t.status)],
);

export const followUps = pgTable(
  "follow_ups",
  {
    id: id(),
    targetId: uuid("target_id")
      .notNull()
      .references(() => targets.id, { onDelete: "cascade" }),
    pitchId: uuid("pitch_id")
      .notNull()
      .references(() => pitches.id, { onDelete: "cascade" }),
    dueAt: tz("due_at").notNull(),
    body: text("body"),
    status: followUpStatusEnum("status").notNull().default("scheduled"),
    sentAt: tz("sent_at"),
    ...timestamps,
  },
  (t) => [
    index("follow_ups_due_status_idx").on(t.dueAt, t.status),
    index("follow_ups_target_idx").on(t.targetId),
    index("follow_ups_pitch_idx").on(t.pitchId),
  ],
);

export const targetEvents = pgTable(
  "target_events",
  {
    id: id(),
    targetId: uuid("target_id")
      .notNull()
      .references(() => targets.id, { onDelete: "cascade" }),
    type: targetEventTypeEnum("type").notNull(),
    note: text("note"),
    ...timestamps,
  },
  (t) => [index("target_events_target_idx").on(t.targetId)],
);

export const wins = pgTable(
  "wins",
  {
    id: id(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    targetId: uuid("target_id").references(() => targets.id, { onDelete: "set null" }),
    type: winTypeEnum("type").notNull(),
    url: text("url"),
    note: text("note"),
    occurredAt: tz("occurred_at").notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [index("wins_campaign_idx").on(t.campaignId), index("wins_target_idx").on(t.targetId)],
);

export const suppressionList = pgTable("suppression_list", {
  id: id(),
  email: text("email").notNull().unique(),
  reason: text("reason"),
  ...timestamps,
});

export const agentRuns = pgTable(
  "agent_runs",
  {
    id: id(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    type: agentRunTypeEnum("type").notNull(),
    status: agentRunStatusEnum("status").notNull().default("queued"),
    model: text("model"),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    costUsd: numeric("cost_usd", { precision: 10, scale: 4 }).notNull().default("0"),
    error: text("error"),
    startedAt: tz("started_at"),
    finishedAt: tz("finished_at"),
    ...timestamps,
  },
  (t) => [index("agent_runs_campaign_idx").on(t.campaignId)],
);

export const agentToolCalls = pgTable(
  "agent_tool_calls",
  {
    id: id(),
    runId: uuid("run_id")
      .notNull()
      .references(() => agentRuns.id, { onDelete: "cascade" }),
    toolName: text("tool_name").notNull(),
    input: jsonb("input"),
    output: jsonb("output"),
    ok: boolean("ok").notNull(),
    durationMs: integer("duration_ms"),
    ...timestamps,
  },
  (t) => [index("agent_tool_calls_run_idx").on(t.runId)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Artist = typeof artists.$inferSelect;
export type NewArtist = typeof artists.$inferInsert;
export type EmailConnection = typeof emailConnections.$inferSelect;
export type MetricSnapshot = typeof metricSnapshots.$inferSelect;
export type Release = typeof releases.$inferSelect;
export type Clip = typeof clips.$inferSelect;
export type Campaign = typeof campaigns.$inferSelect;
export type Target = typeof targets.$inferSelect;
export type Pitch = typeof pitches.$inferSelect;
export type FollowUp = typeof followUps.$inferSelect;
export type TargetEvent = typeof targetEvents.$inferSelect;
export type Win = typeof wins.$inferSelect;
export type SuppressionEntry = typeof suppressionList.$inferSelect;
export type AgentRun = typeof agentRuns.$inferSelect;
export type AgentToolCall = typeof agentToolCalls.$inferSelect;
