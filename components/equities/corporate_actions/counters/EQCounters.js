import React, { useState, useEffect, useMemo } from "react";

import SplitPane from "react-split-pane";
import "./EQCounters.css";

import IconRow from "../../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../../orders/ProgressBarItem1";

import OrderDetailsTexts from "../../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../../orders/InLineDatePickerFields";
import CheckBoxFields from "../../../orders/CheckBoxFields";
import EQPriceHistoryItemListGrid from "./EQPriceHistoryItemListGrid";
import InLineCheckFieldsFields from "../../../orders/InLineCheckFieldsFields";
import EQCountersListGrid from "./EQCountersListGrid";
import PriceInput from "./price_input/PriceInput";
import Indexes from "./indexes/Indexes"
import PortfolioPieChart from "../../portfolio/portfolio_piechart";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from '@/config/apiConfig';
import {
  DataGrid,
  Column,
  GroupPanel,
  Grouping,
  FilterRow,
  Selection,
  LoadPanel as DxLoadPanel,
} from "devextreme-react/data-grid";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Princess_Sofia } from "next/font/google";

const EQCounters = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);

  const userparams = useSelector((state) => state.userparams);
  const sqlUserID = userparams?.data?.sqlUserID;
  const loginName = userparams?.data?.loginName ?? "";

  const clientParams = useSelector((state) => state.clientparams);
  const tradingMarketOptions = (clientParams?.data?.EQTradingMarket || [])
    .filter((m) => m.name)
    .map((m) => ({ id: m.id, name: m.name }));

  const currencyOptions = (clientParams?.data?.Currency || [])
    .map((c) => ({ id: c.id, name: c.reason }));

  const categoryOptions = (clientParams?.data?.CounterIndustryType || [])
    .map((c) => ({ id: c.type, name: c.name }));

  const transferSecretaryOptions = (clientParams?.data?.ShareTransferSecretary || [])
    .map((t) => ({ id: t.id, name: t.name }));

  const [eqIndexOptions, setEqIndexOptions] = useState([]);

  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.COUNTERS.EQ_INDEX))
      .then((r) => r.json())
      .then((res) => {
        const list = Array.isArray(res) ? res : res.data ?? [];
        setEqIndexOptions(list.map((i) => ({ id: i.id, name: i.name })));
      })
      .catch((err) => console.error("Error fetching EQIndex:", err));
  }, []);

  const emptyForm = {
    counterID: 0, name: "", shortName: "", transferSecretaryID: "",
    issuedShares: "", counterIndustryType: "", counterCategoryType: "",
    currencyID: "", tradingMarketID: "", preferential: false, active: true,
  };
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [gridKey, setGridKey] = useState(0);
  const [savedID, setSavedID] = useState(null);

  const handleNew = () => {
    setFormData(emptyForm);
    setEditMode(true);
  };

  const handleEdit = () => {
    if (!selectedOrder) return;
    setFormData({
      counterID: selectedOrder.id ?? 0,
      name: selectedOrder.name ?? "",
      shortName: selectedOrder.shortName ?? "",
      transferSecretaryID: selectedOrder.transferSecretaryID ?? "",
      issuedShares: selectedOrder.issuedShares ?? "",
      counterIndustryType: selectedOrder.counterIndustryType ?? "",
      counterCategoryType: selectedOrder.counterCategoryType ?? "",
      currencyID: selectedOrder.currencyID ?? "",
      tradingMarketID: selectedOrder.tradingMarketID ?? "",
      preferential: selectedOrder.preferential ?? false,
      active: selectedOrder.active ?? true,
    });
    setEditMode(true);
  };

  const handleCancel = () => setEditMode(false);

  const handleSave = async () => {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.COUNTERS.COUNTER_CREATE_UPDATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          counterID: formData.counterID,
          name: formData.name,
          shortName: formData.shortName,
          transferSecretaryID: formData.transferSecretaryID || null,
          issuedShares: formData.issuedShares || null,
          counterIndustryType: formData.counterIndustryType || null,
          counterCategoryType: formData.counterCategoryType || null,
          currencyID: formData.currencyID || null,
          tradingMarketID: formData.tradingMarketID || null,
          preferential: formData.preferential,
          active: formData.active,
          userName: loginName,
        }),
      });
      const result = await response.json();
      if (result.status === "Ok") {
        const focusID = result.data?.newID ?? formData.counterID;
        setEditMode(false);
        setSavedID(focusID);
        setGridKey((k) => k + 1);
      } else {
        console.error("Save failed:", result.message);
      }
    } catch (err) {
      console.error("Error saving counter:", err);
    }
  };

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
   const [isConfirmedAllocationChecked, setIsConfirmedAllocationChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isRejectedAllocationChecked, setIsRejectedAllocationChecked] = useState(false);
  const [isMaturedChecked, setIsMaturedChecked] = useState(false);
  const [isMaturedAllocationChecked, setIsMaturedAllocationChecked] = useState(false);
  const [isTerminatedChecked, setIsTerminatedChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  // View Options state
  const today = new Date().toISOString().split("T")[0];
  const [showInactive, setShowInactive]                     = useState(false);
  const [sharePriceCompDate, setSharePriceCompDate]         = useState(today);
  const [indexValueCompDate, setIndexValueCompDate]         = useState(today);
  const [showHistoryBetween, setShowHistoryBetween]         = useState(false);
  const [historyFromDate, setHistoryFromDate]               = useState(today);
  const [historyToDate, setHistoryToDate]                   = useState(today);
  const [showHistoryLastDays, setShowHistoryLastDays]       = useState(true);
  const [lastDays, setLastDays]                             = useState(100);
  const [applyFilter, setApplyFilter]                       = useState(true);

  const handleSaveViewOptions = async () => {
    if (!sqlUserID) {
      console.error("sqlUserID not found in session");
      return;
    }
    try {
      const response = await fetch(getApiUrl(API_CONFIG.COUNTERS.UPDATE_SHARES_VIEW_OPTIONS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userID: sqlUserID,
          comparisonDate: sharePriceCompDate,
        }),
      });
      const result = await response.json();
      if (result.status !== "Ok") {
        console.error("Failed to save view options:", result.message);
      }
    } catch (err) {
      console.error("Error saving view options:", err);
    }
  };

  // Performance tab state
  const [performanceData, setPerformanceData] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [selectedPerfRow, setSelectedPerfRow] = useState(null);

  const fetchPerformanceData = async () => {
    setPerformanceLoading(true);
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ANALYTICS.COUNTERDETAILS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userID: sqlUserID,
          comparisonDate: sharePriceCompDate,
          showInactive,
        }),
      });
      const result = await response.json();
      setPerformanceData(Array.isArray(result) ? result : result.data ?? []);
    } catch (err) {
      console.error("Error fetching counter details:", err);
    } finally {
      setPerformanceLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformanceData();
  }, [sharePriceCompDate, showInactive]);

  const portfolioPieData = useMemo(() => {
    const total = performanceData.reduce(
      (sum, r) => sum + Math.abs(r.difference ?? 0), 0
    );
    if (total === 0) return [];
    return performanceData.map((r) => ({
      counter: r.name,
      percentage: (Math.abs(r.difference ?? 0) / total) * 100,
    }));
  }, [performanceData]);

  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  const btnStyle = { padding: "2px 12px", fontSize: 12, border: "1px solid #aaa", background: "#f0f0f0", cursor: "pointer", borderRadius: 2 };

  return (

    <div className="orders-container">

          
                  <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList >
              <Tab className="w-1/4 h-10">Counters</Tab>
              <Tab className="w-1/4 h-10">Performance</Tab>
              <Tab className="w-1/4 h-10">Price Input</Tab>
              <Tab className="w-1/4 h-10">Indexes / Indicators</Tab>
              <Tab className="w-1/4 h-10">View Options</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <EQCountersListGrid
            key={gridKey}
            onSelectOrder={(row) => { setSelectedOrder(row); setEditMode(false); }}
            onNew={handleNew}
            onEdit={handleEdit}
            onSave={handleSave}
            onCancel={handleCancel}
            focusID={savedID}
            filters={{
              showFilters: isFilterChecked,
              showConfirmed: isConfirmedChecked,
              showConfirmedAllocation: isConfirmedAllocationChecked,
              showRejected: isRejectedChecked,
              showRejectedAllocation: isRejectedAllocationChecked,
              showMatured: isMaturedChecked,
              showMaturedAllocation: isMaturedAllocationChecked,
              showTerminated: isTerminatedChecked,
              fromDate: fromDate,
              toDate: toDate,
            }}
          />
        </div>
        <div style={{ overflow: "auto", height: "100%" }}>
          {/* ── Counter Details ── */}
          <div style={{ padding: "8px 12px", fontSize: 12 }}>
            {(() => {
              const lbl = { width: 110, textAlign: "right", paddingRight: 8, color: "#555", flexShrink: 0 };
              const row = { display: "flex", alignItems: "center", marginBottom: 4 };
              const sel = { height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 200, background: editMode ? "#fff" : "#f5f5f5" };
              const inp = { height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 200, background: "#fff" };
              const disp = { color: "#1a56db", fontWeight: 500 };
              const fd = formData;
              const so = selectedOrder;
              return (
                <>
                  <div style={row}>
                    <span style={lbl}>Name</span>
                    {editMode
                      ? <input style={inp} value={fd.name} onChange={(e) => setFormData({ ...fd, name: e.target.value })} />
                      : <span style={disp}>{so?.name || "—"}</span>}
                  </div>
                  <div style={row}>
                    <span style={lbl}>Short Name</span>
                    {editMode
                      ? <input style={inp} value={fd.shortName} onChange={(e) => setFormData({ ...fd, shortName: e.target.value })} />
                      : <span style={disp}>{so?.shortName || "—"}</span>}
                  </div>
                  <div style={row}>
                    <span style={lbl}>Sector</span>
                    <select style={sel} disabled={!editMode}
                      value={editMode ? fd.counterIndustryType : (so?.counterIndustryType ?? "")}
                      onChange={(e) => editMode && setFormData({ ...fd, counterIndustryType: e.target.value })}>
                      <option value="">—</option>
                      {categoryOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={row}>
                    <span style={lbl}>Category</span>
                    <select style={sel} disabled={!editMode}
                      value={editMode ? fd.counterCategoryType : (so?.counterCategoryType ?? "")}
                      onChange={(e) => editMode && setFormData({ ...fd, counterCategoryType: e.target.value })}>
                      <option value="">—</option>
                      {eqIndexOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={row}>
                    <span style={lbl}>Transfer Secretary</span>
                    <select style={sel} disabled={!editMode}
                      value={editMode ? fd.transferSecretaryID : (so?.transferSecretaryID ?? "")}
                      onChange={(e) => editMode && setFormData({ ...fd, transferSecretaryID: e.target.value })}>
                      <option value="">—</option>
                      {transferSecretaryOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>

                  <div style={{ fontSize: 11, fontWeight: 600, color: "#444", margin: "6px 0 4px 118px", letterSpacing: "0.02em" }}>Issued Shares</div>

                  <div style={row}>
                    <span style={lbl}>Issued Shares</span>
                    {editMode
                      ? <input style={inp} type="number" value={fd.issuedShares} onChange={(e) => setFormData({ ...fd, issuedShares: e.target.value })} />
                      : <span style={disp}>{so?.issuedShares?.toLocaleString() || "—"}</span>}
                  </div>
                  <div style={row}>
                    <span style={lbl}>Currency</span>
                    <select style={sel} disabled={!editMode}
                      value={editMode ? fd.currencyID : (so?.currencyID ?? "")}
                      onChange={(e) => editMode && setFormData({ ...fd, currencyID: e.target.value })}>
                      <option value="">—</option>
                      {currencyOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={row}>
                    <span style={lbl}>Market</span>
                    <select style={sel} disabled={!editMode}
                      value={editMode ? fd.tradingMarketID : (so?.tradingMarketID ?? "")}
                      onChange={(e) => editMode && setFormData({ ...fd, tradingMarketID: e.target.value })}>
                      <option value="">—</option>
                      {tradingMarketOptions.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>

                  <div style={{ ...row, marginLeft: 118, gap: 6 }}>
                    <input type="checkbox"
                      checked={editMode ? fd.preferential : (so?.preferential ?? false)}
                      disabled={!editMode}
                      onChange={(e) => editMode && setFormData({ ...fd, preferential: e.target.checked })} />
                    <span>Preferential</span>
                  </div>
                  <div style={{ ...row, marginLeft: 118, gap: 6 }}>
                    <input type="checkbox"
                      checked={editMode ? fd.active : (so?.active ?? false)}
                      disabled={!editMode}
                      onChange={(e) => editMode && setFormData({ ...fd, active: e.target.checked })} />
                    <span>Active</span>
                  </div>
                </>
              );
            })()}
          </div>

          {/* ── Price History ── */}
          <div style={{ background: "#b0b8c4", padding: "3px 8px", fontWeight: "bold", fontSize: 12, margin: "4px 0 0" }}>Price History</div>
          <EQPriceHistoryItemListGrid
            selectedCounterId={selectedOrder?.id}
            parentRow={selectedOrder}
          />
        </div>
      </SplitPane>
              </Tabs>
            </TabPanel>

            <TabPanel>
              <SplitPane className="split-pane-wrapper" split="vertical" minSize={300}>
                {/* Left — Performance Grid */}
                <div className="left-pane-grid">
                  <DataGrid
                    dataSource={performanceData}
                    showBorders
                    showRowLines
                    rowAlternationEnabled
                    hoverStateEnabled
                    columnAutoWidth={false}
                    wordWrapEnabled={false}
                    onRowClick={(e) => setSelectedPerfRow(e.data)}
                    height="100%"
                  >
                    <DxLoadPanel enabled={performanceLoading} />
                    <GroupPanel visible emptyPanelText="Drag a column header here to group by that column" />
                    <Grouping autoExpandAll={false} />
                    <FilterRow visible={false} />
                    <Selection mode="single" />

                    <Column dataField="name" caption="Name" width={120} />
                    <Column
                      caption="Mo"
                      width={36}
                      alignment="center"
                      cellRender={({ data }) => {
                        const d = data.difference ?? 0;
                        return d >= 0
                          ? <span style={{ color: "#16a34a", fontSize: 14 }}>&#9650;</span>
                          : <span style={{ color: "#dc2626", fontSize: 14 }}>&#9660;</span>;
                      }}
                    />
                    <Column dataField="currentSharesHeld" caption="Current Shares Held" width={140} alignment="right"
                      format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="price" caption="Price" width={80} alignment="right"
                      format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="previousPrice" caption="Previous Price" width={110} alignment="right"
                      format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="difference" caption="Difference" width={90} alignment="right"
                      format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="percentChange" caption="%" width={70} alignment="right"
                      format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="sector" caption="Sector" minWidth={100} />
                  </DataGrid>
                </div>

                {/* Right — Portfolio Pie Chart */}
                <div style={{ display: "flex", flexDirection: "column", padding: "8px", height: "100%" }}>
                 
                  <div style={{ flex: 1, minHeight: 200 }}>
                    <PortfolioPieChart dataSource={portfolioPieData} />
                  </div>
                </div>
              </SplitPane>
            </TabPanel>

             <TabPanel>
              <div className="mt-3">
                        <PriceInput />
                 </div>
            </TabPanel>

            <TabPanel>
              <div className="mt-3">
                <Indexes />
              </div>
            </TabPanel>

            {/* View Options Tab */}
            <TabPanel>
              <div style={{ padding: "12px 16px", maxWidth: 480, fontSize: 12 }}>

                {/* ── Filter Options ── */}
                <div style={{ background: "#b0b8c4", padding: "3px 8px", fontWeight: "bold", fontSize: 12, marginBottom: 6 }}>Filter Options</div>
                <div style={{ paddingLeft: 8, marginBottom: 12 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
                    Show inactive shares, indexes and indicators
                  </label>
                </div>

                {/* ── Dates ── */}
                <div style={{ background: "#b0b8c4", padding: "3px 8px", fontWeight: "bold", fontSize: 12, marginBottom: 8 }}>Dates</div>
                <div style={{ paddingLeft: 8, display: "flex", flexDirection: "column", gap: 6 }}>

                  {/* Share price comparison date */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 190, textAlign: "right", color: "#444" }}>Share price comparison date</span>
                    <input type="date" value={sharePriceCompDate} onChange={(e) => setSharePriceCompDate(e.target.value)}
                      style={{ height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 140 }} />
                  </div>

                  {/* Index value comparison date */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 190, textAlign: "right", color: "#444" }}>Index value comparison date</span>
                    <input type="date" value={indexValueCompDate} onChange={(e) => setIndexValueCompDate(e.target.value)}
                      style={{ height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 140 }} />
                  </div>

                  {/* Show history between */}
                  <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginTop: 4 }}>
                    <input type="checkbox" checked={showHistoryBetween} onChange={(e) => setShowHistoryBetween(e.target.checked)} />
                    Show share prices / index history between
                  </label>
                  <div style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 4 }}>
                    <input type="date" value={historyFromDate} onChange={(e) => setHistoryFromDate(e.target.value)}
                      disabled={!showHistoryBetween}
                      style={{ height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 140, opacity: showHistoryBetween ? 1 : 0.5 }} />
                    <span style={{ color: "#555" }}>and...</span>
                    <input type="date" value={historyToDate} onChange={(e) => setHistoryToDate(e.target.value)}
                      disabled={!showHistoryBetween}
                      style={{ height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 140, opacity: showHistoryBetween ? 1 : 0.5 }} />
                  </div>

                  {/* Show history last N days */}
                  <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginTop: 4 }}>
                    <input type="checkbox" checked={showHistoryLastDays} onChange={(e) => setShowHistoryLastDays(e.target.checked)} />
                    Show share prices / index history for the last ...
                    <input type="number" value={lastDays} onChange={(e) => setLastDays(Number(e.target.value))}
                      disabled={!showHistoryLastDays}
                      style={{ height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 52, textAlign: "right", opacity: showHistoryLastDays ? 1 : 0.5 }} />
                    <span style={{ color: "#555" }}>days</span>
                  </label>

                  {/* Apply Filter */}
                  <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginTop: 4 }}>
                    <input type="checkbox" checked={applyFilter} onChange={(e) => setApplyFilter(e.target.checked)} />
                    Apply Filter
                  </label>
                </div>

                {/* ── OK / Cancel ── */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
                  <button onClick={handleSaveViewOptions} style={{ padding: "3px 18px", fontSize: 12, border: "1px solid #aaa", background: "#f0f0f0", cursor: "pointer", borderRadius: 2 }}>
                    OK
                  </button>
                  <button style={{ padding: "3px 18px", fontSize: 12, border: "1px solid #aaa", background: "#f0f0f0", cursor: "pointer", borderRadius: 2 }}>
                    Cancel
                  </button>
                </div>
              </div>
            </TabPanel>


            



          </Tabs>
             
       
    </div>


  
  );
};

export default EQCounters;
