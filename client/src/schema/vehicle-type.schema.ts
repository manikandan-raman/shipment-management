import { z } from 'zod';

export const vehicleTypeSchema = z.object({
  name: z.string().nonempty('name is required'),
  weightInKg: z.string().nonempty('weightInKg is required'),
  volumeInCft: z.string().nonempty('volumeInCft is required'),
});


export type VehicleTypeFormValue = z.infer<typeof vehicleTypeSchema>;

export const vehicleTypeListSchema = vehicleTypeSchema.extend({
  id: z.number(),
});

export type VehicleTypeListItem = z.infer<typeof vehicleTypeListSchema>;