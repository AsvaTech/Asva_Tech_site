import { z } from 'zod'

export const emailSchema = z.string().trim().email('Enter a valid email address')

export const requiredTextSchema = z.string().trim().min(1, 'This field is required')

export const passwordSchema = z
  .string()
  .min(8, 'Password must contain at least 8 characters')
