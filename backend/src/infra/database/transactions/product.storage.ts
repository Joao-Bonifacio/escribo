import { Injectable } from '@nestjs/common'
import { DatabaseService } from '../database.service'
import type { Product } from '@/prisma/generated/postgres'
import type { CreateProductInput, ProductError } from '@/core/types/product'
import { generateSlug } from '@/core/utils/slugfy'

@Injectable()
export class ProductStorage {
  constructor(private db: DatabaseService) {}

  async list(): Promise<Product[] | null> {
    return this.db.product.findMany({ take: 100 })
  }

  async listFeatured(): Promise<Product[]> {
    return this.db.product.findMany({ where: { featured: true } })
  }

  async listByOwner(owner: string): Promise<Product[] | null> {
    return this.db.product.findMany({
      where: { owner },
      take: 100,
    })
  }

  async getBySlug(slug: string): Promise<Product | null> {
    const product = await this.db.product.findUnique({
      where: { slug },
    })
    if (!product) return null
    return product
  }

  async search(query: string): Promise<Product[] | null> {
    if (!query) return null

    const products = await this.db.product.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
    })

    return products
  }

  // ----------------------------------------------------------------------------------------------

  async create(
    userId: string,
    owner: string,
    body: CreateProductInput,
  ): Promise<Product | ProductError> {
    const slug = generateSlug(owner, body.name)
    const slugAlreadyExists = await this.db.product.findUnique({
      where: { slug },
    })
    if (slugAlreadyExists) return { error: 'Product slug already exists' }

    const product = this.db.product.create({
      data: { userId, owner, slug, ...body },
    })
    if (!product) return { error: 'Unknow error on creating product' }
    return product
  }

  async featureProduct(
    id: string,
    nickname: string,
  ): Promise<Product | ProductError> {
    const product = await this.db.product.findUnique({ where: { id } })
    if (!product || product.owner !== nickname)
      return { error: 'Unable to feature the product' }

    return await this.db.product.update({
      where: { id },
      data: { featured: true },
    })
  }

  async delete(owner: string, id: string): Promise<void> {
    const product = await this.db.product.findUnique({ where: { id } })
    if (product?.owner === owner)
      await this.db.product.delete({
        where: { id },
      })
  }
}
