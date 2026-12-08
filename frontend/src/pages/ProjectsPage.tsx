import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { Section, SectionHeader } from '@/components/ui/Section'
import { ProjectsExplorer } from '@/features/projects/ProjectsExplorer'

export default function ProjectsPage() {
  const { t } = useI18n()
  const pt = t.pages.projects
  return (
    <>
      <Seo title={pt.title} description={pt.lede} path="/projects" />
      <Section className="pt-14 md:pt-20">
        <SectionHeader as="h1" eyebrow={pt.eyebrow} title={pt.title} titleMuted={pt.titleMuted} lede={pt.lede} />
        <div className="mt-12">
          <ProjectsExplorer />
        </div>
      </Section>
    </>
  )
}
