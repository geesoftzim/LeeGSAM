"use client";
import { useState } from "react";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const today = () => new Date().toISOString().slice(0, 10);

const field = (label, value, detail) => (
  <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
    <span style={{ width: 160, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: 12, fontWeight: 500, color: "#111827" }}>{value ?? "—"}</span>
    {detail && <span style={{ fontSize: 11, color: "#94a3b8" }}>{detail}</span>}
  </div>
);

export default function PRIncomeDistribution() {
  const [propertySearch, setPropertySearch]  = useState("");
  const [properties, setProperties]          = useState([]);
  const [selectedProp, setSelectedProp]      = useState(null);
  const [propDetail, setPropDetail]          = useState(null);
  const [searching, setSearching]            = useState(false);

  const [form, setForm] = useState({
    distributionAmount: "", valueDate: today(),
    isRentalDistribution: false, tenantID: 0,
  });
  const [saving, setSaving]   = useState(false);
  const [result, setResult]   = useState(null);

  const searchProps = async () => {
    setSearching(true);
    setSelectedProp(null); setPropDetail(null); setResult(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH) + `?name=${encodeURIComponent(propertySearch)}`;
    console.log("📋 [PRIncomeDistribution] GET PropertySearch →", url);
    try {
      const res  = await fetch(url);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRIncomeDistribution] PropertySearch rows:", data.length, data);
      setProperties(data);
    } catch (e) { console.error("❌ [PRIncomeDistribution] PropertySearch error:", e); }
    finally { setSearching(false); }
  };

  const selectProperty = async (p) => {
    setSelectedProp(p); setResult(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_VIEW);
    const body = { propertyID: p.iD ?? p.id ?? p.ID, valueDate: today() };
    console.log("📋 [PRIncomeDistribution] POST PropertyView →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      console.log("✅ [PRIncomeDistribution] PropertyView:", json.data);
      setPropDetail(json.data);
    } catch (e) { console.error("❌ [PRIncomeDistribution] PropertyView error:", e); }
  };

  const handleCreate = async () => {
    if (!selectedProp) return alert("Select a property first.");
    if (!form.distributionAmount) return alert("Enter distribution amount.");
    setSaving(true); setResult(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.INCOME_DISTRIBUTION_CREATE);
    const body = {
      propertyID:           selectedProp.iD ?? selectedProp.id ?? selectedProp.ID,
      distributionAmount:   Number(form.distributionAmount),
      valueDate:            form.valueDate,
      isRentalDistribution: form.isRentalDistribution,
      tenantID:             Number(form.tenantID) || 0,
    };
    console.log("📋 [PRIncomeDistribution] POST IncomeDistributionCreate →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      console.log("✅ [PRIncomeDistribution] IncomeDistributionCreate response:", json);
      setResult(json);
    } catch (e) {
      console.error("❌ [PRIncomeDistribution] IncomeDistributionCreate error:", e);
      setResult({ status: "Error", message: e.message });
    }
    finally { setSaving(false); }
  };

  const inp = (label, key, type = "text") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 160 }}>
      <label style={{ fontSize: 11, color: "#6b7280" }}>{label}</label>
      <input type={type} value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: type === "checkbox" ? e.target.checked : e.target.value }))}
        style={{ padding: "4px 8px", fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4 }} />
    </div>
  );

  return (
    <div style={{ display: "flex", gap: 16, height: "100%", padding: "12px 16px" }}>
      {/* left: property search */}
      <div style={{ width: 300, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>1. Select Property</div>
        <div style={{ display: "flex", gap: 6 }}>
          <input value={propertySearch} onChange={e => setPropertySearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchProps()}
            placeholder="Property name…"
            style={{ flex: 1, padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
          <button onClick={searchProps} disabled={searching}
            style={{ padding: "4px 10px", fontSize: 12, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            {searching ? "…" : "Search"}
          </button>
        </div>
        <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "auto" }}>
          {properties.map(p => (
            <div key={p.iD ?? p.id ?? p.ID}
              onClick={() => selectProperty(p)}
              style={{
                padding: "7px 10px", fontSize: 12, cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                background: selectedProp?.iD === p.iD ? "#dbeafe" : "transparent",
              }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ color: "#6b7280", fontSize: 11 }}>{p.propertyTypeName} · {p.sectorName}</div>
            </div>
          ))}
          {properties.length === 0 && <p style={{ padding: 10, color: "#9ca3af", fontSize: 12 }}>No results</p>}
        </div>
      </div>

      {/* right: property details + form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
        {/* property detail */}
        <div style={{ padding: 14, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 10 }}>Property Details</div>
          {propDetail ? (<>
            {field("Name",            propDetail.name)}
            {field("Address",         [propDetail.address, propDetail.address2, propDetail.address3].filter(Boolean).join(", "))}
            {field("Number of Units", propDetail.numberOfUnits)}
            {field("Unit Price",      propDetail.currentUnitPrice?.toFixed(4))}
            {field("Property Value",  propDetail.propertyValue?.toFixed(2))}
            {field("Available Bal",   propDetail.availableBalance?.toFixed(2))}
          </>) : <p style={{ color: "#9ca3af", fontSize: 12 }}>Select a property above.</p>}
        </div>

        {/* distribution form */}
        <div style={{ padding: 14, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 12 }}>2. Create Income Distribution</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
            {inp("Distribution Amount", "distributionAmount", "number")}
            {inp("Value Date",          "valueDate",          "date")}
            {inp("Tenant ID (opt)",     "tenantID",           "number")}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label style={{ fontSize: 11, color: "#6b7280" }}>Rental Distribution?</label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginTop: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={form.isRentalDistribution}
                  onChange={e => setForm(f => ({ ...f, isRentalDistribution: e.target.checked }))} />
                Yes
              </label>
            </div>
            <button onClick={handleCreate} disabled={saving || !selectedProp}
              style={{ padding: "5px 20px", fontSize: 13, background: "#10b981", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", alignSelf: "flex-end" }}>
              {saving ? "Creating…" : "Create Distribution"}
            </button>
          </div>
          {result && (
            <div style={{ marginTop: 12, padding: "8px 12px", borderRadius: 4, fontSize: 13,
              background: result.status === "Ok" ? "#d1fae5" : "#fee2e2",
              color: result.status === "Ok" ? "#065f46" : "#991b1b" }}>
              {result.status === "Ok" ? "Distribution created successfully." : result.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
