import { useId } from 'react'
import { cn } from '@/lib/cn'
import type { MiraMood } from './mood'
import './mira.css'

/**
 * MIRA, drawn as an original SVG character (P010, ADR-020): a soft rounded head with a dark visor,
 * glowing eyes, an antenna light and a small body with arms. Every animation is CSS on transform
 * and opacity, keyed by `data-mood`; under prefers-reduced-motion the expressions stay but nothing
 * moves on its own.
 */
export function MiraBot({
  mood = 'idle',
  lean = 0,
  className,
}: {
  mood?: MiraMood
  /** -1 leaning back (scrolling up), 0 upright, 1 leaning forward (scrolling down). */
  lean?: -1 | 0 | 1
  className?: string
}) {
  const id = useId().replace(/:/g, '')
  const shell = `mira-shell-${id}`
  const glow = `mira-glow-${id}`
  const eyes =
    mood === 'sleep' ? 'closed' : mood === 'greet' || mood === 'success' ? 'happy' : 'open'

  return (
    <svg
      viewBox="0 0 120 120"
      className={cn('mira', className)}
      data-mood={mood}
      data-lean={lean}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--mira-shell)" />
          <stop offset="1" stopColor="var(--mira-shell-2)" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse className="mira-shadow" cx="60" cy="112" rx="22" ry="3.6" />

      <g className="mira-float">
        <g className="mira-lean">
          {/* Body and arms */}
          <g className="mira-arm mira-arm-l">
            <rect x="34" y="86" width="9" height="17" rx="4.5" fill={`url(#${shell})`} />
          </g>
          <g className="mira-arm mira-arm-r">
            <rect x="77" y="86" width="9" height="17" rx="4.5" fill={`url(#${shell})`} />
          </g>
          <rect x="43" y="80" width="34" height="24" rx="12" fill={`url(#${shell})`} />
          <circle className="mira-core" cx="60" cy="92" r="3.2" />

          <g className="mira-head">
            {/* Antenna */}
            <line x1="60" y1="24" x2="60" y2="14" className="mira-stem" />
            <circle cx="60" cy="11" r="9" fill={`url(#${glow})`} className="mira-halo" />
            <circle cx="60" cy="11" r="4" className="mira-bulb" />

            {/* Ear pods */}
            <rect x="15" y="44" width="9" height="20" rx="4.5" fill={`url(#${shell})`} />
            <rect x="96" y="44" width="9" height="20" rx="4.5" fill={`url(#${shell})`} />

            {/* Head and visor */}
            <rect x="21" y="22" width="78" height="62" rx="28" fill={`url(#${shell})`} />
            <rect x="29" y="31" width="62" height="42" rx="19" className="mira-visor" />
            <path d="M36 38c6-3 14-4 22-4" className="mira-gloss" />

            {/* Cheeks (shown when happy) */}
            <ellipse cx="38" cy="63" rx="4.6" ry="2.6" className="mira-cheek" />
            <ellipse cx="82" cy="63" rx="4.6" ry="2.6" className="mira-cheek" />

            {/* Eyes */}
            <g className="mira-eyes">
              {eyes === 'open' && (
                <>
                  <rect x="43" y="45" width="9" height="13" rx="4.5" className="mira-eye" />
                  <rect x="68" y="45" width="9" height="13" rx="4.5" className="mira-eye" />
                </>
              )}
              {eyes === 'happy' && (
                <>
                  <path d="M42.5 53.5q5-7 10 0" className="mira-eye-line" />
                  <path d="M67.5 53.5q5-7 10 0" className="mira-eye-line" />
                </>
              )}
              {eyes === 'closed' && (
                <>
                  <path d="M42.5 52.5q5 3.5 10 0" className="mira-eye-line" />
                  <path d="M67.5 52.5q5 3.5 10 0" className="mira-eye-line" />
                </>
              )}
            </g>

            {/* Mouth */}
            {mood === 'speak' ? (
              <ellipse cx="60" cy="64.5" rx="4" ry="3" className="mira-mouth-talk" />
            ) : mood === 'think' ? (
              <path d="M56 65.5h8" className="mira-mouth" />
            ) : mood === 'sleep' ? (
              <circle cx="60" cy="65" r="1.6" className="mira-mouth-dot" />
            ) : (
              <path d="M55 63.5q5 4.5 10 0" className="mira-mouth" />
            )}
          </g>
        </g>
      </g>

      {/* Mood extras */}
      <g className="mira-think-dots">
        <circle cx="96" cy="20" r="2.6" />
        <circle cx="104" cy="13" r="3.2" />
        <circle cx="113" cy="5" r="3.8" />
      </g>
      <g className="mira-zz">
        <text x="94" y="26">z</text>
        <text x="103" y="15">z</text>
      </g>
      <g className="mira-sparkles">
        <path d="M14 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        <path d="M104 30l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
      </g>
    </svg>
  )
}
