import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt } from 'passport-jwt'
import { SupabaseAuthStrategy } from 'nestjs-supabase-auth'
import { EnvService } from '../env/env.service'
import z from 'zod'
import { User } from '@supabase/supabase-js'

const tokenSchema = z.object({
  sub: z.string().pipe(z.uuid()),
  nickname: z.string().min(3).max(50),
  role: z.enum(['CUSTOMER', 'SELLER']).default('CUSTOMER'),
})

export type UserPayload = z.infer<typeof tokenSchema>
export type EnrichedUser = User & UserPayload

@Injectable()
export class SupabaseStrategy extends PassportStrategy(
  SupabaseAuthStrategy,
  'supabase',
) {
  public constructor(readonly env: EnvService) {
    super({
      supabaseUrl: env.get('SUPABASE_URL'),
      supabaseKey: env.get('SUPABASE_KEY'),
      supabaseOptions: {},
      extractor: ExtractJwt.fromAuthHeaderAsBearerToken(),
    })
  }

  async validate(payload: EnrichedUser): Promise<EnrichedUser> {
    const supabaseUser: User = await super.validate(payload)
    try {
      const customClaims: UserPayload = tokenSchema.parse(payload)
      return {
        ...supabaseUser,
        ...customClaims,
      }
    } catch (error) {
      throw new UnauthorizedException('Invalid token claims:', error)
    }
  }

  authenticate(req) {
    super.authenticate(req)
  }
}
