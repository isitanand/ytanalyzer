import { pgTable, uuid, text, varchar, jsonb } from 'drizzle-orm/pg-core';
import { customType } from 'drizzle-orm/pg-core';

export const vector = customType<{ data: number[]; driverData: string }>({
  dataType() {
    return 'vector(1024)';
  },
  toDriver(value: number[]): string {
    return `[${value.join(',')}]`;
  },
  fromDriver(value: string): number[] {
    return JSON.parse(value);
  },
});

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  subscriptionStatus: varchar('subscription_status', { length: 50 }),
});

export const sources = pgTable('sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => profiles.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'youtube' | 'file'
  metadata: jsonb('metadata'),
});

export const audienceInputs = pgTable('audience_inputs', {
  id: uuid('id').primaryKey().defaultRandom(),
  sourceId: uuid('source_id').references(() => sources.id).notNull(),
  rawText: text('raw_text').notNull(),
  authorHandle: varchar('author_handle', { length: 255 }),
  embedding: vector('embedding'),
});

export const contentThemes = pgTable('content_themes', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => profiles.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  demandScore: varchar('demand_score', { length: 10 }), // numeric string or text
});

export const contentSchedule = pgTable('content_schedule', {
  id: uuid('id').primaryKey().defaultRandom(),
  themeId: uuid('theme_id').references(() => contentThemes.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  scheduledDate: text('scheduled_date'), 
  status: varchar('status', { length: 50 }),
});

/*
= SQL MIGRATION COMMANDS FOR VECTOR EXTENSION AND INDEX =

CREATE EXTENSION IF NOT EXISTS vector;
CREATE INDEX ON audience_inputs USING hnsw (embedding vector_l2_ops);
*/
