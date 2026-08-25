"use client";
import { useState } from "react";
import {
  DataGrid, Column, FilterRow, SearchPanel,
  Paging, Scrolling, Selection, Summary, TotalItem,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const today = () => new Date().toISOString().slice(0, 10);

export default function PRTargetAnalysis() {
  const [propSearch, setPropSearch]   = useState("");
  const [properties, setProperties]   = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [propDetail, setPropDetail]   = useState(null);
  const [accountID, setAccountID]     = useState("");
  const [valueDate, setValueDate]     = useState(today());
  const [portfolio, setPortfolio]     = useState([]);
  const [searching, setSearching]     = useState(false);
  const [loading, setLoading]         = useState(false);

  const searchProps = async () => {
    setSearching(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH) + `?name=${encodeURIComponent(propSearch)}`;
    console.log("📋 [PRTargetAnalysis] GET PropertySearch →", url);
    try {
      const res  = await fetch(url);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRTargetAnalysis] PropertySearch rows:", data.length, data);
      setProperties(data);
    } catch (e) { console.error("❌ [PRTargetAnalysis] PropertySearch error:", e); }
    finally { setSearching(false); }
  };

  const selectProp = async (p) => {
    setSelectedProp(p);
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_VIEW);
    const body = { propertyID: p.iD ?? p.id ?? p.ID, valueDate };
    console.log("📋 [PRTargetAnalysis] POST PropertyView →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      console.log("✅ [PRTargetAnalysis] PropertyView:", json.data);
      setPropDetail(json.data);
    } catch (e) { console.error("❌ [PRTargetAnalysis] PropertyView error:", e); }
  };

  const loadPortfolio = async () => {
    if (!accountID) return alert("Enter an Account ID.");
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.PORTFOLIO_VIEW);
    const body = { accountID: Number(accountID), valueDate };
    console.log("📋 [PRTargetAnalysis] POST PortfolioView →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRTargetAnalysis] PortfolioView rows:", data.length, data);
      setPortfolio(data);
    } catch (e) { console.error("❌ [PRTargetAnalysis] PortfolioView error:", e); }
    finally { setLoading(false); }
  };

  const fv = (label, val) => (
    <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
      <span style={{ width: 160, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>{val ?? "—"}</span>
    </div>
  );

  return (
    <div style={{ display: "flex", gap: 14, height: "100%", padding: "12px 16px", overflow: "hidden" }}>
      {/* left: property search */}
      <div style={{ width: 240, display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 12, color: "#1e293b" }}>Property</div>
        <div style={{ display: "flex", gap: 4 }}>
          <input value={propSearch} onChange={e => setPropSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchProps()}
            placeholder="Name…"
            style={{ flex: 1, padding: "3px 7px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
          <button onClick={searchProps} disabled={searching}
            style={{ padding: "3px 9px", fontSize: 11, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            {searching ? "…" : "Go"}
          </button>
        </div>
        <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "auto" }}>
          {properties.map(p => (
            <div key={p.iD ?? p.id ?? p.ID} onClick={() => selectProp(p)}
              style={{ padding: "6px 8px", fontSize: 12, cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                background: selectedProp?.iD === p.iD ? "#dbeafe" : "transparent" }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ color: "#94a3b8", fontSize: 11 }}>{p.propertyTypeName} · {p.sectorName}</div>
            </div>
          ))}
          {!properties.length && <p style={{ padding: 8, color: "#9ca3af", fontSize: 11 }}>No results</p>}
        </div>
      </div>

      {/* right panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, overflow: "auto" }}>
        {/* property metrics */}
        <div style={{ padding: 14, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 10 }}>Property Metrics</div>
          {propDetail ? (<>
            {fv("Name",              propDetail.name)}
            {fv("Number of Units",   propDetail.numberOfUnits)}
            {fv("Unallocated Units", propDetail.unallocatedUnits)}
            {fv("Unit Price",        propDetail.currentUnitPrice?.toFixed(4))}
            {fv("Property Value",    propDetail.propertyValue?.toFixed(2))}
            {fv("Book Value",        propDetail.bookValue?.toFixed(2))}
            {fv("Cost",              propDetail.cost?.toFixed(2))}
            {fv("Available Balance", propDetail.availableBalance?.toFixed(2))}
            {fv("Actual Balance",    propDetail.actualBalance?.toFixed(2))}
          </>) : <p style={{ fontSize: 12, color: "#9ca3af" }}>Select a property to view metrics.</p>}
        </div>

        {/* portfolio analysis */}
        <div style={{ padding: 14, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 10 }}>Portfolio Analysis by Account</div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", marginBottom: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label style={{ fontSize: 11, color: "#6b7280" }}>Account ID</label>
              <input type="number" value={accountID} onChange={e => setAccountID(e.target.value)}
                style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, width: 130 }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <label style={{ fontSize: 11, color: "#6b7280" }}>Value Date</label>
              <input type="date" value={valueDate} onChange={e => setValueDate(e.target.value)}
                style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
            </div>
            <button onClick={loadPortfolio}
              style={{ padding: "5px 16px", fontSize: 12, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
              Load
            </button>
          </div>
          <DataGrid dataSource={portfolio} showBorders={false} hoverStateEnabled
            loadPanel={{ enabled: loading }} noDataText={loading ? "Loading…" : "Enter Account ID and click Load."}
            height={220}>
            <Selection mode="single" />
            <FilterRow visible />
            <SearchPanel visible />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="propertyName" caption="Property"     width={200} />
            <Column dataField="units"        caption="Units"        dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={100} />
            <Column dataField="unitPrice"    caption="Unit Price"   dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={110} />
            <Column dataField="bookValue"    caption="Book Value"   dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
            <Column dataField="value"        caption="Market Value" dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
            <Summary>
              <TotalItem column="bookValue" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
              <TotalItem column="value"     summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
            </Summary>
          </DataGrid>
        </div>
      </div>
    </div>
  );
}
