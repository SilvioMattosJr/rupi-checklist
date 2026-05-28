import { Routes, Route, Link, useLocation } from "react-router-dom"
import VehiclesList from "./pages/VehiclesList.js"
import VehicleForm from "./pages/VehicleForm.js"
import ChecklistForm from "./pages/ChecklistForm.js"

function App() {
  const location = useLocation()
  const isHome = location.pathname === "/"

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "0 16px" }}>
      <header
        className="glass"
        style={{
          marginTop: 24,
          marginBottom: 32,
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          to="/"
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 12 }}
        >
          <span
            style={{
              width: 32,
              height: 32,
              background: "linear-gradient(135deg, #6366f1, #22c55e)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            R
          </span>
          <span style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text)" }}>
            Rupi Fleet
          </span>
        </Link>

        {isHome && (
          <Link to="/vehicles/new" className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Novo Veículo
          </Link>
        )}
      </header>

      <main style={{ paddingBottom: 48 }}>
        <Routes>
          <Route path="/" element={<VehiclesList />} />
          <Route path="/vehicles/new" element={<VehicleForm />} />
          <Route path="/vehicles/:id/checklist" element={<ChecklistForm />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
