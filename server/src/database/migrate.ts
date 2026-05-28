import db from "./connection.js"

const migrationFiles = [
  "./migrations/001_create_vehicles.js",
  "./migrations/002_create_checklists.js",
]

async function migrate() {
  const hasTable = await db.schema.hasTable("knex_migrations")
  if (!hasTable) {
    await db.schema.createTable("knex_migrations", (table) => {
      table.increments("id").primary()
      table.string("name", 255).notNullable().unique()
      table.timestamp("run_at").notNullable().defaultTo(db.fn.now())
    })
  }

  for (const file of migrationFiles) {
    const name = file.split("/").pop()!
    const alreadyRun = await db("knex_migrations").where({ name }).first()
    if (!alreadyRun) {
      try {
        const { up } = await import(file)
        await up(db)
        await db("knex_migrations").insert({ name })
        console.log(`Migration ${name} applied`)
      } catch (err) {
        console.error(`Migration ${name} failed:`, err)
        throw err
      }
    }
  }

  console.log("All migrations applied")
}

migrate()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => db.destroy())
