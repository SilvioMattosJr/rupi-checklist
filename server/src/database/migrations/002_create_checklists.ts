import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("checklists", (table) => {
    table.increments("id").primary()
    table
      .integer("vehicle_id")
      .notNullable()
      .unsigned()
      .references("id")
      .inTable("vehicles")
      .onDelete("CASCADE")
      .index()
    table.enu("tires", ["ok", "attention", "critical"]).notNullable()
    table.enu("oil", ["ok", "attention", "critical"]).notNullable()
    table.enu("lights", ["ok", "attention", "critical"]).notNullable()
    table.string("notes", 500).nullable()
    table.string("photo_s3_key", 255).nullable()
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now())
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("checklists")
}
