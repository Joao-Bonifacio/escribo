import { Injectable } from '@nestjs/common'
import { DatabaseService } from '../database.service'
import type { Order } from '@/prisma/generated/postgres'
import type { OrderError, OrderInput } from '@/core/types/order'

@Injectable()
export class OrderStorage {
  constructor(private db: DatabaseService) {}

  async create(
    userId: string,
    items: OrderInput[],
  ): Promise<Order | OrderError> {
    return await this.db.$transaction(async (dbTransaction) => {
      const order = await dbTransaction.order.create({ data: { userId } })

      for (const item of items) {
        const product = await dbTransaction.product.findUnique({
          where: { id: item.productId },
        })
        if (!product) throw new Error('Product not found')
        await dbTransaction.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: product.price,
          },
        })
      }

      const updatedOrder = await dbTransaction.order.findUnique({
        where: { id: order.id },
        include: { items: true },
      })
      if (!updatedOrder) return { error: 'Invalid order' }

      return updatedOrder
    })
  }
}
