import { api } from '@/lib/api'

export type Role = 'user' | 'assistant'
export interface ChatTurn {
  role: Role
  content: string
}
export interface Source {
  title: string
  url: string
}
export type FormKind = 'contact' | 'collaboration' | 'feedback'
export interface Action {
  type: 'navigate' | 'open_url' | 'download_cv' | 'open_form'
  label: string
  href: string
  kind?: FormKind | null
  draft?: string | null
}
export interface ChatReply {
  reply: string
  sources: Source[]
  actions: Action[]
  mode: 'llm' | 'offline'
}

export const MAX_INPUT = 1000
const MAX_TURNS = 8

/** Sends the recent conversation; the server keeps nothing (docs/AI_ASSISTANT.md). */
export function askMira(history: ChatTurn[], locale: 'en' | 'ar') {
  return api.post<ChatReply>('/v1/assistant/chat', {
    messages: history.slice(-MAX_TURNS),
    locale,
  })
}

/** Only same-site paths are followed in-app; anything else is rejected (defense in depth). */
export function isInternal(href: string) {
  return href.startsWith('/') && !href.startsWith('//')
}

/** External links MIRA may open: http(s) and mailto only. */
export function isSafeExternal(href: string) {
  return /^(https:\/\/|mailto:)/i.test(href)
}
