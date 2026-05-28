import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "../api/client.js"

function VehicleForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    plate: "",
    name: "",
    brand: "",
    model: "",
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const vehicle = await api.createVehicle({
        plate: form.plate,
        name: form.name,
        brand: form.brand || undefined,
        model: form.model || undefined,
      })
      navigate(`/vehicles/${vehicle.id}/checklist`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      <h1 className="page-title" style={{ marginBottom: 24, textAlign: "center" }}>
        Novo Veículo
      </h1>

      <div className="glass-strong" style={{ padding: 32 }}>
        {error && (
          <div className="error-box" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label className="label">Placa *</label>
            <input
              name="plate"
              value={form.plate}
              onChange={handleChange}
              required
              maxLength={10}
              className="input"
              placeholder="ABC1234"
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label">Nome *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={100}
              className="input"
              placeholder="Fiorino Vermelha"
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="label">Marca</label>
            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              maxLength={50}
              className="input"
              placeholder="Fiat"
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label className="label">Modelo</label>
            <input
              name="model"
              value={form.model}
              onChange={handleChange}
              maxLength={50}
              className="input"
              placeholder="Fiorino"
            />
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
                  Salvando...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M13.5 4.5l-7 7L3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Salvar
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

export default VehicleForm
