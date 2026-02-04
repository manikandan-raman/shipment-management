ALTER TABLE "shipment_material" ADD COLUMN "weight" numeric(10, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "shipment_material" ADD COLUMN "volume" numeric(10, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "shipment_material" ADD COLUMN "quantity" integer NOT NULL;