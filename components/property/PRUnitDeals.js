"use client";
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, GroupPanel, Grouping,
  Paging, Scrolling, Selection, Summary, TotalItem, Toolbar, Item, Export,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { FaTimes, FaBinoculars } from "react-icons/fa";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../client/ClientIconRow.css";
import "../mm_placement/MMPlacement.css";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.getElementById("__next") || document.body);
}

const today = () => new Date().toISOString().slice(0, 10);
const f2    = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";
const exportFormats = ["xlsx", "pdf"];

const SectionHeader = ({ title }) => (
  <div style={{ background: "#e5e7eb", padding: "4px 10px", margin: "8px 0 6px", fontWeight: 700, fontSize: 12, color: "#111827", borderTop: "1px solid #d1d5db", borderBottom: "1px solid #d1d5db" }}>
    {title}
  </div>
);

function InfoRow({ label, value, rightLabel, rightValue }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 24 }}>
      <div style={{ flex: 1, display: "flex", gap: 8 }}>
        <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{value || "—"}</span>
      </div>
      {rightLabel && (
        <div style={{ flex: 1, display: "flex", gap: 8 }}>
          <span style={{ width: 130, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{rightLabel}</span>
          <span style={{ fontSize: 12, fontWeight: 500, textAlign: "right", flex: 1 }}>{rightValue ?? "—"}</span>
        </div>
      )}
    </div>
  );
}

function StatusCell({ data }) {
  const s = { display: "flex", alignItems: "center", justifyContent: "center" };
  if (data.rejected)  return <div style={s}><XCircle        size={16} color="red"    /></div>;
  if (data.confirmed) return <div style={s}><CheckCircle2   size={16} color="green"  /></div>;
  return                     <div style={s}><AlertTriangle  size={16} color="orange" /></div>;
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("UnitDeals");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "PropertyUnitDeals.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("PropertyUnitDeals.pdf")
    );
  }
}

const inputStyle  = { border: "1px solid #d1d5db", borderRadius: 4, padding: "3px 8px", fontSize: 12, height: 28 };
const srchBtnStyle = { padding: "3px 12px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#f9fafb" };
const binoStyle   = { background: "none", border: "1px solid #d1d5db", borderRadius: 4, padding: "2px 6px", cursor: "pointer", display: "flex", alignItems: "center" };

