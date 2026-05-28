import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { api, type Vehicle } from "../api/client.js"

function VehiclesList() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    setError(null)
    api
      .listVehicles(page)
      .then((res) => {
        setVehicles(res.data)
        setTotalPages(res.total_pages)
        setTotal(res.total)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  async function handleDelete(id: number) {
    if (!confirm("Tem certeza que deseja excluir este veículo?")) return
    try {
      await api.deleteVehicle(id)
      setVehicles((prev) => prev.filter((v) => v.id !== id))
      setTotal((prev) => prev - 1)
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao excluir")
    }
  }

  if (loading) {
    return (
      <div className="glass-strong" style={{ padding: 64, textAlign: "center" }}>
        <div className="spinner" style={{ margin: "0 auto 16px" }} />
        <p className="text-secondary">Carregando veículos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="glass-strong" style={{ padding: 32 }}>
        <div className="error-box">{error}</div>
      </div>
    )
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Veículos</h1>
          <p className="text-secondary" style={{ fontSize: "0.85rem" }}>
            {total} veículo{total !== 1 ? "s" : ""} cadastrado{total !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="glass-strong empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 16, opacity: 0.3 }}>
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M9 12h6M12 9v6" strokeLinecap="round" />
          </svg>
          <p>Nenhum veículo cadastrado</p>
          <p style={{ marginTop: 8, fontSize: "0.85rem" }}>
            Clique em "Novo Veículo" para começar
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {vehicles.map((v, i) => (
            <div
              key={v.id}
              className="glass"
              style={{
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(34,197,94,0.2))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--primary)",
                    flexShrink: 0,
                  }}
                >
                  {v.plate.substring(0, 2)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{v.name}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                    <span>{v.plate}</span>
                    {(v.brand || v.model) && (
                      <>
                        <span>•</span>
                        <span>{[v.brand, v.model].filter(Boolean).join(" ")}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => navigate(`/vehicles/${v.id}/checklist`)}
                  className="btn btn-success"
                  style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                >
                  Checklist
                </button>
                <button
                  onClick={() => handleDelete(v.id)}
                  className="btn btn-danger"
                  style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div
          className="glass"
          style={{
            marginTop: 20,
            padding: "12px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn btn-ghost"
            style={{ padding: "6px 14px", fontSize: "0.8rem" }}
          >
            ← Anterior
          </button>
          <span className="text-secondary" style={{ fontSize: "0.85rem" }}>
            Página {page} de {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn btn-ghost"
            style={{ padding: "6px 14px", fontSize: "0.8rem" }}
          >
            Próxima →
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}

export default VehiclesList
