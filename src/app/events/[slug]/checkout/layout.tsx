import { pageMetadata } from '@/lib/seo'
import { getDemoEventBySlug } from '@/lib/demo-events'

type Props = {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Omit<Props, 'children'>) {
  const { slug } = await params
  let event: { title: string; slug: string } | null = null

  if (process.env.WILLCALL_MODE === 'preview' || !process.env.DATABASE_URL) {
    const event = getDemoEventBySlug(slug)
    return event ? pageMetadata.checkout(event.title, slug, true) : pageMetadata.notFound()
  }

  if (process.env.DATABASE_URL) {
    try {
      const [{ prisma }, { EventVisibility }] = await Promise.all([
        import('@/lib/prisma'),
        import('@/generated/prisma/enums'),
      ])
      event = await prisma.event.findFirst({
        where: { slug, visibility: EventVisibility.PUBLIC },
        select: { title: true, slug: true },
      })
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[events/[slug]/checkout/metadata] Live event lookup unavailable:', error)
      }
    }
  }

  return event ? pageMetadata.checkout(event.title, slug) : pageMetadata.notFound()
}

export default function CheckoutLayout({ children }: Props) {
  return children
}
