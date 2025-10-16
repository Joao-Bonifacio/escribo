import { z } from 'zod'

export const envSchema = z.object({
  PORT: z.coerce.number().optional().default(8080),
  DATABASE_URL: z.string().pipe(z.url()),
  SUPABASE_URL: z.string().pipe(z.url()),
  SUPABASE_KEY: z.string(),
  SUPABASE_SERVICE_ROLE_KEY: z.string(),
})

export type Env = z.infer<typeof envSchema>
