import { Module } from '@nestjs/common'
import { EnvModule } from '@/core/env/env.module'
import { DatabaseService } from './database.service'
import { UserStorage } from './transactions/user.storage'
import { ProductStorage } from './transactions/product.storage'
import { OrderStorage } from './transactions/order.storage'
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '1d' },
    }),
    EnvModule,
  ],
  providers: [DatabaseService, UserStorage, ProductStorage, OrderStorage],
  exports: [UserStorage, ProductStorage, OrderStorage],
})
export class DatabaseModule {}
