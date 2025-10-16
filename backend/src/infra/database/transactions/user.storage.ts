/* eslint-disable camelcase */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { DatabaseService } from '../database.service'
import { compare, hash } from 'bcryptjs'
import { JwtService } from '@nestjs/jwt'
import type { User } from '@/prisma/generated/postgres'
import type {
  CreateUserInput,
  LoginUserInput,
  UpdatePasswordInput,
  UserError,
  UserFetched,
} from '@/core/types/user'

@Injectable()
export class UserStorage {
  constructor(
    private db: DatabaseService,
    private jwt: JwtService,
  ) {}

  async create(data: CreateUserInput): Promise<UserFetched | UserError> {
    const { name, email, nickname, password } = data
    const hashedPassword = await hash(password, 8)

    const userTransaction = await this.db.$transaction(
      async (db): Promise<User | UserError> => {
        const emailAlreadyExists = await db.user.findUnique({
          where: { email },
        })
        if (emailAlreadyExists) return { error: 'Email already exists' }

        const nicknameAlreadyExists = await db.user.findUnique({
          where: { nickname },
        })
        if (nicknameAlreadyExists) return { error: 'Nickname already exists' }

        const user = await db.user.create({
          data: { name, email, nickname, password: hashedPassword },
        })
        if (!user) return { error: 'Unknow error on create user' }

        return user
      },
    )
    if (
      typeof userTransaction === 'object' &&
      'error' in userTransaction &&
      userTransaction.error
    ) {
      throw new Error(userTransaction.error)
    }

    const user = userTransaction as User
    const access_token = await this.jwt.signAsync({
      sub: user.id,
      nickname: user.nickname,
    })

    return { access_token, user }
  }

  async login(data: LoginUserInput): Promise<UserFetched | UserError> {
    const { email, nickname, password } = data
    const user = email
      ? await this.db.user.findUnique({ where: { email } })
      : await this.db.user.findUnique({ where: { nickname } })

    if (!user) return { error: 'Invalid user or password' }
    const passwordMatch = await compare(password, user.password)
    if (!passwordMatch) return { error: 'Invalid user or password' }

    const access_token = await this.jwt.signAsync({
      sub: user.id,
      nickname: user.nickname,
    })
    return { access_token, user }
  }

  async updateRoleToSeller(id: string): Promise<void> {
    await this.db.user.update({
      where: { id },
      data: { userRole: 'SELLER' },
    })
  }

  async updatePassword(id: string, body: UpdatePasswordInput): Promise<void> {
    const user = await this.db.user.findUnique({ where: { id } })
    const newHashedPassword = await hash(body.newPassword, 8)
    const isValidPassword = await compare(body.currentPassword, user!.password)
    if (!isValidPassword)
      throw new HttpException(
        'Invalid current password',
        HttpStatus.BAD_REQUEST,
      )

    await this.db.user.update({
      where: { id },
      data: { password: newHashedPassword },
    })
  }

  async delete(id: string): Promise<void> {
    await this.db.user.delete({
      where: { id },
    })
  }
}
