import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72)
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72)
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().max(5000).optional().nullable(),
  price: z.coerce.number().finite().min(0),
  stock: z.coerce.number().int().min(0),
  category: z.string().max(100).optional().nullable(),
  image_url: z.string().url().max(1000).optional().nullable()
});

export const productPatchSchema = productSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'Provide at least one field to update' }
);

export const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.coerce.number().int().positive(),
    quantity: z.coerce.number().int().min(1).max(100)
  })).min(1).max(50)
});
