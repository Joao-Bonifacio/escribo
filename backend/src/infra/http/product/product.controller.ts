import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UsePipes,
} from '@nestjs/common'
import { Public } from '@/core/auth/public'
import { CurrentUser } from '@/core/auth/current-user-decorator'
import type { Product } from '@/prisma/generated/postgres'
import { ProductStorage } from '@/infra/database/transactions/product.storage'
import type { UserPayload } from '@/core/auth/supabase.strategy'
import {
  zCreateProductInput,
  type CreateProductInput,
} from '@/core/types/product'
import { ZodValidatorPipe } from '@/core/pipes/zod-validation.pipe'

@Controller('products')
export class ProductController {
  constructor(private product: ProductStorage) {}

  @Public()
  @Get()
  async productList(): Promise<Product[]> {
    const products = await this.product.list()
    if (!products) throw new HttpException('Not found', HttpStatus.NOT_FOUND)

    return products
  }

  @Public()
  @Get('owner/:nickname')
  async findProductsByOwner(
    @Param('nickname') nickname: string,
  ): Promise<Product[]> {
    const products = await this.product.listByOwner(nickname)
    if (!products) throw new HttpException('Not found', HttpStatus.NOT_FOUND)

    return products
  }

  @Public()
  @Get('featured')
  async findFeatured(): Promise<Product[]> {
    const products = await this.product.listFeatured()
    if (!products) throw new HttpException('Not found', HttpStatus.NOT_FOUND)

    return products
  }

  @Public()
  @Get('slug/:slug')
  async findProductBySlug(@Param('slug') slug: string): Promise<Product> {
    const product = await this.product.getBySlug(slug)
    if (!product) throw new HttpException('Not found', HttpStatus.NOT_FOUND)
    return product
  }

  @Public()
  @Get('search')
  async seach(@Query('q') query: string): Promise<Product[]> {
    const products = await this.product.search(query)
    if (!products) throw new HttpException('Not found', HttpStatus.NOT_FOUND)

    return products
  }

  @Post('create')
  @UsePipes(new ZodValidatorPipe(zCreateProductInput))
  async create(
    @CurrentUser() { sub, nickname }: UserPayload,
    @Body() body: CreateProductInput,
  ): Promise<Product> {
    const product = await this.product.create(sub, nickname, body)
    if (typeof product === 'object' && 'error' in product && product.error) {
      throw new HttpException(product, HttpStatus.BAD_REQUEST)
    }
    return product as Product
  }

  @Patch('feature/:id')
  async feature(
    @CurrentUser() { nickname }: UserPayload,
    @Param('id') id: string,
  ): Promise<Product> {
    const product = await this.product.featureProduct(id, nickname)
    if (typeof product === 'object' && 'error' in product && product.error) {
      throw new HttpException(product, HttpStatus.BAD_REQUEST)
    }

    return product as Product
  }

  @Delete('delete/:id')
  async delete(
    @CurrentUser() { nickname }: UserPayload,
    @Param('id') id: string,
  ): Promise<void> {
    return await this.product.delete(nickname, id)
  }
}
