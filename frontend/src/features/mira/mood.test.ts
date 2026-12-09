import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getMiraMood, reactMira, sequenceMira, setMiraMood } from './mood'

describe('MIRA mood store', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setMiraMood('idle')
  })
  afterEach(() => vi.useRealTimers())

  it('holds a mood, then returns to idle', () => {
    setMiraMood('greet', 1000)
    expect(getMiraMood()).toBe('greet')
    vi.advanceTimersByTime(1000)
    expect(getMiraMood()).toBe('idle')
  })

  it('plays a sequence: speak, then success, then idle', () => {
    sequenceMira([
      ['speak', 500],
      ['success', 300],
    ])
    expect(getMiraMood()).toBe('speak')
    vi.advanceTimersByTime(500)
    expect(getMiraMood()).toBe('success')
    vi.advanceTimersByTime(300)
    expect(getMiraMood()).toBe('idle')
  })

  it('never lets a passing reaction interrupt thinking, speaking or sleep', () => {
    for (const busy of ['think', 'speak', 'sleep'] as const) {
      setMiraMood(busy)
      reactMira('curious')
      expect(getMiraMood()).toBe(busy)
    }
    setMiraMood('idle')
    reactMira('curious', 200)
    expect(getMiraMood()).toBe('curious')
    vi.advanceTimersByTime(200)
    expect(getMiraMood()).toBe('idle')
  })

  it('a newer mood cancels the previous hold', () => {
    setMiraMood('greet', 1000)
    setMiraMood('think')
    vi.advanceTimersByTime(5000)
    expect(getMiraMood()).toBe('think')
  })
})
