"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, GroupPanel, Grouping,
  Paging, Scrolling, Selection, Summary, TotalItem, Toolbar, Item,
  Export, MasterDetail,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { CheckCircle2, XCircle } from "lucide-react";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import "../mm_placement/MMPlacement.css";

const exportFormats = ["xlsx", "pdf"];

function StatusCell({ data }) {
  const s = { display: "flex", alignItems: "center", justifyContent: "center" };
  if (data.confirmed && !data.rejected) return <div style={s}><CheckCircle2 size={18} color="green" /></div>;
  if (data.rejected)                    return <div style={s}><XCircle      size={18} color="red"   /></div>;
  return <div style={s}><span style={{ fontSize: 12, color: "#999" }}>–</span></div>;
}

/* ── MasterDetail: distribution allocations for selected expense ── */
function AllocationDetail({ data }) {
  const expense = data.data;
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const id = expense?.iD ?? expense?.id ?? expense?.ID;
    if (!id) return;
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.EXPENSE_DISTRIBUTION_ALLOCATIONS);
    console.log("📋 [PRExpenses] POST ExpenseDistributionAllocations →", url, { expenseID: id });
    fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expenseID: id }),
    })
      .then(r => r.json())
      .then(json => {
        const rows = Array.isArray(json.data) ? json.data : [];
        console.log("✅ [PRExpenses] ExpenseDistributionAllocations rows:", rows.length, rows);
        setRows(rows);
      })
      .catch(e => console.error("❌ [PRExpenses] ExpenseDistributionAllocations error:", e))
      .finally(() => setLoading(false));
  }, [expense?.iD, expense?.id, expense?.ID]);

  return (
    <div style={{ padding: "8px 4px" }}>
      <LoadPanel visible={loading} message="Loading allocations…" showIndicator showPane shading shadingColor="rgba(0,0,0,0.3)" />
      <DataGrid dataSource={rows} showBorders height={200} style={{ fontSize: 11 }}
        noDataText={loading ? "Loading…" : "No distribution allocations"}>
        <FilterRow visible />
        <Column dataField="accountName" caption="Account Name" minWidth={180} />
        <Column dataField="clientNo"    caption="Client No."   width={120} />
        <Column dataField="accountNo"   caption="Account No."  width={130} />
        <Column dataField="unitsHeld"   caption="Units Held"   dataType="number" format={{ type: "fixedPoint", precision: 4 }} width={110} />
        <Column dataField="amount"      caption="Amount"       dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
        <Column dataField="valueDate"   caption="Value Date"   dataType="date" width={110} />
      </DataGrid>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("Expenses");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "PropertyExpenses.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("PropertyExpenses.pdf")
    );
  }
}

export default function PRExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading]   = useState(false);

  /* ── view options ── */
  const [showFilter,    setShowFilter]    = useState(false);
  const [showConfirmed, setShowConfirmed] = useState(false);
  const [showRejected,  setShowRejected]  = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate,   setToDate]   = useState(null);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.EXPENSE_LIST_ALL);
    console.log("📋 [PRExpenses] POST ExpenseListAll →", url, { filter: showFilter });
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filter: showFilter }),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRExpenses] ExpenseListAll rows:", data.length, data);
      setExpenses(data);
    } catch (e) { console.error("❌ [PRExpenses] ExpenseListAll error:", e); }
    finally { setLoading(false); }
  }, [showFilter]);

  useEffect(() => { loadExpenses(); }, [loadExpenses]);

  return (
    <div className="orders-container">
      <Tabs forceRenderTabPanel defaultIndex={0}>
        <TabList>
          <Tab>Expenses{expenses.length ? `, ${expenses.length}` : ""}</Tab>
          <Tab>View Options</Tab>
        </TabList>

        {/* ── Tab 1: Expenses grid with MasterDetail ── */}
        <TabPanel>
          <div style={{ position: "relative", height: "calc(100vh - 120px)" }}>
            <LoadPanel
              visible={loading}
              message="Loading expenses…"
              showIndicator showPane shading
              shadingColor="rgba(0,0,0,0.4)"
            />
            <DataGrid
              dataSource={expenses}
              keyExpr="iD"
              allowColumnResizing
              allowColumnReordering
              hoverStateEnabled
              rowAlternationEnabled
              onExporting={exportGrid}
              noDataText={loading ? "Loading…" : "No expenses"}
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
                  <Button icon="refresh" hint="Refresh" onClick={loadExpenses} className="refresh-button" />
                </Item>
                <Item name="groupPanel" />
                <Item name="searchPanel" />
                <Item name="exportButton" />
              </Toolbar>

              <Column caption="" width={36} allowSorting={false} allowFiltering={false}
                cellRender={({ data }) => <StatusCell data={data} />} />
              <Column dataField="valueDate"       caption="Value Date"    dataType="date"   width={110} />
              <Column dataField="propertyName"    caption="Property"      minWidth={160} />
              <Column dataField="expenseTypeName" caption="Expense Type"  width={140} />
              <Column dataField="description"     caption="Description"   minWidth={180} />
              <Column dataField="amount"          caption="Amount"        dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={130} />
              <Column dataField="commission"      caption="Commission"    dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={110} />
              <Column dataField="paymentTypeName" caption="Payment Type"  width={130} />
              <Column dataField="agentName"       caption="Agent"         width={160} />
              <Column dataField="confirmed"       caption="Confirmed"     dataType="boolean" width={85} />
              <Column dataField="rejected"        caption="Rejected"      dataType="boolean" width={75} />
              <Column dataField="userName"        caption="User"          width={110} />

              <Summary>
                <TotalItem column="amount"     summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
                <TotalItem column="commission" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
              </Summary>

              <MasterDetail enabled component={AllocationDetail} />
            </DataGrid>
          </div>
        </TabPanel>

        {/* ── Tab 2: View Options ── */}
        <TabPanel>
          <InLineCheckFieldsFields
            name="Show Confirmed"
            checked={showConfirmed}
            onCheckedChange={setShowConfirmed}
            name2="Show Rejected"
            checked2={showRejected}
            onCheckedChange2={setShowRejected}
          />
          <div className="ml-48 mt-3 w-3xs">
            <InLineDatePickerFields name="From Date" value={fromDate} onDateChange={setFromDate} />
          </div>
          <div className="ml-48 mt-2 w-3xs">
            <InLineDatePickerFields name="To Date"   value={toDate}   onDateChange={setToDate} />
          </div>
          <div className="ml-40">
            <CheckBoxFields name="Apply Filters" checked={showFilter} onCheckedChange={setShowFilter} />
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}
