"use client";
import { useState } from "react";
import {
  DataGrid, Column, FilterRow, SearchPanel,
  Paging, Scrolling, Selection, Summary, TotalItem,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const today = () => new Date().toISOString().slice(0, 10);

export default function PRPortfolio() {
  const [accountID, setAccountID]   = useState("");
  const [valueDate, setValueDate]   = useState(today());
  const [rows, setRows]             = useState([]);
  const [loading, setLoading]       = useState(false);
  const [searched, setSearched]     = useState(false);

  const fetchPortfolio = async () => {
    if (!accountID) return alert("Enter an Account ID.");
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.PORTFOLIO_VIEW);
    const body = { accountID: Number(accountID), valueDate };
    console.log("📋 [PRPortfolio] POST PortfolioView →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRPortfolio] PortfolioView rows:", data.length, data);
      setRows(data);
      setSearched(true);
    } catch (e) { console.error("❌ [PRPortfolio] PortfolioView error:", e); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "12px 16px", gap: 12 }}>
      {/* inputs */}
      <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap",
        padding: 12, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <label style={{ fontSize: 11, color: "#6b7280" }}>Account ID</label>
          <input type="number" value={accountID} onChange={e => setAccountID(e.target.value)}
            placeholder="e.g. 1001"
            style={{ padding: "4px 8px", fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4, width: 150 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <label style={{ fontSize: 11, color: "#6b7280" }}>Value Date</label>
          <input type="date" value={valueDate} onChange={e => setValueDate(e.target.value)}
            style={{ padding: "4px 8px", fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4 }} />
        </div>
        <button onClick={fetchPortfolio}
          style={{ padding: "5px 18px", fontSize: 13, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
          Load Portfolio
        </button>
      </div>

      {/* grid */}
      <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "hidden" }}>
        <DataGrid
          dataSource={rows}
          showBorders={false}
          hoverStateEnabled
          loadPanel={{ enabled: loading }}
          noDataText={loading ? "Loading…" : searched ? "No holdings found for this account." : "Enter Account ID and click Load Portfolio."}
          height="100%"
        >
          <Selection mode="single" />
          <FilterRow visible />
          <SearchPanel visible />
          <Scrolling mode="virtual" />
          <Paging enabled={false} />
          <Column dataField="clientName"   caption="Client"       width={220} />
          <Column dataField="clientNo"     caption="Client No"    width={110} />
          <Column dataField="propertyName" caption="Property"     width={220} />
          <Column dataField="units"        caption="Units"        dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={110} />
          <Column dataField="unitPrice"    caption="Unit Price"   dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={120} />
          <Column dataField="bookValue"    caption="Book Value"   dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={130} />
          <Column dataField="value"        caption="Market Value" dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={130} />
          <Summary>
            <TotalItem column="bookValue"  summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
            <TotalItem column="value"      summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
          </Summary>
        </DataGrid>
      </div>
    </div>
  );
}
