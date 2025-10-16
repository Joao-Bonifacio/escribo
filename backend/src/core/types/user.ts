import { User } from '@/prisma/generated/postgres'
import z from 'zod'

export type UserError = {
  error: string
}
export type CreateUserInput = {
  name: string
  email: string
  nickname: string
  password: string
}

export type UserFetched = {
  user: Omit<User, 'password'>
  access_token: string
}

export const zCreateUser = z.object({
  name: z.string().min(3).max(50),
  email: z.string().pipe(z.email()),
  nickname: z.string().min(3).max(20),
  password: z.string().min(8).max(20),
})
export type SignupBody = z.infer<typeof zCreateUser>

export const zLogin = z
  .object({
    email: z.string().pipe(z.email()).optional(),
    nickname: z.string().min(3).max(20).optional(),
    password: z.string().min(8).max(20),
  })
  .refine((data) => data.email || data.nickname, {
    message: 'You shold send email or nickname',
    path: ['email', 'nickname'],
  })
export type LoginUserInput = z.infer<typeof zLogin>

export type UpdatePasswordInput = {
  currentPassword: string
  newPassword: string
}
