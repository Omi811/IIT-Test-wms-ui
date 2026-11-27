import { useEffect, useState } from "react";
import { api } from "../api";
import type { AuditorDashboardResponse } from "../types";

export function AuditorDashboardPage() {
  const [data, setData] = useState<AuditorDashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getAuditorDashboard()
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard."
        )
      );
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Auditor Dashboard</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Occupied Locations</div>
              <div className="stat-value">{data.summary.occupied}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Free Locations</div>
              <div className="stat-value">{data.summary.free}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Storage</div>
              <div className="stat-value">{data.summary.total_storage}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Utilization</div>
              <div className="stat-value">{data.summary.occupancy_percent}%</div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
              7-Day Occupancy &amp; Free Capacity
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
              Red = Occupied slots, Green = Free slots (out of 24 storage
              locations). Past 6 days use reproducible seeded snapshots; today
              reflects live stock count.
            </p>
            <div className="chart-bars" role="img" aria-label="7-day occupancy chart">
              {data.history.map((day) => {
                const occPct = (day.occupied_count / 24) * 100;
                const freePct = (day.free_count / 24) * 100;
                return (
                  <div key={day.date} className="chart-col">
                    <span className="chart-label">
                      {day.occupied_count}/{day.free_count}
                    </span>
                    <div
                      className="bar-stack"
                      title={`${day.date}: ${day.occupied_count} occupied, ${day.free_count} free`}
                    >
                      <div
                        className="bar-free"
                        style={{ height: `${freePct}%` }}
                      />
                      <div
                        className="bar-occupied"
                        style={{ height: `${occPct}%` }}
                      />
                    </div>
                    <span className="chart-label">{day.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
              Active Pallets in Storage ({data.pallets.length})
            </h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Pallet #</th>
                    <th>Barcode</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Loaded By</th>
                  </tr>
                </thead>
                <tbody>
                  {data.pallets.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No pallets currently in storage.</td>
                    </tr>
                  ) : (
                    data.pallets.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.location}</strong>
                        </td>
                        <td>{p.pallet_number}</td>
                        <td>{p.barcode}</td>
                        <td>{p.item_name}</td>
                        <td>{p.quantity}</td>
                        <td>{p.loaded_by_username || "System"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {data.movements && (
            <div className="card">
              <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
                Recent Movement Audit Trail ({data.movements.length})
              </h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Location</th>
                      <th>Pallet #</th>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Actor</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.movements.length === 0 ? (
                      <tr>
                        <td colSpan={7}>No movement events recorded yet.</td>
                      </tr>
                    ) : (
                      data.movements.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <span
                              className="role-badge"
                              style={{
                                borderColor:
                                  m.action === "LOAD"
                                    ? "var(--green-border)"
                                    : "var(--red-border)",
                                color:
                                  m.action === "LOAD"
                                    ? "var(--green-text)"
                                    : "var(--red-text)",
                              }}
                            >
                              {m.action}
                            </span>
                          </td>
                          <td style={{ fontFamily: "var(--mono)" }}>
                            {m.location_code}
                          </td>
                          <td style={{ fontFamily: "var(--mono)" }}>
                            {m.pallet_number}
                          </td>
                          <td>{m.item_name}</td>
                          <td>{m.quantity}</td>
                          <td>{m.actor_username || "System"}</td>
                          <td style={{ fontFamily: "var(--mono)", fontSize: "0.78rem" }}>
                            {new Date(m.created_at).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
