import { Info } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import type { Source } from '@/features/content/hooks'

/** Shown when content is served from the bundled fallback because the API is unreachable. */
export function SourceNotice({ source, settled }: { source?: Source; settled: boolean }) {
  const { t } = useI18n()
  if (!settled || source !== 'bundled') return null
  return (
    <p role="status" className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-muted">
      <Info className="size-3.5" aria-hidden="true" />
      {t.common.offlineData}
    </p>
  )
}
