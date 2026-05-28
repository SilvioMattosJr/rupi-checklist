import { Router } from "express"
import type { Request, Response, NextFunction } from "express"
import {
  createVehicleSchema,
  paginationSchema,
} from "../validators/index.js"
import * as vehicleService from "../services/vehicle.js"
import { AppError } from "../middleware/error.js"

const router = Router()

router.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, per_page } = paginationSchema.parse(req.query)
      const result = await vehicleService.listVehicles(page, per_page)
      res.json(result)
    } catch (err) {
      next(err)
    }
  }
)

router.post(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const input = createVehicleSchema.parse(req.body)
      const vehicle = await vehicleService.createVehicle(input)
      res.status(201).json(vehicle)
    } catch (err) {
      next(err)
    }
  }
)

router.get(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id)
      if (!Number.isFinite(id)) throw new AppError(400, "Invalid vehicle ID")

      const vehicle = await vehicleService.getVehicleById(id)
      if (!vehicle) throw new AppError(404, "Vehicle not found")

      res.json(vehicle)
    } catch (err) {
      next(err)
    }
  }
)

router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id)
      if (!Number.isFinite(id)) throw new AppError(400, "Invalid vehicle ID")

      const vehicle = await vehicleService.getVehicleById(id)
      if (!vehicle) throw new AppError(404, "Vehicle not found")

      await vehicleService.softDeleteVehicle(id)
      res.status(204).send()
    } catch (err) {
      next(err)
    }
  }
)

export default router
