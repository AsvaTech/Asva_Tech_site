import { z } from 'zod'
import { emailSchema, passwordSchema, requiredTextSchema } from '../../../validation/common.validation'

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

export const registerSchema = z.object({
  name: requiredTextSchema,
  email: emailSchema,
  password: passwordSchema,
  workspace: requiredTextSchema,
})

export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
