import { z } from 'zod';

export const materialSchema = z.object({
  name: z.string().nonempty('name is required'),
  description: z.string().nullable(),
  category: z.string().nonempty('category is required'),
});

export type MaterialFormValue = z.infer<typeof materialSchema>;

export const materialListSchema = materialSchema.extend({
  id: z.number(),
});

export type MaterialListItem = z.infer<typeof materialListSchema>;