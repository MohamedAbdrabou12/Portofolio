import { Bot, ExternalLink, UserRound } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Reveal } from '@/components/ui/Reveal'
import { Section, SectionHeader } from '@/components/ui/Section'
import { repoUrl } from '@/features/engineering/architecture'
import { corrections, loop } from '@/features/workflow/loop'
import { PromptExplorer } from '@/features/workflow/PromptExplorer'

function RoleCard({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof Bot
  title: string
  items: readonly string[]
}) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-xl border border-line text-signal">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <ul className="mt-5 grid gap-2 text-sm text-muted">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function WorkflowPage() {
  const { t, l } = useI18n()
  const p = t.pages.workflow
  return (
    <>
      <Seo title={p.eyebrow} description={p.lede} path="/ai-workflow" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader
          as="h1"
          eyebrow={p.eyebrow}
          title={p.title}
          titleMuted={p.titleMuted}
          lede={<p>{p.lede}</p>}
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <RoleCard icon={UserRound} title={p.roles.owner} items={p.roles.ownerItems} />
          <RoleCard icon={Bot} title={p.roles.ai} items={p.roles.aiItems} />
        </div>
        <p className="mt-6 max-w-3xl border-s-2 border-accent ps-4 text-sm text-muted">
          {p.roles.note}
        </p>
      </Section>

      <Section>
        <SectionHeader eyebrow={p.loop.eyebrow} title={p.loop.title} />
        <ol className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {loop.map((s, i) => (
            <li key={s.artifact}>
              <Reveal delay={(i % 5) * 0.04} className="card flex flex-col p-5 h-full">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-semibold">{l(s.title)}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{l(s.body)}</p>
                <a
                  href={repoUrl(s.artifact)}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="mt-4 inline-flex items-center gap-1 self-start font-mono text-[0.7rem] text-accent hover:underline"
                >
                  <span className="sr-only">{p.loop.artifact}: </span>
                  {s.artifact}
                  <ExternalLink className="size-3" aria-hidden="true" />
                  <span className="sr-only">{t.a11y.opensInNewTab}</span>
                </a>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="prompts">
        <SectionHeader
          eyebrow={p.explorer.eyebrow}
          title={p.explorer.title}
          lede={<p>{p.explorer.lede}</p>}
        />
        <div className="mt-10">
          <PromptExplorer />
        </div>
      </Section>

      <Section>
        <SectionHeader
          eyebrow={p.corrections.eyebrow}
          title={p.corrections.title}
          lede={<p>{p.corrections.lede}</p>}
        />
        <ul className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {corrections.map((c, i) => (
            <li key={c.title.en}>
              <Reveal delay={i * 0.04} className="card p-5 h-full">
                <h3 className="font-semibold">{l(c.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{l(c.body)}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
