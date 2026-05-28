import knex from "knex"
import type { Knex } from "knex"

function getConfig(): Knex.Config {
  if (process.env.DATABASE_URL) {
    return {
      client: "pg",
      connection: process.env.DATABASE_URL,
      pool: { min: 2, max: 10 },
    }
  }

  return {
    client: "better-sqlite3",
    connection: {
      filename: "./data/rupi_checklist.db",
    },
    useNullAsDefault: true,
  }
}

const db = knex(getConfig())

export default db
