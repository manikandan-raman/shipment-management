import { decimal, pgTable, text, varchar } from 'drizzle-orm/pg-core';
import { InferInsertModel, InferSelectModel, sql } from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';

export const vehicleType = pgTable('vehicle_type', {
  id: serial().primaryKey(),
  name: text().notNull(),
  weightInKg: decimal({ precision: 10, scale: 2 }).notNull().default('0.0'),
  volumeInCft: varchar({ length: 255 }).notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().$onUpdate(() => sql`now()`),
});

export type CreateVehicleType = InferInsertModel<typeof vehicleType>;
export type VehicleType = InferSelectModel<typeof vehicleType>;
