import { decimal, integer, pgTable } from 'drizzle-orm/pg-core';
import {
  InferInsertModel,
  InferSelectModel,
  relations,
  sql,
} from 'drizzle-orm';
import { serial } from 'drizzle-orm/pg-core';
import { timestamp } from 'drizzle-orm/pg-core';
import { shipment } from './shipment.schema';
import { shipmentRoute } from './shipment-route.schema';

export const shipmentMaterial = pgTable('shipment_material', {
  id: serial().primaryKey(),
  shipmentId: integer()
    .notNull()
    .references(() => shipment.id, { onDelete: 'cascade' }),
  materialId: integer().notNull(),
  shipmentRouteId: integer().notNull(),
  weight: decimal({ precision: 10, scale: 2 }).notNull(),
  volume: decimal({ precision: 10, scale: 2 }).notNull(),
  quantity: integer().notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().$onUpdate(() => sql`now()`),
});

export type CreateShipmentMaterial = InferInsertModel<typeof shipmentMaterial>;
export type ShipmentMaterial = InferSelectModel<typeof shipmentMaterial>;

export const shipmentMaterialRelations = relations(
  shipmentMaterial,
  ({ one }) => ({
    shipment: one(shipment, {
      fields: [shipmentMaterial.shipmentId],
      references: [shipment.id],
    }),
    shipmentRoute: one(shipmentRoute, {
      fields: [shipmentMaterial.shipmentId],
      references: [shipmentRoute.id],
    }),
  }),
);
