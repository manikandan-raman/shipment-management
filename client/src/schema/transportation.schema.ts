import { z } from 'zod';

export const transportationSchema = z.object({
  name: z.string().nonempty('name is required'),
  gstNo: z.string().nonempty('GST number is required').length(15, 'Enter Valid GST number'),
  email: z.email().nonempty('email is required'),
  address: z.string().nullable(),
});




export type TransportationFormValue = z.infer<typeof transportationSchema>;

export const transportationListSchema = transportationSchema.extend({
  id: z.number(),
});

export type TransportationListItem = z.infer<typeof transportationListSchema>;