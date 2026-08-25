"use client";
import { useState, useEffect, useCallback } from "react";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging,
  Scrolling, Selection,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const field = (label, val) => (
  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
    <span style={{ width: 160, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>{val ?? "—"}</span>
  </div>
);

export default function PRTenants() {
  const [search, setSearch]       = useState("");
  const [tenants, setTenants]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [selected, setSelected]   = useState(null);
  const [detail, setDetail]       = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchTenants = useCallback(async () => {
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.TENANT_SEARCH) + `?name=${encodeURIComponent(search)}`;
    console.log("📋 [PRTenants] GET TenantSearch →", url);
    try {
      const res  = await fetch(url);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRTenants] TenantSearch rows:", data.length, data);
      setTenants(data);
    } catch (e) { console.error("❌ [PRTenants] TenantSearch error:", e); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchTenants(); }, []);

  const handleRowClick = async (e) => {
    const row = e.data;
    setSelected(row);
    setDetailLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.TENANT_VIEW);
    const body = { tenantID: row.iD ?? row.id ?? row.ID };
    console.log("📋 [PRTenants] POST TenantView →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      console.log("✅ [PRTenants] TenantView:", json.data);
      setDetail(json.data);
    } catch (e) { console.error("❌ [PRTenants] TenantView error:", e); }
    finally { setDetailLoading(false); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "12px 16px", gap: 12 }}>
      {/* toolbar */}
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === "Enter" && fetchTenants()}
          placeholder="Search tenant name…"
          style={{ padding: "4px 10px", fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4, width: 260 }}
        />
        <button onClick={fetchTenants}
          style={{ padding: "4px 14px", fontSize: 13, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
          Search
        </button>
      </div>

      {/* split */}
      <div style={{ display: "flex", gap: 12, flex: 1, overflow: "hidden" }}>
        {/* left — grid */}
        <div style={{ flex: "0 0 55%", overflow: "auto", border: "1px solid #e5e7eb", borderRadius: 6 }}>
          <DataGrid
            dataSource={tenants}
            showBorders={false}
            hoverStateEnabled
            onRowClick={handleRowClick}
            loadPanel={{ enabled: loading }}
            noDataText={loading ? "Loading…" : "No tenants found"}
            height="100%"
          >
            <Selection mode="single" />
            <FilterRow visible />
            <SearchPanel visible />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="name"           caption="Tenant Name"      width={220} />
            <Column dataField="typeOfBusiness" caption="Type of Business" width={180} />
            <Column dataField="commenced"      caption="First Lease"      dataType="date" width={120} />
            <Column dataField="active"         caption="Active"           dataType="boolean" width={70} />
          </DataGrid>
        </div>

        {/* right — detail */}
        <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, padding: 16, background: "#fafafa", overflow: "auto" }}>
          {!selected && <p style={{ color: "#9ca3af", fontSize: 13 }}>Select a tenant to view details.</p>}
          {selected && detailLoading && <p style={{ color: "#9ca3af", fontSize: 13 }}>Loading…</p>}
          {detail && !detailLoading && (
            <>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, color: "#1e293b" }}>{detail.name}</div>
              {field("Type of Business", detail.typeOfBusiness)}
              {field("Phone",            detail.phone)}
              {field("Phone 2",          detail.phone2)}
              {field("Contact",          detail.contact)}
              {field("ID / Reg No",      detail.identificationNo)}
              {field("First Lease Date", detail.firstLeaseStartDate ? new Date(detail.firstLeaseStartDate).toLocaleDateString() : null)}
              {field("Account ID",       detail.accountID)}
              {field("Active",           detail.active ? "Yes" : "No")}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
