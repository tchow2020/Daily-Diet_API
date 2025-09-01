import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.createTable('meals', (table) => {
        table.uuid('id').primary()
        table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
        table.text('name').nullable()
        table.text('descrition').nullable()
        table.timestamp('date_time').notNullable()
        table.boolean('is_on_diet').notNullable()
    })
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTable('meals')
}

