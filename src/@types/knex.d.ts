import { Knex } from 'knex'

declare module 'knex/types/tables' {
    export interface Tables {
        users: {
            id: string,
            name: string,
            email: string,
            session_id?: string,
            created_at: date,
            updated_at: date,
        }

        meals: {
            id: string,
            user_id: string,
            name: string,
            description: string,
            date: string,
            is_on_diet: boolean,
            created_at: date,
            updated_at: date,
        }
    }
}