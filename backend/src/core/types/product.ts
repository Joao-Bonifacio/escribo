import z from 'zod'

export type ProductError = {
  error: string
}

export const zCreateProductInput = z.object({
  name: z.string(),
  description: z.string().optional(),
  stock: z.number().int().optional(),
  price: z.number(),
})

export type CreateProductInput = z.infer<typeof zCreateProductInput>
