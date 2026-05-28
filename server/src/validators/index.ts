import { z } from "zod"

export const createVehicleSchema = z.object({
  plate: z
    .string()
    .min(4, "Placa deve ter no mínimo 4 caracteres")
    .max(10, "Placa deve ter no máximo 10 caracteres")
    .transform((v) => v.toUpperCase()),
  name: z.string().min(1, "Nome é obrigatório").max(100),
  brand: z.string().max(50).optional().nullable(),
  model: z.string().max(50).optional().nullable(),
})

export const createChecklistSchema = z.object({
  vehicleId: z.number().int().positive(),
  tires: z.enum(["ok", "attention", "critical"]),
  oil: z.enum(["ok", "attention", "critical"]),
  lights: z.enum(["ok", "attention", "critical"]),
  notes: z.string().max(500).optional().nullable(),
  photoS3Key: z.string().max(255).optional().nullable(),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(20),
})
