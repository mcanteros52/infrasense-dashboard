import { useState, useEffect } from "react";

const API_URL = "https://xp4i32fktl.execute-api.us-east-1.amazonaws.com/v1/clientes";

function badgeStyle(status) {
  if (status === "RED") return { background: "#FCEBEB", color: "#A32D2D", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 };
  if (status === "YELLOW") return { background: "#FAEEDA", color: "#633806", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 };
  if (status === "GREEN") return { background: "#EAF3DE", color: "#27500A", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 };
  return { background: "#F1EFE8", color: "#5F5E5A", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500 };
}

function badgeText(status) {
  if (status === "RED") return "CRITICO";
  if (status === "YELLOW") return "ATENCION";
  if (status === "GREEN") return "OK";
  return "DESCONOCIDO";
}

function borderColor(status) {
  if (status === "RED") return "#E24B4A";
  if (status === "YELLOW") return "#EF9F27";
  if (status === "GREEN") return "#639922";
  return "#888780";
}

function metricStatus(status) {
  if (status === "RED") return <span style={{ color: "#A32D2D", fontSize: 12 }}>ROJO</span>;
  if (status === "YELLOW") return <span style={{ color: "#854F0B", fontSize: 12 }}>AMARILLO</span>;
  if (status === "GREEN") return <span style={{ color: "#27500A", fontSize: 12 }}>OK</span>;
  return <span style={{ color: "#888780", fontSize: 12 }}>—</span>;
}

function formatTs(ts) {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch { return ts; }
}

function ClienteCard({ cliente }) {
  const [expanded, setExpanded] = useState(true);
  const disco = cliente.disco_pct || 0;

  return (
    <div style={{
      background: "#fff",
      border: "0.5px solid #e5e5e5",
      borderLeft: `3px solid ${borderColor(cliente.overall_status)}`,
      borderRadius: "0 12px 12px 0",
      padding: "1rem 1.25rem",
      marginBottom: 12,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 500, color: "#1a1a1a" }}>{cliente.client_id}</div>
          <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{cliente.hostname} · {cliente.os}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={badgeStyle(cliente.overall_status)}>{badgeText(cliente.overall_status)}</span>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#888", fontSize: 12, padding: "4px 8px" }}
          >
            {expanded ? "▲" : "▼"}
          </button>
        </div>
      </div>

      {expanded && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 12 }}>
            <div style={{ background: "#f8f8f8", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Disco</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{Math.round(disco)}%</div>
              <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{cliente.disco_libre_gb?.toFixed(1)} GB libres</div>
              <div style={{ marginTop: 6, height: 4, background: "#eee", borderRadius: 2 }}>
                <div style={{ height: 4, borderRadius: 2, width: `${Math.min(disco, 100)}%`, background: disco >= 90 ? "#E24B4A" : disco >= 75 ? "#EF9F27" : "#639922" }} />
              </div>
            </div>
            <div style={{ background: "#f8f8f8", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Backup</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{metricStatus(cliente.backup_status)}</div>
              <div style={{ fontSize: 10, color: "#bbb", marginTop: 2, lineHeight: 1.3 }}>{(cliente.backup_detail || "").substring(0, 30)}</div>
            </div>
            <div style={{ background: "#f8f8f8", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Red</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{metricStatus(cliente.red_status)}</div>
              <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{cliente.latencia_ms ? `${cliente.latencia_ms}ms` : "—"}</div>
            </div>
            <div style={{ background: "#f8f8f8", borderRadius: 8, padding: "8px 10px" }}>
              <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Alertas</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: cliente.alertas_count > 0 ? "#E24B4A" : "#639922" }}>{cliente.alertas_count}</div>
              <div style={{ fontSize: 11, color: "#aaa" }}>activas</div>
            </div>
          </div>

          {cliente.alertas && cliente.alertas.length > 0 && (
            <div style={{ borderTop: "0.5px solid #eee", paddingTop: 10 }}>
              {cliente.alertas.map((a, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "3px 0", fontSize: 12, color: "#666" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: a.severidad === "RED" ? "#E24B4A" : "#EF9F27", marginTop: 4, flexShrink: 0 }} />
                  <span>{a.mensaje}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ fontSize: 11, color: "#bbb", marginTop: 10 }}>
            Ultimo reporte: {formatTs(cliente.ultimo_reporte)}
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setClientes(data.clientes || []);
      setLastUpdate(new Date(data.timestamp));
    } catch (e) {
      setError("No se pudo conectar con AWS. Verificá tu conexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    const interval = setInterval(cargarDatos, 60000);
    return () => clearInterval(interval);
  }, []);

  const rojos = clientes.filter(c => c.overall_status === "RED").length;
  const verdes = clientes.filter(c => c.overall_status === "GREEN").length;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "2rem 1rem", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: 0, color: "#1a1a1a" }}>InfraSense</h1>
          <p style={{ fontSize: 13, color: "#888", margin: "4px 0 0" }}>
            {lastUpdate ? `Actualizado: ${lastUpdate.toLocaleString("es-AR")}` : "Cargando..."}
          </p>
        </div>
        <button
          onClick={cargarDatos}
          disabled={loading}
          style={{ fontSize: 13, padding: "7px 14px", borderRadius: 8, border: "0.5px solid #ddd", background: "#fff", cursor: "pointer", color: "#555" }}
        >
          {loading ? "Actualizando..." : "↻ Actualizar"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[
          { label: "Total clientes", value: clientes.length, color: "#1a1a1a" },
          { label: "Con alertas rojas", value: rojos, color: rojos > 0 ? "#A32D2D" : "#1a1a1a" },
          { label: "Sin problemas", value: verdes, color: verdes > 0 ? "#27500A" : "#1a1a1a" },
        ].map((s, i) => (
          <div key={i} style={{ background: "#f8f8f8", borderRadius: 8, padding: "1rem" }}>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 500, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {error && (
        <div style={{ background: "#FCEBEB", border: "0.5px solid #F09595", borderRadius: 8, padding: "1rem", marginBottom: 12, fontSize: 14, color: "#A32D2D" }}>
          {error}
        </div>
      )}

      {loading && clientes.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem", color: "#aaa", fontSize: 14 }}>
          Conectando con AWS...
        </div>
      )}

      {!loading && clientes.length === 0 && !error && (
        <div style={{ textAlign: "center", padding: "3rem", color: "#aaa", fontSize: 14 }}>
          Sin clientes conectados todavia
        </div>
      )}

      {clientes.map(c => <ClienteCard key={c.client_id} cliente={c} />)}

      <p style={{ fontSize: 11, color: "#ccc", textAlign: "center", marginTop: "2rem" }}>
        InfraSense — se actualiza automaticamente cada 60 segundos
      </p>
    </div>
  );
}