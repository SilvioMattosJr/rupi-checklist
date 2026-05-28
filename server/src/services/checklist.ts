import db from "../database/connection.js"
import type { Checklist, PaginatedResult } from "../types/index.js"

export async function listChecklistsByVehicle(
  vehicleId: number,
  page: number,
  perPage: number
): Promise<PaginatedResult<Checklist>> {
  const query = db("checklists").where("vehicle_id", vehicleId)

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

export async function getChecklistById(
  id: number
): Promise<Checklist | undefined> {
  return db("checklists").where({ id }).first()
}

export async function createChecklist(input: {
  vehicleId: number
  tires: "ok" | "attention" | "critical"
  oil: "ok" | "attention" | "critical"
  lights: "ok" | "attention" | "critical"
  notes?: string | null
  photoS3Key?: string | null
}): Promise<Checklist> {
  const [checklist] = await db("checklists")
    .insert({
      vehicle_id: input.vehicleId,
      tires: input.tires,
      oil: input.oil,
      lights: input.lights,
      notes: input.notes ?? null,
      photo_s3_key: input.photoS3Key ?? null,
    })
    .returning("*")

  return checklist
}
