/* eslint-disable camelcase */
import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpException,
  HttpStatus,
  Patch,
  Post,
  UsePipes,
} from '@nestjs/common'
import { UserStorage } from '@/infra/database/transactions/user.storage'
import { Public } from '@/core/auth/public'
import { ZodValidatorPipe } from '@/core/pipes/zod-validation.pipe'
import { CurrentUser } from '@/core/auth/current-user-decorator'
import {
  zCreateUser,
  type UpdatePasswordInput,
  zLogin,
  type CreateUserInput,
  type LoginUserInput,
  type UserFetched,
} from '@/core/types/user'
import type { UserPayload } from '@/core/auth/supabase.strategy'

@Controller('session')
export class SessionController {
  constructor(private user: UserStorage) {}

  @Public()
  @UsePipes(new ZodValidatorPipe(zCreateUser))
  @Post('create')
  @HttpCode(201)
  async create(@Body() body: CreateUserInput): Promise<UserFetched> {
    const signup = await this.user.create(body)
    if (typeof signup === 'object' && 'error' in signup && signup.error) {
      throw new HttpException(signup, HttpStatus.BAD_REQUEST)
    }

    const { access_token, user } = signup as UserFetched
    return { access_token, user }
  }

  @Public()
  @UsePipes(new ZodValidatorPipe(zLogin))
  @Post('login')
  @HttpCode(201)
  async match(@Body() body: LoginUserInput): Promise<UserFetched> {
    const signin = await this.user.login(body)
    if (typeof signin === 'object' && 'error' in signin && signin.error) {
      throw new HttpException(signin, HttpStatus.BAD_REQUEST)
    }

    const { access_token, user } = signin as UserFetched
    return { access_token, user }
  }

  @Patch('password')
  @HttpCode(204)
  async updatePassword(
    @CurrentUser() { sub }: UserPayload,
    @Body() body: UpdatePasswordInput,
  ): Promise<void> {
    return this.user.updatePassword(sub, body)
  }

  @Patch('become-seller')
  @HttpCode(204)
  async becomeSeller(@CurrentUser() { sub }: UserPayload): Promise<void> {
    return this.user.updateRoleToSeller(sub)
  }

  @Delete('delete')
  @HttpCode(204)
  async removeUser(@CurrentUser() { sub }: UserPayload): Promise<void> {
    return this.user.delete(sub)
  }
}
