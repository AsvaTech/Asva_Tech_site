import { FOUNDER_EMAILS } from '../../config/site'

export const toSafeString = (val: unknown): string => typeof val === 'string' ? val : ''

export const toSafePrimitiveList = (val: unknown): string[] =>
  Array.isArray(val)
    ? val.filter((item): item is string | number | boolean => (
      typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean'
    )).map(String)
    : []

export function isFounderEmail(email: string) {
  return FOUNDER_EMAILS.includes(email.trim().toLowerCase())
}
