import z from 'zod'

export type OrderError = {
  error: string
}

export const zOrderInput = z.object({
  productId: z.string().pipe(z.uuid()),
  quantity: z.number(),
})
export type OrderInput = z.infer<typeof zOrderInput>
