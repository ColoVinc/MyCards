import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { db } from '#/db/index'
import * as schema from '#/db/schema'

/**
 * Ogni anteprima Vercel ha un indirizzo diverso da BETTER_AUTH_URL: fuori dalla
 * produzione si accettano anche quelli assegnati a questo deploy, e solo quelli.
 */
const previewOrigins =
  process.env.VERCEL_ENV === 'preview'
    ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
        .filter(Boolean)
        .map((host) => `https://${host}`)
    : []

export const auth = betterAuth({
  trustedOrigins: previewOrigins,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 20,
  },
  plugins: [tanstackStartCookies()],
})

export type AuthSession = typeof auth.$Infer.Session
