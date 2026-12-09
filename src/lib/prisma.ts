import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const databaseUrl = process.env.DATABASE_URL

function createPrismaClient(): PrismaClient {
  if (!databaseUrl) {
    return new Proxy({} as PrismaClient, {
      get(_target, prop) {
        if (prop === '$connect' || prop === '$disconnect') return async () => {}
        if (prop === '$transaction') {
          return async (fn: unknown) => {
            if (typeof fn === 'function') return (fn as (client: PrismaClient) => unknown)(createPrismaClient())
            throw new Error('DATABASE_URL is not configured')
          }
        }
        return new Proxy({}, {
          get: () => async () => {
            throw new Error('DATABASE_URL is not configured')
          },
        })
      },
    })
  }

  if (databaseUrl.startsWith('prisma+postgres://')) {
    return new PrismaClient({ accelerateUrl: databaseUrl })
  }

  return new PrismaClient({
    // Workers cannot reuse a TCP connection owned by a completed request.
    // Release every checked-out connection instead of caching it in the isolate.
    adapter: new PrismaPg({ connectionString: databaseUrl, maxUses: 1 }),
  })
}

export const prisma =
  globalForPrisma.prisma ??
  createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
