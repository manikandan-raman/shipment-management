import { integer, pgTable, varchar } from 'drizzle-orm/pg-core';
import {
  InferInsertModel,
  InferSelectModel,
  relations,
  sql,
} from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';
import { transportation } from './transportation.schema';
import { vehicleType } from './vehicle-type.schema';
import { shipmentRoute } from './shipment-route.schema';
import { shipmentMaterial } from './shipment-material.schema';

export const shipment = pgTable('shipment', {
  id: serial().primaryKey(),
  shipmentNumber: varchar({ length: 25 }).notNull(),
  transportationId: integer().notNull(),
  vehicleTypeId: integer().notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().$onUpdate(() => sql`now()`),
});

export type CreateShipment = InferInsertModel<typeof shipment>;
export type Shipment = InferSelectModel<typeof shipment>;

export const shipmentRelations = relations(shipment, ({ one, many }) => ({
  transportation: one(transportation, {
    fields: [shipment.transportationId],
    references: [transportation.id],
  }),
  vehicleType: one(vehicleType, {
    fields: [shipment.vehicleTypeId],
    references: [vehicleType.id],
  }),
  shipmentRoute: many(shipmentRoute),
  shipmentMaterial: many(shipmentMaterial),
}));
