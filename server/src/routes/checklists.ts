import { Router } from "express"
import type { Request, Response, NextFunction } from "express"
import {
  createChecklistSchema,
  paginationSchema,
} from "../validators/index.js"
import * as checklistService from "../services/checklist.js"
import * as vehicleService from "../services/vehicle.js"
import * as s3Service from "../services/s3.js"
import { AppError } from "../middleware/error.js"
import { z } from "zod"

const router = Router()

router.get(
  "/vehicles/:vehicleId/checklists",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const vehicleId = Number(req.params.vehicleId)
      if (!Number.isFinite(vehicleId))
        throw new AppError(400, "Invalid vehicle ID")

      const vehicle = await vehicleService.getVehicleById(vehicleId)
      if (!vehicle) throw new AppError(404, "Vehicle not found")

      const { page, per_page } = paginationSchema.parse(req.query)
      const result = await checklistService.listChecklistsByVehicle(
        vehicleId,
        page,
        per_page
      )
      res.json(result)
    } catch (err) {
      next(err)
    }
  }
)

const uploadUrlSchema = z.object({
  vehicleId: z.number().int().positive(),
  contentType: z.string().default("image/jpeg"),
})

router.post(
  "/checklists/upload-url",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { vehicleId, contentType } = uploadUrlSchema.parse(req.body)
      const vehicle = await vehicleService.getVehicleById(vehicleId)
      if (!vehicle) throw new AppError(404, "Vehicle not found")

      const key = s3Service.generateS3Key(vehicleId)
      const url = await s3Service.generateUploadUrl(key, contentType)

      res.json({ url, key })
    } catch (err) {
      next(err)
    }
  }
)

router.post(
  "/checklists",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = createChecklistSchema.parse(req.body)

      const vehicle = await vehicleService.getVehicleById(input.vehicleId)
      if (!vehicle) throw new AppError(404, "Vehicle not found")

      const checklist = await checklistService.createChecklist(input)
      res.status(201).json(checklist)
    } catch (err) {
      next(err)
    }
  }
)

router.get(
  "/checklists/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id)
      if (!Number.isFinite(id))
        throw new AppError(400, "Invalid checklist ID")

      const checklist = await checklistService.getChecklistById(id)
      if (!checklist) throw new AppError(404, "Checklist not found")

      res.json(checklist)
    } catch (err) {
      next(err)
    }
  }
)

export default router
