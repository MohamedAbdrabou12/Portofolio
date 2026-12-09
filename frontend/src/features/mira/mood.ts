import { useSyncExternalStore } from 'react'

/**
 * MIRA's visible mood, shared by the floating character and the assistant panel (ADR-020).
 * Purely presentational: it never changes what MIRA says or does.
 */
export type MiraMood = 'idle' | 'greet' | 'curious' | 'think' | 'speak' | 'success' | 'sleep'

let mood: MiraMood = 'idle'
let timer: ReturnType<typeof setTimeout> | undefined
const subscribers = new Set<() => void>()

function emit(next: MiraMood) {
  if (next === mood) return
  mood = next
  subscribers.forEach((fn) => fn())
}

/** Show a mood; with `holdMs`, return to idle afterwards unless another mood took over. */
export function setMiraMood(next: MiraMood, holdMs?: number) {
  clearTimeout(timer)
  emit(next)
  if (holdMs) timer = setTimeout(() => emit('idle'), holdMs)
}

/** Play moods one after another (e.g. speak, then success), then return to idle. */
export function sequenceMira(steps: [MiraMood, number][]) {
  clearTimeout(timer)
  const [first, ...rest] = steps
  if (!first) return emit('idle')
  emit(first[0])
  timer = setTimeout(() => (rest.length ? sequenceMira(rest) : emit('idle')), first[1])
}

/** A short reaction that never interrupts thinking, speaking or a nap the visitor chose. */
export function reactMira(next: MiraMood, holdMs = 1800) {
  if (mood === 'think' || mood === 'speak' || mood === 'sleep') return
  setMiraMood(next, holdMs)
}

export function getMiraMood() {
  return mood
}

function subscribe(fn: () => void) {
  subscribers.add(fn)
  return () => subscribers.delete(fn)
}

export function useMiraMood() {
  return useSyncExternalStore(subscribe, getMiraMood, getMiraMood)
}
