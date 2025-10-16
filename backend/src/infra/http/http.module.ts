import { EnvModule } from '@/core/env/env.module'
import { Module } from '@nestjs/common'
import { DatabaseModule } from '@/infra/database/database.module'
import { SessionController } from './session/session.controller'
import { ProductController } from './product/product.controller'
import { OrderController } from './order/order.controller'

@Module({
  imports: [EnvModule, DatabaseModule],
  controllers: [SessionController, ProductController, OrderController],
})
export class HttpModule {}
