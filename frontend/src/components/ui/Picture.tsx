/** Responsive AVIF/WebP picture for assets produced by scripts/optimize-assets.mjs. */
export function Picture({
  base,
  widths,
  sizes,
  alt,
  className,
  width,
  height,
  priority = false,
}: {
  base: string
  widths: number[]
  sizes: string
  alt: string
  className?: string
  width: number
  height: number
  priority?: boolean
}) {
  const set = (ext: string) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ')
  const fallback = `${base}-${widths[Math.min(1, widths.length - 1)]}.webp`
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  )
}
