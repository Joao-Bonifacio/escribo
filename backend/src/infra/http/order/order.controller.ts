import { CurrentUser } from '@/core/auth/current-user-decorator'
import type { UserPayload } from '@/core/auth/supabase.strategy'
import { ZodValidatorPipe } from '@/core/pipes/zod-validation.pipe'
import { zOrderInput, type OrderInput } from '@/core/types/order'
import { OrderStorage } from '@/infra/database/transactions/order.storage'
import { Controller, Post, Body, UsePipes } from '@nestjs/common'

@Controller('orders')
export class OrderController {
  constructor(private order: OrderStorage) {}

  @UsePipes(new ZodValidatorPipe(zOrderInput))
  @Post()
  create(@CurrentUser() { sub }: UserPayload, @Body() body: OrderInput[]) {
    return this.order.create(sub, body)
  }
}
