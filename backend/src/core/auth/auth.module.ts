import { Module } from '@nestjs/common'
import { SupabaseStrategy } from './supabase.strategy'
import { PassportModule } from '@nestjs/passport'
import { EnvModule } from '@/core/env/env.module'

@Module({
  imports: [PassportModule, EnvModule],
  providers: [SupabaseStrategy],
  exports: [SupabaseStrategy],
})
export class AuthModule {}
