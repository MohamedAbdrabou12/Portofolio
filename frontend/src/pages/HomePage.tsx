import { useI18n } from '@/app/providers/i18n'
import { Seo } from '@/components/Seo'
import { personJsonLd, websiteJsonLd } from '@/lib/structuredData'
import { Hero } from '@/features/home/Hero'
import { Paths } from '@/features/home/Paths'
import {
  Capabilities,
  CtaBand,
  ExperienceSnapshot,
  FeaturedWork,
  HumanAi,
  MeetMira,
  Principles,
} from '@/features/home/Sections'

export default function HomePage() {
  const { locale } = useI18n()
  return (
    <>
      <Seo jsonLd={[websiteJsonLd(locale), personJsonLd(locale)]} />
      <Hero />
      <Paths />
      <Capabilities />
      <FeaturedWork />
      <MeetMira />
      <Principles />
      <HumanAi />
      <ExperienceSnapshot />
      <CtaBand />
    </>
  )
}
