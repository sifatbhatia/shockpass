import { OrganizersPageView } from '@/components/organizers/OrganizersPageView'
import { buildPageMetadata } from '@/lib/seo'

export const metadata = buildPageMetadata({
  title: 'For organizers | WillCall',
  description: 'Publish an event, set ticket types and check people in at the door.',
  path: '/organizers',
})

export default function OrganizersPage() {
  return <OrganizersPageView />
}
