import { z } from 'zod';


const routeSchema = z.object({
  source: z.string().min(1, 'Source is required'),
  destination: z.string().min(1, 'Destination is required'),
});

const materialSchema = z.object({
  materialId: z.number().int().positive('Please select material'),
  source: z.string().min(1, 'Source is required'),
  destination: z.string().min(1, 'Destination is required'),
  weight: z.string().min(1, 'Weight is required'),
  volume: z.string().min(1, 'Volume is required'),
  quantity:  z.number().int().positive('Quantity is required'),
});


export const shipmentSchema = z.object({
  shipmentNumber: z.string().nonempty('Shipment number is required'),
  transportationId: z.number().int().positive('Please select transportation'),
  vehicleTypeId: z.number().int().positive('Please select vehicle type'),
  routes: z.array(routeSchema).min(1, 'At least one route is required'),
  material: z.array(materialSchema).min(1, 'At least one material is required'),
});




export const updateShipmentSchema = shipmentSchema.extend({
  id: z.number().int().positive('Shipment ID must be a positive integer'),
});

export const shipmentListSchema = z.object({
  id: z.number(),
  shipmentNumber: z.string(),
  source: z.string(),
  destination: z.string(),
  weight: z.string(),
  volume: z.string(),
  quantity: z.coerce.number(),
  transporation: z.object({
    id: z.number(),
    name: z.string(),
    gstNo: z.string(),
    email: z.string().nullable(),
    address: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
  vehicleType: z.object({
    id: z.number(),
    name: z.string(),
    weightInKg: z.string(),
    volumeInCft: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ShipmentListItem = z.infer<typeof shipmentListSchema>;


export type Shipment = z.infer<typeof shipmentSchema>;
export type UpdateShipment = z.infer<typeof updateShipmentSchema>;
export type Route = z.infer<typeof routeSchema>;
export type Material = z.infer<typeof materialSchema>;


export { routeSchema, materialSchema };