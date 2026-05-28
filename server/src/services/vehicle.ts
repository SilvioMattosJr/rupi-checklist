import db from "../database/connection.js"
import type { Vehicle, PaginatedResult } from "../types/index.js"

export async function listVehicles(
  page: number,
  perPage: number
): Promise<PaginatedResult<Vehicle>> {
  const query = db("vehicles").where("active", true)

  const countResult = await query.clone().count("*").first()
  const total = Number(Object.values(countResult ?? {})[0] ?? 0)

  const data = await query
    .clone()
    .orderBy("created_at", "desc")
    .limit(perPage)
    .offset((page - 1) * perPage)
    .select()

  return {
    data,
    total,
    page,
    per_page: perPage,
    total_pages: Math.ceil(total / perPage),
  }
}

export async function getVehicleById(
  id: number
): Promise<Vehicle | undefined> {
  return db("vehicles").where({ id, active: true }).first()
}

export async function createVehicle(input: {
  plate: string
  name: string
  brand?: string | null
  model?: string | null
}): Promise<Vehicle> {
  const [vehicle] = await db("vehicles")
    .insert({
      plate: input.plate,
      name: input.name,
      brand: input.brand ?? null,
      model: input.model ?? null,
    })
    .returning("*")

  return vehicle
}

export async function softDeleteVehicle(id: number): Promise<void> {
  await db("vehicles")
    .where({ id })
    .update({ active: false, updated_at: db.fn.now() })
}
