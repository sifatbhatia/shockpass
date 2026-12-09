import { NotOnTheList } from '@/components/NotOnTheList'
import { AppShell } from '@/components/AppShell'

export default function NotFound() {
  return <AppShell footer={false}><NotOnTheList /></AppShell>
}
