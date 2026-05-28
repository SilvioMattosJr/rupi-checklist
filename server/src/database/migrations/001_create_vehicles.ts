import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("vehicles", (table) => {
    table.increments("id").primary()
    table.string("plate", 10).notNullable().unique().index()
    table.string("name", 100).notNullable()
    table.string("brand", 50).nullable()
    table.string("model", 50).nullable()
    table.boolean("active").notNullable().defaultTo(true).index()
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now())
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now())
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("vehicles")
}
