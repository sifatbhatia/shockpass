import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import Apple from 'next-auth/providers/apple'
import { prisma } from './prisma'
import { isAddress, verifyMessage } from 'viem'
import { UserRole } from '@/generated/prisma/enums'

const SHOWCASE_ORGANIZER_ID = 'showcase_organizer'
const SHOWCASE_ORGANIZER_EMAIL = 'organizer@willcall.example'
const SHOWCASE_ORGANIZER_NAME = 'WillCall demo organizer'

// Never expose shared-identity access against a personal or production database.
function showcaseSignInEnabled() {
  if (process.env.WILLCALL_MODE !== 'prototype' || process.env.WILLCALL_DATABASE_KIND !== 'showcase') return false
  if (!process.env.DATABASE_URL) return false

  try {
    const databaseUrl = new URL(process.env.DATABASE_URL)
    return (databaseUrl.protocol === 'postgresql:' || databaseUrl.protocol === 'postgres:') && databaseUrl.pathname === '/willcall'
  } catch {
    return false
  }
}

async function getShowcaseOrganizer() {
  if (!showcaseSignInEnabled()) return null

  const user = await prisma.user.findUnique({
    where: { id: SHOWCASE_ORGANIZER_ID },
    select: { id: true, email: true, name: true, role: true },
  })
  if (!user || user.id !== SHOWCASE_ORGANIZER_ID || user.email !== SHOWCASE_ORGANIZER_EMAIL || user.role !== UserRole.ORGANIZER) return null

  // The organizer profile is editable, but the shared session label stays explicit.
  return { ...user, name: SHOWCASE_ORGANIZER_NAME }
}

type AuthUser = {
  role?: string
  walletAddress?: string | null
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
      role: string
      walletAddress?: string | null
    }
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    id: string
    role: string
    walletAddress?: string | null
    prototype?: boolean
  }
}

export const { handlers, auth } = NextAuth({
  providers: [
    // Browser-local preview needs no server credentials provider. Typed email
    // alone must never create a signed session or claim an existing account.
    ...(showcaseSignInEnabled()
      ? [Credentials({
          id: 'prototype',
          name: 'Shared prototype workspace',
          credentials: {},
          async authorize() {
            try {
              const user = await getShowcaseOrganizer()
              if (!user) return null
              return { ...user, image: null, walletAddress: null }
            } catch {
              return null
            }
          },
        })]
      : []),
    Credentials({
      id: 'wallet',
      name: 'Wallet',
      credentials: {
        message: { label: 'Message', type: 'text' },
        signature: { label: 'Signature', type: 'text' },
        address: { label: 'Address', type: 'text' },
      },
      async authorize(credentials) {
        const { address, signature, message } = credentials
        if (typeof address !== 'string' || !isAddress(address)) return null
        if (typeof signature !== 'string' || !/^0x(?:[0-9a-fA-F]{2})+$/.test(signature)) return null
        if (typeof message !== 'string' || !message.trim()) return null

        try {
          const valid = await verifyMessage({ address, message, signature: signature as `0x${string}` })
          if (!valid) return null
        } catch {
          // Malformed or unsupported signatures are failed sign-ins, not errors.
          return null
        }

        let user = await prisma.user.findUnique({ where: { walletAddress: address.toLowerCase() } })
        if (!user) {
          user = await prisma.user.create({
            data: {
              walletAddress: address.toLowerCase(),
              name: `${address.slice(0, 6)}...${address.slice(-4)}`,
              authProvider: 'WALLET',
            },
          })
        }

        return { id: user.id, email: user.email, name: user.name, image: user.avatarUrl, role: user.role, walletAddress: user.walletAddress }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.APPLE_CLIENT_ID && process.env.APPLE_CLIENT_SECRET
      ? [
          Apple({
            clientId: process.env.APPLE_CLIENT_ID,
            clientSecret: process.env.APPLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger }) {
      if (user) token.prototype = account?.provider === 'prototype'

      if (token.prototype) {
        // Recheck isolation and the seeded role on session reads and updates.
        // A changed role must never turn the shared identity into an admin.
        if ((user && user.id !== SHOWCASE_ORGANIZER_ID) || (!user && token.id !== SHOWCASE_ORGANIZER_ID)) return null
        try {
          const organizer = await getShowcaseOrganizer()
          if (!organizer) return null
          token.id = organizer.id
          token.email = organizer.email
          token.name = organizer.name
          token.picture = null
          token.role = UserRole.ORGANIZER
          token.walletAddress = null
          return token
        } catch {
          return null
        }
      }

      if (user) {
        const authUser = user as AuthUser
        token.id = user.id!
        token.role = authUser.role || 'ATTENDEE'
        token.walletAddress = authUser.walletAddress || null
      }

      if (token.id && (trigger === 'update' || !user)) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { role: true, walletAddress: true },
        })
        if (dbUser) {
          token.role = dbUser.role
          token.walletAddress = dbUser.walletAddress
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.walletAddress = token.walletAddress
      }
      return session
    },
  },
  pages: {
    signIn: '/auth',
    error: '/auth',
  },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
})
