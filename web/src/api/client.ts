const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000"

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

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `HTTP ${res.status}`)
  }

  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  listVehicles(page = 1, perPage = 20) {
    return request<PaginatedResult<Vehicle>>(
      `/vehicles?page=${page}&per_page=${perPage}`
    )
  },

  getVehicle(id: number) {
    return request<Vehicle>(`/vehicles/${id}`)
  },

  createVehicle(data: {
    plate: string
    name: string
    brand?: string
    model?: string
  }) {
    return request<Vehicle>("/vehicles", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  deleteVehicle(id: number) {
    return request<void>(`/vehicles/${id}`, { method: "DELETE" })
  },

  listChecklists(vehicleId: number, page = 1, perPage = 20) {
    return request<PaginatedResult<Checklist>>(
      `/vehicles/${vehicleId}/checklists?page=${page}&per_page=${perPage}`
    )
  },

  getChecklist(id: number) {
    return request<Checklist>(`/checklists/${id}`)
  },

  getUploadUrl(vehicleId: number, contentType = "image/jpeg") {
    return request<{ url: string; key: string }>("/checklists/upload-url", {
      method: "POST",
      body: JSON.stringify({ vehicleId, contentType }),
    })
  },

  createChecklist(data: {
    vehicleId: number
    tires: "ok" | "attention" | "critical"
    oil: "ok" | "attention" | "critical"
    lights: "ok" | "attention" | "critical"
    notes?: string
    photoS3Key?: string
  }) {
    return request<Checklist>("/checklists", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },
}
