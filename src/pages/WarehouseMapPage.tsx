import { animate, stagger } from "animejs";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api";
import type { User, WarehouseLocation, WarehouseMapResponse } from "../types";

interface Props {
  user: User;
}

export function WarehouseMapPage({ user }: Props) {
  const [data, setData] = useState<WarehouseMapResponse | null>(null);
  const [selected, setSelected] = useState<WarehouseLocation | null>(null);
  const [loadOpen, setLoadOpen] = useState(false);
  const [destination, setDestination] = useState("");
  const [palletNumber, setPalletNumber] = useState("");
  const [barcode, setBarcode] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hasAnimatedRef = useRef(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  const canOperate = user.role === "TECHNICIAN" || user.role === "ADMIN";

  const fetchMap = useCallback(async () => {
    try {
      const res = await api.getWarehouseMap();
      setData(res);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load warehouse map.",
      });
    }
  }, []);

  useEffect(() => {
    fetchMap();
    const timer = window.setInterval(fetchMap, 3000);
    return () => window.clearInterval(timer);
  }, [fetchMap]);

  useEffect(() => {
    if (!data || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;
    animate(".stat-card", {
      translateY: [12, 0],
      opacity: [0, 1],
      delay: stagger(55),
      duration: 380,
      ease: "outExpo",
    });
    animate(".grid-cell", {
      scale: [0.92, 1],
      opacity: [0, 1],
      delay: stagger(18, { grid: [5, 5], from: "first" }),
      duration: 360,
      ease: "outExpo",
    });
  }, [data]);

  useEffect(() => {
    if ((selected || loadOpen) && modalRef.current) {
      animate(modalRef.current, {
        translateY: [18, 0],
        opacity: [0, 1],
        duration: 240,
        ease: "outExpo",
      });
    }
  }, [selected, loadOpen]);

  const freeLocations =
    data?.locations.filter((l) => l.status === "FREE").map((l) => l.code) ?? [];

  const recentPallets =
    data?.locations
      .filter((l) => l.pallet !== null)
      .map((l) => l.pallet!)
      .sort(
        (a, b) =>
          new Date(b.loaded_at).getTime() - new Date(a.loaded_at).getTime()
      )
      .slice(0, 5) ?? [];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  function openLoadDialog(presetLocation?: string) {
    setDestination(presetLocation || freeLocations[0] || "");
    setPalletNumber("");
    setBarcode("");
    setItemName("");
    setQuantity("1");
    setLoadOpen(true);
  }

  async function handleCopyBarcode(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  async function handleLoadSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.loadPallet({
        pallet_number: palletNumber,
        barcode,
        item_name: itemName,
        quantity: Number(quantity),
        destination,
      });
      setFeedback({ type: "success", text: res.message });
      setLoadOpen(false);
      await fetchMap();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load pallet.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnload(locationCode: string) {
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.unloadPallet(locationCode);
      setFeedback({ type: "success", text: res.message });
      setSelected(null);
      await fetchMap();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to unload pallet.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Warehouse Floor Map (5×5)</h1>
          <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
            Live shuttle control · Auto-syncs every 3 seconds
          </span>
        </div>
        {canOperate && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openLoadDialog()}
            disabled={freeLocations.length === 0}
          >
            Load Pallet
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
          role="status"
        >
          {feedback.text}
        </div>
      )}

      {data && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Storage Capacity</div>
            <div className="stat-value">{data.summary.total_storage}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Occupied</div>
            <div className="stat-value">{data.summary.occupied}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Free</div>
            <div className="stat-value">{data.summary.free}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="map-toolbar">
          <div className="legend">
            <div className="legend-item">
              <span className="legend-swatch swatch-transfer" />
              <span>A1 Transfer Point</span>
            </div>
            <div className="legend-item">
              <span className="legend-swatch swatch-free" />
              <span>Free (FREE)</span>
            </div>
            <div className="legend-item">
              <span className="legend-swatch swatch-occupied" />
              <span>Occupied (OCCUPIED)</span>
            </div>
          </div>

          <div className="search-box">
            <input
              type="search"
              aria-label="Search pallets"
              placeholder="Search pallet, barcode, item..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="warehouse-grid" role="grid" aria-label="Warehouse floor">
          {data?.locations.map((loc) => {
            const cls =
              loc.status === "TRANSFER"
                ? "cell-transfer"
                : loc.status === "OCCUPIED"
                ? "cell-occupied"
                : "cell-free";
            const stateLabel =
              loc.status === "TRANSFER"
                ? "TRANSFER"
                : loc.status === "OCCUPIED"
                ? "OCCUPIED"
                : "FREE";

            const isMatch =
              normalizedQuery.length > 0 &&
              loc.pallet !== null &&
              (loc.pallet.pallet_number.toLowerCase().includes(normalizedQuery) ||
                loc.pallet.barcode.toLowerCase().includes(normalizedQuery) ||
                loc.pallet.item_name.toLowerCase().includes(normalizedQuery) ||
                loc.code.toLowerCase().includes(normalizedQuery));

            const isDimmed = normalizedQuery.length > 0 && !isMatch;

            return (
              <button
                key={loc.code}
                type="button"
                className={`grid-cell ${cls} ${isMatch ? "cell-match" : ""} ${
                  isDimmed ? "cell-dimmed" : ""
                }`}
                data-testid={`cell-${loc.code}`}
                onClick={() => {
                  setCopied(false);
                  if (loc.status === "FREE" && canOperate) {
                    openLoadDialog(loc.code);
                  } else {
                    setSelected(loc);
                  }
                }}
              >
                <span className="cell-code">{loc.code}</span>
                <span className="cell-state">{stateLabel}</span>
                <span className="cell-sub">
                  {loc.pallet
                    ? loc.pallet.pallet_number
                    : loc.is_transfer_point
                    ? "Dock"
                    : "Empty"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {recentPallets.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0, marginBottom: "0.75rem", fontSize: "1.05rem" }}>
            Recent Floor Activity
          </h2>
          <div className="activity-list">
            {recentPallets.map((p) => (
              <div key={p.id} className="activity-item">
                <span>
                  <strong style={{ fontFamily: "var(--mono)" }}>{p.location}</strong> ·{" "}
                  {p.pallet_number} ({p.item_name} × {p.quantity})
                </span>
                <span style={{ fontFamily: "var(--mono)", fontSize: "0.75rem", color: "var(--muted)" }}>
                  {new Date(p.loaded_at).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div
            ref={modalRef}
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Location {selected.code}</h2>
            {selected.is_transfer_point ? (
              <p style={{ color: "var(--muted)", margin: 0 }}>
                <strong style={{ color: "var(--text)" }}>A1 Transfer Point:</strong>{" "}
                Pallets enter and leave the warehouse here. Unloading returns a
                pallet to A1 and removes it from stock.
              </p>
            ) : selected.pallet ? (
              <>
                <div className="route-pill">
                  <span>{selected.code}</span>
                  <span>➔</span>
                  <span>A1 (on Unload)</span>
                </div>
                <div className="sheet-rows">
                  <div className="sheet-row">
                    <span className="sheet-key">Pallet Number</span>
                    <span className="sheet-val">{selected.pallet.pallet_number}</span>
                  </div>
                  <div className="sheet-row">
                    <span className="sheet-key">Barcode</span>
                    <span className="sheet-val">
                      {selected.pallet.barcode}
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleCopyBarcode(selected.pallet!.barcode)}
                      >
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </span>
                  </div>
                  <div className="sheet-row">
                    <span className="sheet-key">Item</span>
                    <span className="sheet-val">{selected.pallet.item_name}</span>
                  </div>
                  <div className="sheet-row">
                    <span className="sheet-key">Quantity</span>
                    <span className="sheet-val">{selected.pallet.quantity}</span>
                  </div>
                  <div className="sheet-row">
                    <span className="sheet-key">Loaded By</span>
                    <span className="sheet-val">
                      {selected.pallet.loaded_by_username || "System"}
                    </span>
                  </div>
                  <div className="sheet-row">
                    <span className="sheet-key">Loaded At</span>
                    <span className="sheet-val">
                      {new Date(selected.pallet.loaded_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p style={{ color: "var(--muted)", margin: 0 }}>
                This storage location is currently free.
              </p>
            )}

            <div className="modal-actions">
              {canOperate && selected.status === "OCCUPIED" && (
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={submitting}
                  onClick={() => handleUnload(selected.code)}
                >
                  {submitting ? "Unloading..." : "Unload"}
                </button>
              )}
              <button
                type="button"
                className="btn"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {loadOpen && (
        <div className="modal-backdrop" onClick={() => setLoadOpen(false)}>
          <div
            ref={modalRef}
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Load Pallet (via A1)</h2>
            <div className="route-pill">
              <span>A1 Dock</span>
              <span>➔</span>
              <span>{destination || "—"}</span>
            </div>
            <form onSubmit={handleLoadSubmit}>
              <div className="form-group">
                <label htmlFor="pallet_number">Pallet Number</label>
                <input
                  id="pallet_number"
                  value={palletNumber}
                  onChange={(e) => setPalletNumber(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="barcode">Barcode</label>
                <input
                  id="barcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="item_name">Item / Product Name</label>
                <input
                  id="item_name"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="quantity">Quantity</label>
                <input
                  id="quantity"
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="destination">Destination Storage Location</label>
                <select
                  id="destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                >
                  {freeLocations.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setLoadOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Loading..." : "Submit Load"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
