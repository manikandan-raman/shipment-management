import { pgTable, text, varchar } from 'drizzle-orm/pg-core';
import { InferInsertModel, InferSelectModel, sql } from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';

export const transportation = pgTable('transportation', {
  id: serial().primaryKey(),
  name: text().notNull(),
  gstNo: varchar({ length: 15 }).notNull(),
  email: varchar({ length: 255 }).notNull(),
  address: text().notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().$onUpdate(() => sql`now()`),
});

export type CreateTransportation = InferInsertModel<typeof transportation>;
export type Transportation = InferSelectModel<typeof transportation>;
