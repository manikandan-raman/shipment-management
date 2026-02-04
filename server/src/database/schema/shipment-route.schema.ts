import { integer, pgTable, unique, varchar } from 'drizzle-orm/pg-core';
import {
  InferInsertModel,
  InferSelectModel,
  relations,
  sql,
} from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';
import { shipment } from './shipment.schema';

export const shipmentRoute = pgTable(
  'shipment_route',
  {
    id: serial().primaryKey(),
    shipmentId: integer()
      .notNull()
      .references(() => shipment.id, { onDelete: 'cascade' }),
    source: varchar({ length: 255 }).notNull(),
    destination: varchar({ length: 255 }).notNull(),
    createdAt: timestamp().defaultNow(),
    updatedAt: timestamp().$onUpdate(() => sql`now()`),
  },
  (t) => [
    unique('source_destination_unique').on(
      t.shipmentId,
      t.source,
      t.destination,
    ),
  ],
);

export type CreateShipmentRoute = InferInsertModel<typeof shipmentRoute>;
export type ShipmentRoute = InferSelectModel<typeof shipmentRoute>;

export const shipmentRouteRelations = relations(shipmentRoute, ({ one }) => ({
  shipment: one(shipment, {
    fields: [shipmentRoute.shipmentId],
    references: [shipment.id],
  }),
}));
