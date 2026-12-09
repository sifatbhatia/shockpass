import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: 'Authentication requires DATABASE_URL' }, { status: 503 })
  }
  const { handlers } = await import('@/lib/auth')
  return handlers.GET(request)
}

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: 'Authentication requires DATABASE_URL' }, { status: 503 })
  }
  const { handlers } = await import('@/lib/auth')
  return handlers.POST(request)
}