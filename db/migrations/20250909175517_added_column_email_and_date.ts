import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable('users', (table) => {
        table.string('email').nullable().unique().after('name');
        table.timestamp('created_at').nullable();
        table.timestamp('updated_at').nullable();
    })
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.alterTable('users', (table) => {
        table.dropColumn('email');
        table.dropColumn('created_at');
        table.dropColumn('updated_at');
    })
}

