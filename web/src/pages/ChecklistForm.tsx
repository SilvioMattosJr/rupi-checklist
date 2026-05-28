import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { api, type Vehicle } from "../api/client.js"

type Status = "ok" | "attention" | "critical"

const STATUS_OPTIONS: { value: Status; label: string; color: string }[] = [
  { value: "ok", label: "OK", color: "var(--success)" },
  { value: "attention", label: "Atenção", color: "var(--warning)" },
  { value: "critical", label: "Crítico", color: "var(--danger)" },
]

function ChecklistForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [loadingVehicle, setLoadingVehicle] = useState(true)

  const [tires, setTires] = useState<Status>("ok")
  const [oil, setOil] = useState<Status>("ok")
  const [lights, setLights] = useState<Status>("ok")
  const [notes, setNotes] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState(false)

  useEffect(() => {
    if (!id) return
    api
      .getVehicle(Number(id))
      .then((v) => setVehicle(v))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingVehicle(false))
  }, [id])

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!vehicle) return
    setSaving(true)
    setError(null)

    try {
      let photoS3Key: string | undefined

      if (photo) {
        setUploadProgress(true)
        const { url, key } = await api.getUploadUrl(vehicle.id, photo.type)
        await fetch(url, {
          method: "PUT",
          body: photo,
          headers: { "Content-Type": photo.type },
        })
        photoS3Key = key
        setUploadProgress(false)
      }

      await api.createChecklist({
        vehicleId: vehicle.id,
        tires,
        oil,
        lights,
        notes: notes || undefined,
        photoS3Key,
      })

      navigate("/")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar checklist")
      setUploadProgress(false)
    } finally {
      setSaving(false)
    }
  }

  function statusColor(value: Status): string {
    switch (value) {
      case "ok": return "var(--success)";
      case "attention": return "var(--warning)";
      case "critical": return "var(--danger)";
    }
  }

  if (loadingVehicle) {
    return (
      <div className="glass-strong" style={{ padding: 64, textAlign: "center" }}>
        <div className="spinner" style={{ margin: "0 auto 16px" }} />
        <p className="text-secondary">Carregando veículo...</p>
      </div>
    )
  }

  if (error && !vehicle) {
    return (
      <div className="glass-strong" style={{ padding: 32 }}>
        <div className="error-box">{error}</div>
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="glass-strong" style={{ padding: 32 }}>
        <p className="text-secondary">Veículo não encontrado.</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 520, margin: "0 auto" }}>
      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <h1 className="page-title" style={{ marginBottom: 4 }}>
          Checklist
        </h1>
        <p className="text-secondary" style={{ fontSize: "0.9rem" }}>
          {vehicle.name} • {vehicle.plate}
        </p>
      </div>

      <div className="glass-strong" style={{ padding: 32 }}>
        {error && (
          <div className="error-box" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Tires */}
          <div style={{ marginBottom: 24 }}>
            <label className="label" style={{ marginBottom: 10 }}>
              Pneus
            </label>
            <div className="status-group">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTires(opt.value)}
                  className={`status-btn${tires === opt.value ? " active" : ""}`}
                  style={
                    tires === opt.value
                      ? { color: statusColor(opt.value), borderColor: statusColor(opt.value), background: `${opt.color}15` }
                      : {}
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Oil */}
          <div style={{ marginBottom: 24 }}>
            <label className="label" style={{ marginBottom: 10 }}>
              Óleo
            </label>
            <div className="status-group">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setOil(opt.value)}
                  className={`status-btn${oil === opt.value ? " active" : ""}`}
                  style={
                    oil === opt.value
                      ? { color: statusColor(opt.value), borderColor: statusColor(opt.value), background: `${opt.color}15` }
                      : {}
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lights */}
          <div style={{ marginBottom: 24 }}>
            <label className="label" style={{ marginBottom: 10 }}>
              Luzes
            </label>
            <div className="status-group">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setLights(opt.value)}
                  className={`status-btn${lights === opt.value ? " active" : ""}`}
                  style={
                    lights === opt.value
                      ? { color: statusColor(opt.value), borderColor: statusColor(opt.value), background: `${opt.color}15` }
                      : {}
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: 24 }}>
            <label className="label" style={{ marginBottom: 6 }}>
              Observações
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={3}
              className="textarea"
              placeholder="Qualquer observação relevante..."
            />
          </div>

          {/* Photo */}
          <div style={{ marginBottom: 28 }}>
            <label className="label" style={{ marginBottom: 6 }}>
              Foto
            </label>
            <div className="file-input">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
              />
            </div>
            {photoPreview && (
              <div
                className="glass"
                style={{
                  marginTop: 12,
                  padding: 8,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <img
                  src={photoPreview}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxHeight: 200,
                    objectFit: "cover",
                    borderRadius: 8,
                    display: "block",
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              {saving ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16 }} />
                  {uploadProgress ? "Enviando foto..." : "Salvando..."}
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13.5 4.5l-7 7L3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Salvar Checklist
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="btn btn-ghost"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ChecklistForm
