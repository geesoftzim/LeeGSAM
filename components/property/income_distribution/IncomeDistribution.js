"use client";
import React, { useState, useMemo } from "react";
import SplitPane from "react-split-pane";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, Paging, Scrolling, Selection,
  Summary, TotalItem, Toolbar, Item, Export,
} from "devextreme-react/data-grid";
import { LoadPanel } from "devextreme-react/load-panel";
import { CheckCircle2, XCircle } from "lucide-react";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IncomeDistributionListGrid from "./IncomeDistributionListGrid";

const exportFormats = ["xlsx", "pdf"];
const fmt2 = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";
const fdt  = (v) => v ? new Date(v).toLocaleDateString() : "—";
const fdtm = (v) => v ? new Date(v).toLocaleString() : "—";

const LABEL  = { fontSize: 11, color: "#6b7280", minWidth: 140 };
const VALUE  = { fontSize: 12, fontWeight: 500 };
const ROW    = { display: "flex", gap: 8, alignItems: "center", padding: "3px 0" };
const CB_ROW = { display: "flex", alignItems: "center", gap: 8, padding: "4px 0" };
const CB_LBL = { fontSize: 12, color: "#374151", cursor: "pointer", userSelect: "none" };
const SEC_HDR = {
  fontSize: 11, fontWeight: 700, color: "#374151",
  background: "#f3f4f6", padding: "4px 8px",
  borderTop: "1px solid #e5e7eb", borderBottom: "1px solid #e5e7eb",
  marginBottom: 4, marginTop: 8,
};

function exportAllocGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("Allocations");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "Allocations.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("Allocations.pdf")
    );
  }
}