export default function PRUnitDeals() {
  const [deals,   setDeals]   = useState([]);
  const [loading, setLoading] = useState(false);

  /* ── view options ── */
  const [filterSaving,     setFilterSaving]     = useState(false);
  const [showConfirmed,    setShowConfirmed]    = useState(false);
  const [showRejected,     setShowRejected]     = useState(false);
  const [showDatesBetween, setShowDatesBetween] = useState(false);
  const [fromDate,         setFromDate]         = useState(today());
  const [toDate,           setToDate]           = useState(today());
  const [showLastDays,     setShowLastDays]     = useState(false);
  const [lastDays,         setLastDays]         = useState("");

  /* ── grid selection ── */
  const selectedRowRef = useRef(null);

  /* ── deal types from client params ── */
  const clientParams   = useSelector((state) => state.clientparams);
  const dealTypes      = clientParams?.data?.PropertyDealType ?? [];

  /* ── New Deal modal ── */
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealSaving,    setDealSaving]    = useState(false);

  // Property in modal
  const [dealProperty,  setDealProperty]  = useState(null);
  const [propSearch,    setPropSearch]    = useState("");
  const [propResults,   setPropResults]   = useState([]);
  const [propSearching, setPropSearching] = useState(false);
  const [propPanelOpen, setPropPanelOpen] = useState(false);

  // Client/Account in modal
  const [dealAccount,      setDealAccount]      = useState(null);
  const [clientSearch,     setClientSearch]     = useState("");
  const [clientResults,    setClientResults]    = useState([]);
  const [clientSearching,  setClientSearching]  = useState(false);
  const [clientPanelOpen,  setClientPanelOpen]  = useState(false);

  // Allocation details
  const [dealValueDate,    setDealValueDate]    = useState(today());
  const [dealType,         setDealType]         = useState(0);
  const [dealValueType,    setDealValueType]    = useState("amount"); // "amount" | "units" | "allUnits"
  const [dealValue,        setDealValue]        = useState("");
  const [dealApplyCharges, setDealApplyCharges] = useState(false);

  // Deal calculation preview
  const [dealCalc,    setDealCalc]    = useState(null);
  const calcTimerRef = useRef(null);

  /* ── loaders ── */
  const loadDeals = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_DEAL_LISTING), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      setDeals(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PRUnitDeals] PropertyDealListing error:", e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadDeals(); }, [loadDeals]);

  /* ── deal calculation preview (debounced 400 ms) ── */
  useEffect(() => {
    if (!dealProperty?.id || !dealAccount?.accountID || !Number(dealType)) {
      setDealCalc(null);
      return;
    }
    const amount = dealValueType === "amount" ? Number(dealValue) || 0 : 0;
    const units  = dealValueType === "units"    ? Number(dealValue) || 0
                 : dealValueType === "allUnits" ? dealAccount.unitsHeld ?? 0
                 : 0;
    if (amount === 0 && units === 0) { setDealCalc(null); return; }
    if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
    calcTimerRef.current = setTimeout(async () => {
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.DEAL_CALCULATE), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            AccountID:          dealAccount.accountID,
            BalancingAccountID: 0,
            PropertyID:         dealProperty.id,
            ValueDate:          dealValueDate,
            DealType:           Number(dealType),
            NumberOfUnits:      units,
            Amount:             amount,
            UnitPrice:          dealProperty.unitPrice ?? 0,
            ApplyCharges:       dealApplyCharges,
          }),
        });
        const json = await res.json();
        if (json.status === "Ok" && json.data) setDealCalc(json.data);
        else setDealCalc(null);
      } catch { /* silent — calc is a preview */ }
    }, 400);
    return () => clearTimeout(calcTimerRef.current);
  }, [dealProperty?.id, dealAccount?.accountID, dealValueDate, dealType, dealValueType, dealValue, dealApplyCharges]);

  /* ── context menu ── */
  const handleNew = () => {
    setDealProperty(null);  setPropSearch("");    setPropResults([]);   setPropPanelOpen(false);
    setDealAccount(null);   setClientSearch(""); setClientResults([]); setClientPanelOpen(false);
    setDealValueDate(today()); setDealType(0); setDealValueType("amount"); setDealValue(""); setDealApplyCharges(false);
    setDealCalc(null);
    setDealModalOpen(true);
  };

  const handleDealAction = async (row, action) => {
    try {
      let url, body;
      if (action === "confirm") {
        url  = getApiUrl(API_CONFIG.PROPERTY.DEAL_CONFIRM);
        body = JSON.stringify({ DealID: row.id, ConfirmStatus: !row.confirmed });
      } else if (action === "reject") {
        url  = getApiUrl(API_CONFIG.PROPERTY.DEAL_REJECT);
        body = JSON.stringify({ DealID: row.id, RejectStatus: !row.rejected });
      } else { return; }
      const res  = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const json = await res.json();
      if (json.status === "Ok") loadDeals();
      else alert(json.message || "Action failed.");
    } catch (e) { alert("Network error: " + e.message); }
  };

  const onContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row && e.row.rowType === "data") {
      const row = e.row.data;
      selectedRowRef.current = row;
      e.items.push(
        { text: "New",                              icon: "plus",   onClick: () => handleNew() },
        { text: row.confirmed ? "Unconfirm" : "Confirm", icon: "check",  disabled: !!row.rejected, onClick: () => handleDealAction(row, "confirm") },
        { text: row.rejected  ? "Unreject"  : "Reject",  icon: "remove", disabled: !!row.confirmed, onClick: () => handleDealAction(row, "reject")  },
      );
    }
  }, []);

  const onRowClick = (e) => {
    if (e.rowType !== "data") return;
    selectedRowRef.current = e.data;
  };

  /* ── property search ── */
  const handlePropSearch = async () => {
    if (!propSearch.trim()) return;
    setPropSearching(true);
    try {
      const res  = await fetch(`${getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH)}?name=${encodeURIComponent(propSearch.trim())}`);
      const json = await res.json();
      setPropResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error(e); }
    finally { setPropSearching(false); }
  };

  const handlePropSelect = async (prop) => {
    setPropPanelOpen(false); setPropSearch(""); setPropResults([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: prop.id, ValueDate: today() }),
      });
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const d = json.data;
        setDealProperty({
          id:              d.id              ?? prop.id,
          name:            d.name            ?? prop.name,
          description:     d.description     ?? "",
          propertyType:    d.propertyTypeName ?? prop.propertyTypeName ?? "",
          propertySector:  d.propertySectorName ?? prop.sectorName ?? "",
          propertyManager: d.propertyManager  ?? "",
          availableUnits:  d.availableUnits   ?? 0,
          numberOfUnits:   d.numberOfUnits    ?? 0,
          unitPrice:       d.currentUnitPrice ?? d.unitPrice ?? 0,
          currencyID:      d.currencyID       ?? 0,
        });
      }
    } catch (e) { console.error(e); }
  };

  /* ── client search ── */
  const handleClientSearch = async () => {
    if (!clientSearch.trim()) return;
    setClientSearching(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SearchString:      clientSearch.trim(),
          ValueDate:         new Date().toISOString(),
          PRAllowAllocation: true,
          CurrencyID:        dealProperty?.currencyID ?? 0,
        }),
      });
      const json = await res.json();
      setClientResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error(e); }
    finally { setClientSearching(false); }
  };

  const handleClientSelect = async (account) => {
    setClientPanelOpen(false); setClientSearch(""); setClientResults([]);
    const accountID  = account.id ?? account.accountID;
    const propertyID = dealProperty?.id ?? 0;
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.UNIT_DEAL_ACCOUNT_DETAILS), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AccountID: accountID, PropertyID: propertyID, ValueDate: dealValueDate }),
      });
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const d = json.data;
        setDealAccount({
          accountID:        d.id,
          accountName:      d.longName         ?? account.name ?? "",
          clientNo:         d.clientNo         ?? "",
          accountType:      d.accountTypeName  ?? "",
          accountNo:        d.accountNo        ?? "",
          currency:         d.currency         ?? "",
          actualBalance:    d.actualBalance    ?? 0,
          availableBalance: d.availableBalance ?? 0,
          unitsHeld:        d.unitBalance      ?? 0,
        });
        return;
      }
    } catch (e) { console.error("UnitDealAccountDetails error:", e); }
    // fallback if endpoint fails
    setDealAccount({
      accountID:        accountID,
      accountName:      account.name ?? account.accountName ?? "",
      clientNo:         account.clientNo ?? "",
      accountType:      account.accountTypeName ?? "",
      accountNo:        account.accountNo ?? "",
      currency:         "",
      actualBalance:    0,
      availableBalance: 0,
      unitsHeld:        0,
    });
  };

  /* ── save deal ── */
  const handleSaveDeal = async () => {
    if (!dealProperty?.id)       return alert("Select a property.");
    if (!dealAccount?.accountID) return alert("Select a client account.");
    if (!Number(dealType))       return alert("Select a deal type.");
    const amount = dealValueType === "amount" ? Number(dealValue) || 0 : 0;
    const units  = dealValueType === "units"    ? Number(dealValue) || 0
                 : dealValueType === "allUnits" ? dealAccount.unitsHeld ?? 0
                 : 0;
    if (amount === 0 && units === 0) return alert("Enter a value.");
    setDealSaving(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.DEAL_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AccountID:          dealAccount.accountID,
          BalancingAccountID: 0,
          PropertyID:         dealProperty.id,
          ValueDate:          dealValueDate,
          DealType:           Number(dealType),
          NumberOfUnits:      units,
          Amount:             amount,
          UnitPrice:          dealProperty.unitPrice ?? 0,
          ApplyCharges:       dealApplyCharges,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") { setDealModalOpen(false); loadDeals(); }
      else alert(json.message || "Save failed.");
    } catch (e) { alert("Network error: " + e.message); }
    finally { setDealSaving(false); }
  };

  /* ── real-time client-side filtering ── */
  const filteredDeals = useMemo(() => {
    let rows = deals;

    // status filter — pending always shows; confirmed/rejected only if their box is checked
    rows = rows.filter(d => {
      if (!d.confirmed && !d.rejected) return true;
      if (d.confirmed && showConfirmed)  return true;
      if (d.rejected  && showRejected)   return true;
      return false;
    });

    // date-between filter
    if (showDatesBetween && fromDate && toDate) {
      const from = new Date(fromDate);
      const to   = new Date(toDate);
      to.setHours(23, 59, 59);
      rows = rows.filter(d => {
        if (!d.valueDate) return true;
        const vd = new Date(d.valueDate);
        return vd >= from && vd <= to;
      });
    }

    // last-N-days filter
    if (showLastDays && Number(lastDays) > 0) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - Number(lastDays));
      rows = rows.filter(d => {
        if (!d.valueDate) return true;
        return new Date(d.valueDate) >= cutoff;
      });
    }

    return rows;
  }, [deals, showConfirmed, showRejected, showDatesBetween, fromDate, toDate, showLastDays, lastDays]);

  /* ── Apply Filter — saves settings to DB ── */
  const handleApplyFilter = async () => {
    setFilterSaving(true);
    try {
      await fetch(getApiUrl(API_CONFIG.PROPERTY.DEAL_FILTER_SAVE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          showConfirmed, showRejected,
          showDatesBetween, fromDate, toDate,
          showLastDays, lastDays: Number(lastDays) || 0,
        }),
      });
    } catch (e) { console.error("❌ [PRUnitDeals] DealFilterSave error:", e); }
    finally { setFilterSaving(false); }
  };

  const isSell = dealTypes.find(d => d.type === Number(dealType))?.name === "SELL";

  const handleDealTypeChange = (e) => {
    const val      = e.target.value;
    const typeName = dealTypes.find(d => d.type === Number(val))?.name ?? "";
    if (typeName === "SELL") {
      if (!dealAccount?.accountID) { alert("Select a client account first before choosing Sell."); return; }
      if ((dealAccount?.unitsHeld ?? 0) <= 0) { alert("Cannot select Sell: client holds 0 units for this property."); return; }
      setDealValueType("units");
    }
    setDealType(val);
  };

  return (
    <div className="orders-container">
      <Tabs forceRenderTabPanel defaultIndex={0}>
        <TabList>
          <Tab>Deals{deals.length ? `, ${deals.length}` : ""}</Tab>
          <Tab>View Options</Tab>
        </TabList>

        {/* ── Tab 1: Deals grid ── */}
        <TabPanel>
          <div style={{ position: "relative", height: "calc(100vh - 120px)" }}>
            <LoadPanel visible={loading} message="Loading unit deals…" showIndicator showPane shading shadingColor="rgba(0,0,0,0.4)" />
            <DataGrid
              dataSource={filteredDeals}
              keyExpr="id"
              allowColumnResizing
              allowColumnReordering
              hoverStateEnabled
              rowAlternationEnabled
              onExporting={exportGrid}
              onRowClick={onRowClick}
              onContextMenuPreparing={onContextMenuPreparing}
              noDataText={loading ? "Loading…" : "No unit deals"}
              height="100%"
            >
              <GroupPanel visible />
              <Grouping autoExpandAll={false} />
              <FilterRow visible />
              <SearchPanel visible />
              <Selection mode="single" />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Export enabled formats={exportFormats} />

              <Toolbar>
                <Item location="before">
                  <Button icon="refresh" hint="Refresh" onClick={loadDeals} className="refresh-button" />
                </Item>
                <Item name="groupPanel" />
                <Item name="searchPanel" />
                <Item name="exportButton" />
              </Toolbar>

              <Column caption="" width={36} allowSorting={false} allowFiltering={false}
                cellRender={StatusCell} />
              <Column dataField="valueDate"     caption="Value Date"      dataType="date"   width={110} />
              <Column dataField="accountName"   caption="Client Name"     minWidth={180} />
              <Column dataField="clientNo"      caption="Client No."      width={120} />
              <Column dataField="accountNo"     caption="Account No."     width={130} />
              <Column dataField="propertyName"  caption="Property"        minWidth={160} />
              <Column dataField="dealTypeName"  caption="Deal Type"       width={100} />
              <Column dataField="numberOfUnits" caption="Number Of Units" dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={130} />
              <Column dataField="unitPrice"     caption="Unit Price"      dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={120} />
              <Column dataField="subTotal"      caption="Sub Total"       dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
              <Column dataField="commission"    caption="Commission"      dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={110} />
              <Column dataField="totalCharges"  caption="Total Charges"   dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={110} />
              <Column dataField="dealAmount"    caption="Deal Amount"     dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
              <Column dataField="confirmed"     caption="Confirmed"       dataType="boolean" width={85} />
              <Column dataField="settled"       caption="Settled"         dataType="boolean" width={75} />
              <Column dataField="userName"      caption="User"            width={110} />

              <Summary>
                <TotalItem column="numberOfUnits" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
                <TotalItem column="subTotal"      summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
                <TotalItem column="dealAmount"    summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
              </Summary>
            </DataGrid>
          </div>
        </TabPanel>

        {/* ── Tab 2: View Options ── */}
        <TabPanel>
          <div style={{ padding: "8px 16px", maxWidth: 480, fontSize: 12 }}>

            {/* Filter Options */}
            <div style={{ background: "#e5e7eb", padding: "3px 8px", fontWeight: 700, color: "#111827", marginBottom: 6 }}>
              Filter Options
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingLeft: 8, marginBottom: 12 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={showConfirmed} onChange={e => setShowConfirmed(e.target.checked)} />
                Show confirmed deals
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={showRejected} onChange={e => setShowRejected(e.target.checked)} />
                Show rejected deals
              </label>
            </div>

            {/* Transaction Dates */}
            <div style={{ background: "#e5e7eb", padding: "3px 8px", fontWeight: 700, color: "#111827", marginBottom: 6 }}>
              Transaction dates
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 8 }}>

              {/* Between dates */}
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={showDatesBetween} onChange={e => setShowDatesBetween(e.target.checked)} />
                Show deals with value dates between
              </label>
              {showDatesBetween && (
                <div style={{ paddingLeft: 22, display: "flex", flexDirection: "column", gap: 4 }}>
                  <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
                    style={{ border: "1px solid #d1d5db", borderRadius: 3, padding: "2px 6px", fontSize: 12, width: 160 }} />
                  <span style={{ color: "#6b7280" }}>and...</span>
                  <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
                    style={{ border: "1px solid #d1d5db", borderRadius: 3, padding: "2px 6px", fontSize: 12, width: 160 }} />
                </div>
              )}

              {/* Last N days */}
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={showLastDays} onChange={e => setShowLastDays(e.target.checked)} />
                Show deals with value dates in the last
                <input type="number" value={lastDays} onChange={e => setLastDays(e.target.value)}
                  disabled={!showLastDays}
                  style={{ border: "1px solid #d1d5db", borderRadius: 3, padding: "2px 4px", fontSize: 12, width: 60, margin: "0 4px",
                    background: showLastDays ? "#fff" : "#f9fafb" }} />
                days
              </label>

              {/* Apply Filter button */}
              <div style={{ marginTop: 4 }}>
                <button onClick={handleApplyFilter} disabled={filterSaving}
                  style={{ padding: "4px 20px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 3, cursor: filterSaving ? "not-allowed" : "pointer", background: "#f3f4f6", opacity: filterSaving ? 0.6 : 1 }}>
                  {filterSaving ? "Saving…" : "Apply Filter"}
                </button>
              </div>
            </div>
          </div>
        </TabPanel>
      </Tabs>

      {/* ── New Unit Deal Modal ── */}
      <Modal
        isOpen={dealModalOpen}
        onRequestClose={() => setDealModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        style={{
          overlay: { zIndex: 10000 },
          content: { position: "relative", inset: "auto", background: "white", border: "none", padding: 0, borderRadius: 20, overflow: "hidden", maxHeight: "90vh", width: "90%", maxWidth: 700 },
        }}
      >
        <div className="modal-header">
          <h2 className="modal-title">New Unit Deal</h2>
          <button className="modal-close-btn" onClick={() => setDealModalOpen(false)}><FaTimes /></button>
        </div>

        <div className="modal-body" style={{ padding: "0 0 16px", overflowY: "auto", maxHeight: "80vh" }}>

          {/* ── Property Details ── */}
          <SectionHeader title="Property Details" />
          <div style={{ padding: "2px 20px 8px", display: "flex", flexDirection: "column", gap: 5 }}>

            {/* Name + search binoculars */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 24 }}>
              <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Name</span>
              <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{dealProperty?.name ?? "—"}</span>
              <button style={binoStyle} title="Search property"
                onClick={() => { setPropPanelOpen(v => !v); setPropSearch(""); setPropResults([]); }}>
                <FaBinoculars style={{ fontSize: 12, color: "#374151" }} />
              </button>
            </div>

            {/* Inline property search */}
            {propPanelOpen && (
              <div style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: 8, background: "#f9fafb", marginBottom: 2 }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                  <input autoFocus type="text" value={propSearch} placeholder="Search by property name…"
                    onChange={e => setPropSearch(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handlePropSearch()}
                    style={{ ...inputStyle, flex: 1 }} />
                  <button style={srchBtnStyle} onClick={handlePropSearch} disabled={propSearching}>
                    {propSearching ? "…" : "Search"}
                  </button>
                </div>
                <div style={{ maxHeight: 120, overflowY: "auto" }}>
                  {propResults.map(p => (
                    <div key={p.id} onClick={() => handlePropSelect(p)}
                      style={{ padding: "4px 8px", fontSize: 12, cursor: "pointer", borderRadius: 2 }}
                      onMouseEnter={e => e.currentTarget.style.background = "#e5e7eb"}
                      onMouseLeave={e => e.currentTarget.style.background = ""}>
                      {p.name} <span style={{ color: "#9ca3af" }}>— {p.propertyTypeName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <InfoRow label="Description"      value={dealProperty?.description} />
            <InfoRow label="Property Type"    value={dealProperty?.propertyType}
              rightLabel="Available Units"  rightValue={dealProperty ? f2(dealProperty.availableUnits) : "—"} />
            <InfoRow label="Property Sector"  value={dealProperty?.propertySector}
              rightLabel="Number of Units"  rightValue={dealProperty ? f2(dealProperty.numberOfUnits)  : "—"} />
            <InfoRow label="Property Manager" value={dealProperty?.propertyManager}
              rightLabel="Unit Price"       rightValue={dealProperty ? f2(dealProperty.unitPrice)      : "—"} />
          </div>

          {/* ── Client Details ── */}
          <SectionHeader title="Client Details" />
          <div style={{ padding: "2px 20px 8px", display: "flex", flexDirection: "column", gap: 5 }}>

            {/* Client name + search binoculars */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 24 }}>
              <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Client Name</span>
              <span style={{ fontSize: 12, fontWeight: 500, flex: 1 }}>{dealAccount?.accountName ?? "—"}</span>
              <button
                style={{ ...binoStyle, opacity: dealProperty ? 1 : 0.4, cursor: dealProperty ? "pointer" : "not-allowed" }}
                title={dealProperty ? "Search client" : "Select a property first"}
                disabled={!dealProperty}
                onClick={() => { setClientPanelOpen(v => !v); setClientSearch(""); setClientResults([]); }}>
                <FaBinoculars style={{ fontSize: 12, color: dealProperty ? "#374151" : "#9ca3af" }} />
              </button>
            </div>

            {/* Inline client search */}
            {clientPanelOpen && (
              <div style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: 8, background: "#f9fafb", marginBottom: 2 }}>
                <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                  <input autoFocus type="text" value={clientSearch} placeholder="Search by client name…"
                    onChange={e => setClientSearch(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleClientSearch()}
                    style={{ ...inputStyle, flex: 1 }} />
                  <button style={srchBtnStyle} onClick={handleClientSearch} disabled={clientSearching}>
                    {clientSearching ? "…" : "Search"}
                  </button>
                </div>
                <div style={{ maxHeight: 120, overflowY: "auto" }}>
                  {clientResults.map((a, i) => (
                    <div key={a.accountID ?? a.id ?? i} onClick={() => handleClientSelect(a)}
                      style={{ padding: "4px 8px", fontSize: 12, cursor: "pointer", borderRadius: 2 }}
                      onMouseEnter={e => e.currentTarget.style.background = "#e5e7eb"}
                      onMouseLeave={e => e.currentTarget.style.background = ""}>
                      {a.name ?? a.accountName} <span style={{ color: "#9ca3af" }}>— {a.accountNo}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <InfoRow label="Client No."    value={dealAccount?.clientNo}
              rightLabel="Actual Balance"    rightValue={dealAccount ? f2(dealAccount.actualBalance)    : "—"} />
            <InfoRow label="Account Type"  value={dealAccount?.accountType}
              rightLabel="Available Balance" rightValue={dealAccount ? f2(dealAccount.availableBalance) : "—"} />
            <InfoRow label="Account No."   value={dealAccount?.accountNo}
              rightLabel="Units Held"        rightValue={dealAccount ? f2(dealAccount.unitsHeld)        : "—"} />
          </div>

          {/* ── Allocation Details ── */}
          <SectionHeader title="Allocation Details" />
          <div style={{ padding: "4px 20px 8px", display: "flex", gap: 16, alignItems: "flex-start" }}>

            {/* Left: inputs */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>

              {/* Value Date */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 80, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Value Date</span>
                <input type="date" value={dealValueDate} onChange={e => setDealValueDate(e.target.value)}
                  style={{ ...inputStyle, width: 160 }} />
              </div>

              {/* Deal Type */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 80, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Deal Type</span>
                <select value={dealType} onChange={handleDealTypeChange}
                  style={{ ...inputStyle, width: 200 }}>
                  <option value={0}></option>
                  {dealTypes.map(d => <option key={d.type} value={d.type}>{d.name}</option>)}
                </select>
              </div>

              {/* Radio: Amount / Units / All Units */}
              <div style={{ display: "flex", alignItems: "center", gap: 24, paddingLeft: 88 }}>
                {[["amount", "Amount"], ["units", "Units"], ["allUnits", "All Units"]].map(([val, lbl]) => (
                  <label key={val} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer" }}>
                    <input type="radio" name="dealValueType" value={val}
                      checked={dealValueType === val} onChange={() => setDealValueType(val)} />
                    {lbl}
                  </label>
                ))}
              </div>

              {/* Value */}
              {(() => {
                const maxUnits    = dealAccount?.unitsHeld ?? 0;
                const overUnits   = isSell && Number(dealValue) > maxUnits && dealValue !== "";
                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ width: 80, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Value</span>
                      <input type="number" value={dealValue}
                        onChange={e => {
                          const v = e.target.value;
                          if (isSell && Number(v) > maxUnits) { setDealValue(String(maxUnits)); return; }
                          setDealValue(v);
                        }}
                        disabled={dealValueType === "allUnits"}
                        style={{ ...inputStyle, width: 160,
                          background: dealValueType === "allUnits" ? "#f9fafb" : "#fff",
                          borderColor: overUnits ? "#dc2626" : "#d1d5db" }} />
                      {isSell && maxUnits > 0 && (
                        <span style={{ fontSize: 11, color: "#6b7280" }}>max {f2(maxUnits)}</span>
                      )}
                    </div>
                    {overUnits && (
                      <span style={{ fontSize: 11, color: "#dc2626", paddingLeft: 88 }}>
                        Cannot exceed units held ({f2(maxUnits)})
                      </span>
                    )}
                  </div>
                );
              })()}

              {/* Apply Charges */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 88 }}>
                <input type="checkbox" id="applyCharges" checked={dealApplyCharges}
                  onChange={e => setDealApplyCharges(e.target.checked)} />
                <label htmlFor="applyCharges" style={{ fontSize: 12, color: "#374151", cursor: "pointer" }}>
                  Apply Charges
                </label>
              </div>
            </div>

            {/* Right: calculated breakdown */}
            {dealCalc && (
              <div style={{ minWidth: 220, border: "1px solid #e5e7eb", borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
                {[
                  ["Amount",           dealCalc.amount],
                  ["Transfer Fees",    dealCalc.transferFees],
                  ["VAT",              dealCalc.vat],
                  ["Commission",       dealCalc.commission],
                  ["Other Fees",       dealCalc.otherFees],
                  ["Registration Fee", dealCalc.registrationFee],
                  ["Total Charges",    dealCalc.totalCharges],
                  ["Deal Amount",      dealCalc.dealAmount],
                  ["Number Of Units",  dealCalc.numberOfUnits],
                ].map(([label, value], i, arr) => (
                  <div key={label} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "3px 10px",
                    borderBottom: i < arr.length - 1 ? "1px solid #f3f4f6" : "none",
                    fontSize: 12,
                    background: label === "Deal Amount" ? "#f0f9ff" : "transparent",
                  }}>
                    <span style={{ color: "#6b7280" }}>{label}</span>
                    <span style={{ fontWeight: label === "Deal Amount" ? 700 : 500 }}>{f2(value)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Buttons ── */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 20px 0" }}>
            <button onClick={() => setDealModalOpen(false)}
              style={{ padding: "6px 20px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#f9fafb" }}>
              Cancel
            </button>
            <button onClick={handleSaveDeal} disabled={dealSaving}
              style={{ padding: "6px 20px", fontSize: 12, border: "none", borderRadius: 4, cursor: "pointer", background: "#2563eb", color: "#fff", opacity: dealSaving ? 0.6 : 1 }}>
              {dealSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
