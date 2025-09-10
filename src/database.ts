import { knex as setupKnex, Knex } from "knex";
import { env } from './env'

export const config: { [key: string]: Knex.Config } = {
    development: {
        client: env.DATABASE_CLIENT,
        connection: env.DATABASE_URL,
        useNullAsDefault: true,
        migrations: {
            extension: 'ts',
            directory: './db/migrations'
        }
    },
    test: {
        client: env.DATABASE_CLIENT,
        connection: env.DATABASE_URL,
        useNullAsDefault: true,
        migrations: {
            extension: 'ts',
            directory: './db/migrations'
        }
    }
}

export const knex = setupKnex(config)