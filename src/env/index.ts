import { z } from 'zod'
import { config } from 'dotenv'

if (process.env.NODE_ENV === 'test') {
    config({ path: '.env.test' })
} else {
    config()
}

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('production'),
    DATABASE_CLIENT: z.enum(['sqlite3', 'pg']),
    PORT: z.coerce.number().default(6666),
    DATABASE_URL: z.string()
})

const _env = envSchema.safeParse(process.env)

if (_env.success === false) {
    console.error("Invalid environment variables!", _env.error.format())

    throw new Error('Invalid environment variables!')
}

export const env = _env.data