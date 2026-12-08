import { ar } from './ar'
import { en, type Dictionary } from './en'

export type Locale = 'en' | 'ar'
export type { Dictionary }
export const dictionaries: Record<Locale, Dictionary> = { en, ar }
