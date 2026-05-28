import db from "./connection.js"

export async function migrateOnStartup() {
  const hasTable = await db.schema.hasTable("knex_migrations")
  if (!hasTable) {
    await db.schema.createTable("knex_migrations", (table) => {
      table.increments("id").primary()
      table.string("name", 255).notNullable().unique()
      table.timestamp("run_at").notNullable().defaultTo(db.fn.now())
    })
  }

  const migrations = [
    { file: "./migrations/001_create_vehicles.js", name: "001_create_vehicles.js" },
    { file: "./migrations/002_create_checklists.js", name: "002_create_checklists.js" },
  ]

  for (const migration of migrations) {
    const alreadyRun = await db("knex_migrations")
      .where({ name: migration.name })
      .first()

    if (!alreadyRun) {
      try {
        const { up } = await import(migration.file)
        await up(db)
        await db("knex_migrations").insert({ name: migration.name })
        console.log(`Migration ${migration.name} applied`)
      } catch (err) {
        console.error(`Migration ${migration.name} failed:`, err)
        throw err
      }
    }
  }

  console.log("Migrations up to date")
}
