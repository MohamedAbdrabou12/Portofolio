import { Seo } from '@/components/Seo'
import { Hero } from '@/features/home/Hero'
import { Capabilities, CtaBand, ExperienceSnapshot, FeaturedWork, HumanAi, Principles } from '@/features/home/Sections'

export default function HomePage() {
  return (
    <>
      <Seo />
      <Hero />
      <Capabilities />
      <FeaturedWork />
      <Principles />
      <HumanAi />
      <ExperienceSnapshot />
      <CtaBand />
    </>
  )
}
