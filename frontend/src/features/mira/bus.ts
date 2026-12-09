/**
 * Lets any part of the site open MIRA, optionally with a question to ask (for example
 * "Ask MIRA about this project"). The launcher listens; nothing is sent until the panel opens,
 * and every question is visible in the conversation before MIRA answers it.
 */
export const MIRA_OPEN_EVENT = 'mira:open'

export interface MiraOpenDetail {
  question?: string
}

export function openMira(question?: string) {
  window.dispatchEvent(
    new CustomEvent<MiraOpenDetail>(MIRA_OPEN_EVENT, { detail: { question } }),
  )
}
