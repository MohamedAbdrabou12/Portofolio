import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-24">
      <Seo title={t.notFound.title} noindex />
      <meta name="robots" content="noindex" />
      <p className="eyebrow mb-4">
        <span className="text-accent">404</span> / {t.notFound.title}
      </p>
      <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold">{t.notFound.title}</h1>
      <p className="prose-signal mt-4 max-w-md">{t.notFound.body}</p>
      <ButtonLink to="/" className="mt-8">
        {t.notFound.cta}
      </ButtonLink>
    </div>
  )
}