export default function IncomeDistribution() {
  const [selected,     setSelected]     = useState(null);
  const [allocations,  setAllocations]  = useState([]);
  const [allocLoading, setAllocLoading] = useState(false);

  // ── View Options filter state ──────────────────────────────────────────────
  const [showConfirmed, setShowConfirmed] = useState(false);
  const [showRejected,  setShowRejected]  = useState(false);
  const [showDateRange, setShowDateRange] = useState(false);
  const [fromDate,      setFromDate]      = useState("");
  const [toDate,        setToDate]        = useState("");
  const [showLastDays,  setShowLastDays]  = useState(false);
  const [lastDays,      setLastDays]      = useState("");
  const [applyFilter,   setApplyFilter]   = useState(false);

  // Memoised so the grid's filter effect only runs when values actually change
  const filters = useMemo(() => ({
    showFilters:  applyFilter,
    showConfirmed,
    showRejected,
    fromDate:     showDateRange ? fromDate : null,
    toDate:       showDateRange ? toDate   : null,
    lastDays:     showLastDays  ? lastDays : null,
  }), [applyFilter, showConfirmed, showRejected, showDateRange, fromDate, toDate, showLastDays, lastDays]);

  const loadAllocations = async (row) => {
    const id = row?.id ?? row?.iD ?? row?.ID;
    if (!id) return;
    setAllocLoading(true);
    setAllocations([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.INCOME_DISTRIBUTION_ALLOCATIONS), {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
      });
      const json = await res.json();
      setAllocations(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("IncomeDistributionAllocations error:", e); }
    finally { setAllocLoading(false); }
  };

  const handleSelectRow = (row) => {
    setSelected(row);
    loadAllocations(row);
  };

  const d = selected;

  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={420}>

        {/* ══ LEFT: grid — always visible, never wrapped in tabs ══ */}
        <div className="left-pane-grid">
          <IncomeDistributionListGrid onSelectRow={handleSelectRow} filters={filters} />
        </div>

        {/* ══ RIGHT: Details + Allocations | View Options ══ */}
        <div className="right-pane">
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Details</Tab>
              <Tab>View Options</Tab>
            </TabList>

            {/* ── Details tab: details on top, allocations below ── */}
            <TabPanel>
              <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 80px)", overflow: "hidden" }}>

                {/* Distribution Details */}
                <div style={{ padding: "10px", borderBottom: "1px solid #e5e7eb", background: "#fff", flexShrink: 0 }}>
                  <div style={{ paddingLeft: "5px", paddingTop: "10px", marginLeft: "-10px" }} className="card-divider2">
                    Distribution Details
                  </div>
                  {d ? (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
                      <div>
                        <div style={ROW}><span style={LABEL}>Property Name</span><span style={VALUE}>{d.propertyName ?? "—"}</span></div>
                        <div style={ROW}><span style={LABEL}>Property Description</span><span style={VALUE}>{d.propertyDescription ?? "—"}</span></div>
                        <div style={ROW}><span style={LABEL}>Amount</span><span style={{ ...VALUE, fontWeight: 700 }}>{fmt2(d.amount)}</span></div>
                        <div style={ROW}><span style={LABEL}>Value Date</span><span style={VALUE}>{fdt(d.valueDate)}</span></div>
                      </div>
                      <div>
                        <div style={ROW}><span style={LABEL}>Created</span><span style={VALUE}>{fdtm(d.creationDate)}</span></div>
                        <div style={ROW}><span style={LABEL}>Created By</span><span style={VALUE}>{d.userName ?? "—"}</span></div>
                        <div style={ROW}>
                          <span style={LABEL}>Confirmed</span>
                          <span style={VALUE}>
                            {d.confirmed
                              ? <span style={{ color: "green", display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> Yes</span>
                              : <span style={{ color: "#9ca3af" }}>No</span>}
                          </span>
                        </div>
                        <div style={ROW}>
                          <span style={LABEL}>Rejected</span>
                          <span style={VALUE}>
                            {d.rejected
                              ? <span style={{ color: "red", display: "flex", alignItems: "center", gap: 4 }}><XCircle size={14} /> Yes</span>
                              : <span style={{ color: "#9ca3af" }}>No</span>}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, color: "#9ca3af", fontStyle: "italic" }}>Select a distribution to view details</div>
                  )}
                </div>

                {/* Allocations grid below details */}
                <div style={{ flex: 1, overflow: "hidden", padding: "8px 0 0 0" }}>
                  <div className="card-divider2">Distribution Allocations</div>
                  <LoadPanel
                    visible={allocLoading}
                    message="Loading allocations…"
                    showIndicator showPane shading
                    shadingColor="rgba(0,0,0,0.3)"
                  />
                  <DataGrid
                    dataSource={allocations}
                    keyExpr="id"
                    allowColumnResizing
                    allowColumnReordering
                    hoverStateEnabled
                    rowAlternationEnabled
                    noDataText={d ? (allocLoading ? "Loading…" : "No allocations") : "Select a distribution"}
                    onExporting={exportAllocGrid}
                    height="100%"
                  >
                    <FilterRow visible />
                    <Selection mode="single" />
                    <Scrolling mode="virtual" />
                    <Paging enabled={false} />
                    <Export enabled formats={exportFormats} />
                    <Toolbar><Item name="exportButton" /></Toolbar>
                    <Column dataField="accountName" caption="Name"        minWidth={180} />
                    <Column dataField="clientNo"    caption="Client No."  width={110} />
                    <Column dataField="accountNo"   caption="Account No." width={120} />
                    <Column dataField="unitsHeld"   caption="Units Held"  dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={110} />
                    <Column dataField="amount"      caption="Amount"      dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
                    <Column dataField="valueDate"   caption="Value Date"  dataType="date" width={100} />
                    <Summary>
                      <TotalItem column="amount"    summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
                      <TotalItem column="unitsHeld" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 4 }} displayFormat="Total: {0}" />
                    </Summary>
                  </DataGrid>
                </div>

              </div>
            </TabPanel>

            {/* ── View Options tab ── */}
            <TabPanel>
              <div style={{ padding: "0 12px 12px", maxWidth: 480 }}>

                <div style={SEC_HDR}>Filter Options</div>
                <div style={CB_ROW}>
                  <input type="checkbox" id="chk-confirmed" checked={showConfirmed}
                    onChange={e => setShowConfirmed(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                  <label htmlFor="chk-confirmed" style={CB_LBL}>Show confirmed deals</label>
                </div>
                <div style={CB_ROW}>
                  <input type="checkbox" id="chk-rejected" checked={showRejected}
                    onChange={e => setShowRejected(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                  <label htmlFor="chk-rejected" style={CB_LBL}>Show rejected deals</label>
                </div>

                <div style={SEC_HDR}>Transaction dates</div>
                <div style={CB_ROW}>
                  <input type="checkbox" id="chk-daterange" checked={showDateRange}
                    onChange={e => setShowDateRange(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                  <label htmlFor="chk-daterange" style={CB_LBL}>Show deals with value dates between</label>
                </div>
                {showDateRange && (
                  <div style={{ paddingLeft: 24, display: "flex", flexDirection: "column", gap: 4, marginBottom: 4 }}>
                    <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                      style={{ fontSize: 12, padding: "3px 6px", border: "1px solid #d1d5db", borderRadius: 4, width: 180 }} />
                    <span style={{ fontSize: 12, color: "#6b7280" }}>and...</span>
                    <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                      style={{ fontSize: 12, padding: "3px 6px", border: "1px solid #d1d5db", borderRadius: 4, width: 180 }} />
                  </div>
                )}

                <div style={{ ...CB_ROW, marginTop: 4 }}>
                  <input type="checkbox" id="chk-lastdays" checked={showLastDays}
                    onChange={e => setShowLastDays(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                  <label htmlFor="chk-lastdays" style={CB_LBL}>Show deals with value dates in the last</label>
                  <input
                    type="number" min={1} value={lastDays}
                    onChange={e => setLastDays(e.target.value)}
                    disabled={!showLastDays}
                    style={{ width: 60, fontSize: 12, padding: "2px 6px", border: "1px solid #d1d5db",
                             borderRadius: 4, opacity: showLastDays ? 1 : 0.4 }}
                  />
                  <span style={{ fontSize: 12, color: "#374151" }}>days</span>
                </div>

                <div style={{ ...CB_ROW, marginTop: 16, borderTop: "1px solid #e5e7eb", paddingTop: 10 }}>
                  <input type="checkbox" id="chk-apply" checked={applyFilter}
                    onChange={e => setApplyFilter(e.target.checked)} className="w-4 h-4 cursor-pointer" />
                  <label htmlFor="chk-apply" style={{ ...CB_LBL, fontWeight: 600 }}>Apply Filter</label>
                </div>

              </div>
            </TabPanel>

          </Tabs>
        </div>

      </SplitPane>
    </div>
  );
}
