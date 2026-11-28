import { z } from 'zod'
import { emailSchema, requiredTextSchema } from '../../../validation/common.validation'

export const contactSchema = z.object({
  name: requiredTextSchema,
  email: emailSchema,
  phone: requiredTextSchema,
  service: requiredTextSchema,
  budget: requiredTextSchema,
  brief: requiredTextSchema,
})

export type ContactForm = z.infer<typeof contactSchema>
