import { useEffect, useState } from "react";
import { api } from "../api";
import type { ShuttleStatus } from "../types";

export function ShuttlePage() {
  const [shuttle, setShuttle] = useState<ShuttleStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getShuttleStatus()
      .then(setShuttle)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load shuttle.")
      );
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Shuttle Status</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {shuttle && (
        <div className="card">
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Shuttle Identifier</div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>
                {shuttle.identifier}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Status</div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>
                {shuttle.status}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Battery</div>
              <div className="stat-value" style={{ fontSize: "1.25rem" }}>
                {shuttle.battery_percent}%
              </div>
              <div
                style={{
                  marginTop: "0.5rem",
                  height: "8px",
                  background: "#e2e8f0",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${shuttle.battery_percent}%`,
                    height: "100%",
                    background:
                      shuttle.battery_percent > 30 ? "#16a34a" : "#dc2626",
                  }}
                />
              </div>
            </div>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.85rem", margin: 0 }}>
            Last updated: {new Date(shuttle.updated_at).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}
