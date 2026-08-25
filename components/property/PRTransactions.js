"use client";
import { useState, useEffect } from "react";
import {
  DataGrid, Column, FilterRow, SearchPanel,
  Paging, Scrolling, Selection, Export,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const STATUS_LABEL = { 1: "Pending", 2: "Confirmed", 3: "Rejected" };

export default function PRTransactions() {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(false);
  const [filter, setFilter]     = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.JOURNAL_TRANSACTIONS);
    console.log("📋 [PRTransactions] POST JournalTransactions →", url, { filter });
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filter }),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRTransactions] JournalTransactions rows:", data.length, data);
      setRows(data);
    } catch (e) { console.error("❌ [PRTransactions] JournalTransactions error:", e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filter]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: "12px 16px", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: "#1e293b" }}>Property Journal Transactions</span>
        <label style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 6, color: "#374151", cursor: "pointer" }}>
          <input type="checkbox" checked={filter} onChange={e => setFilter(e.target.checked)} />
          Apply date / status filter
        </label>
        <button onClick={fetchData}
          style={{ padding: "3px 12px", fontSize: 12, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
          Refresh
        </button>
      </div>

      <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "hidden" }}>
        <DataGrid
          dataSource={rows}
          showBorders={false}
          hoverStateEnabled
          loadPanel={{ enabled: loading }}
          noDataText={loading ? "Loading…" : "No transactions found"}
          height="100%"
        >
          <Selection mode="single" />
          <FilterRow visible />
          <SearchPanel visible />
          <Scrolling mode="virtual" />
          <Paging enabled={false} />
          <Export enabled />
          <Column dataField="date"               caption="Date"         dataType="date"    width={100} />
          <Column dataField="valueDate"          caption="Value Date"   dataType="date"    width={100} />
          <Column dataField="longName"           caption="Account"      width={220} />
          <Column dataField="longAccountNo"      caption="Balancing A/C" width={200} />
          <Column dataField="transctionTypeName" caption="Type"         width={130} />
          <Column dataField="debitAmount"        caption="Debit"        dataType="number"  format={{ type: "fixedPoint", precision: 2 }} width={120} />
          <Column dataField="creditAmount"       caption="Credit"       dataType="number"  format={{ type: "fixedPoint", precision: 2 }} width={120} />
          <Column dataField="amount"             caption="Amount"       dataType="number"  format={{ type: "fixedPoint", precision: 2 }} width={120} />
          <Column dataField="status"             caption="Status"       width={90}
            cellRender={({ value }) => <span>{STATUS_LABEL[value] ?? value}</span>} />
          <Column dataField="confirmed"          caption="Confirmed"    dataType="boolean" width={90} />
          <Column dataField="rejected"           caption="Rejected"     dataType="boolean" width={80} />
          <Column dataField="currencyCode"       caption="CCY"          width={60} />
          <Column dataField="instruction"        caption="Instruction"  width={200} />
          <Column dataField="userName"           caption="User"         width={120} />
          <Column dataField="confirmedUserName"  caption="Confirmed By" width={130} />
        </DataGrid>
      </div>
    </div>
  );
}
