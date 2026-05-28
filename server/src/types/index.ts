import type { z } from "zod"
import type {
  createVehicleSchema,
  createChecklistSchema,
} from "../validators/index.js"

export type Vehicle = {
  id: number
  plate: string
  name: string
  brand: string | null
  model: string | null
  active: boolean
  created_at: string
  updated_at: string
}

export type Checklist = {
  id: number
  vehicle_id: number
  tires: "ok" | "attention" | "critical"
  oil: "ok" | "attention" | "critical"
  lights: "ok" | "attention" | "critical"
  notes: string | null
  photo_s3_key: string | null
  created_at: string
}

export type PaginatedResult<T> = {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>
export type CreateChecklistInput = z.infer<typeof createChecklistSchema>
