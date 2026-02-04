import { pgTable, text, varchar } from 'drizzle-orm/pg-core';
import { InferInsertModel, InferSelectModel, sql } from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';

export const material = pgTable('material', {
  id: serial().primaryKey(),
  name: text().notNull(),
  description: text(),
  category: varchar({ length: 255 }).notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().$onUpdate(() => sql`now()`),
});

export type CreateMaterial = InferInsertModel<typeof material>;
export type Material = InferSelectModel<typeof material>;
