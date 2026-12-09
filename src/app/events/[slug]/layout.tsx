import { pageMetadata } from '@/lib/seo'
import { getDemoEventBySlug } from '@/lib/demo-events'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  let event = null

  if (process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL) {
    const event = getDemoEventBySlug(slug)
    return event ? pageMetadata.eventDetail(event, true) : pageMetadata.notFound()
  }

  if (process.env.DATABASE_URL) {
    try {
      const [{ prisma }, { EventVisibility }] = await Promise.all([
        import('@/lib/prisma'),
        import('@/generated/prisma/enums'),
      ])
      event = await prisma.event.findFirst({
        where: { slug, visibility: EventVisibility.PUBLIC },
        select: { title: true, subtitle: true, description: true, posterUrl: true, slug: true },
      })
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[events/[slug]/metadata] Live event lookup unavailable:', error)
      }
    }
  }

  if (!event) return pageMetadata.notFound()
  return pageMetadata.eventDetail(event)
}

export default function EventDetailLayout({ children }: { children: React.ReactNode }) {
  return children
}
