// MMViewClientTransGrid.js
import React, { useCallback, useEffect, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";

import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  Selection,
  Toolbar,
  Item,
  MasterDetail,
  Export,
} from "devextreme-react/data-grid";

import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";

import axios from "axios";

import { CheckCircle2, XCircle } from "lucide-react";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";

const exportFormats = ["xlsx", "pdf"];

/* ------------------------------------------------------------------ */
/*  Helper components (unchanged)                                     */
/* ------------------------------------------------------------------ */
function StatusCell(props) {
  const { confirmed, rejected } = props.data;
  if (confirmed) {
    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        <CheckCircle2 size={20} color="green" />
      </div>
    );
  }
  if (rejected) {
    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        <XCircle size={20} color="red" />
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <span style={{ fontSize: "12px", color: "#999" }}>-</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Export helpers                                                    */
/* ------------------------------------------------------------------ */
function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Transactions");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer]), "Transactions.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("Transactions.pdf");
    });
  }
}


function MMViewClientTransGrid(props) {

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const dataGridRef = useRef(null);
  const contextMenuRef = useRef(null);
  const printBtnRef = useRef(null);
  const [expanded, setExpanded] = useState(true);
  const [showChargeConfirm, setShowChargeConfirm] = useState(false);
  const [pendingChargeRow, setPendingChargeRow] = useState(null);
  const [printMenuOpen, setPrintMenuOpen] = useState(false);


  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const payload = {
          accountID: props.selectedAccountId || 0,
          startDate: props.fromDate ? props.fromDate.toISOString() : new Date().toISOString(),
          endDate: props.toDate ? props.toDate.toISOString() : new Date().toISOString(),
        };

        console.log("📋 Fetching transactions with payload:", payload);

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.CLIENT_ACCOUNT),
          payload,
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.data && response.data.status === "Ok" && Array.isArray(response.data.data)) {
          console.log("✅ Transactions fetched:", response.data.data);
          setApiData(response.data.data);
        } else {
          console.warn("Unexpected response format", response.data);
          setApiData([]);
        }
      } catch (err) {
        console.error("Failed to fetch transactions:", err);
        setApiData([]);
      }
    };

    fetchTransactions();
  }, [props.selectedAccountId, props.fromDate, props.toDate, props.filters]); // Re-fetch when these change

  // ----------------------------------------------------------------
  //  Context-menu actions
  // ----------------------------------------------------------------
  const formatDate = (d) => {
    if (!d) return new Date().toISOString().split("T")[0];
    return new Date(d).toISOString().split("T")[0];
  };

  const handlePrintStatement = useCallback(async (row) => {
    try {
      const payload = {
        id: props.selectedAccountId || row.id,
        startDate: formatDate(props.fromDate),
        endDate: formatDate(props.toDate),
      };
      console.log("📤 Print Statement payload:", payload);

      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.ACCOUNT_TRANSACTION_LIST), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const pdfBlob = await response.blob();

      if (pdfBlob.type !== "application/pdf") {
        const text = await pdfBlob.text();
        console.warn("⚠️ Response is not a PDF:", text.substring(0, 200));
        throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
      }

      const blobUrl = URL.createObjectURL(pdfBlob);
      const newTab = window.open(blobUrl, "_blank");
      if (newTab) {
        newTab.onload = () => setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      } else {
        alert("Popup blocked! Please allow popups for this site.");
        URL.revokeObjectURL(blobUrl);
      }
    } catch (error) {
      console.error("Error fetching statement PDF:", error);
      alert("Failed to load PDF: " + error.message);
    }
  }, [props.selectedAccountId, props.fromDate, props.toDate]);

  const handlePrintSummary = useCallback((row) => {
    console.log("Print Summary:", row);
  }, []);

  const handleInterestAccrual = useCallback((row) => {
    console.log("Interest Accrual:", row);
  }, []);

  const handlePrintUnitTrustStatement = useCallback((row) => {
    console.log("Print Unit Trust Statement:", row);
  }, []);

  const handlePrintWithCharge = useCallback((row) => {
    setPendingChargeRow(row);
    setShowChargeConfirm(true);
  }, []);

  const handlePrintUnitTrustWithCharge = useCallback((row) => {
    console.log("Print Unit Trust Statement With Charge:", row);
  }, []);

  const handleExportToExcel = useCallback(() => {
    dataGridRef.current?.instance?.exportToExcel(false);
  }, []);

  // ----------------------------------------------------------------
  //  Right-click → context menu
  // ----------------------------------------------------------------
  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];
      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;

        e.items.push(
          { text: "Print Statement",                          icon: "print",  onClick: () => handlePrintStatement(data) },
          { text: "Print Unit Trust Statement",               icon: "print",  onClick: () => handlePrintUnitTrustStatement(data) },
          { text: "Print With Charge",                        icon: "print",  onClick: () => handlePrintWithCharge(data) },
          { text: "Print Unit Trust Statement With Charge",   icon: "print",  onClick: () => handlePrintUnitTrustWithCharge(data) },
          { text: "Export to Excel",                          icon: "export", onClick: () => handleExportToExcel() }
        );

        setSelectedRow(data);
      }
    },
    [
      handlePrintStatement,
      handlePrintUnitTrustStatement,
      handlePrintWithCharge,
      handlePrintUnitTrustWithCharge,
      handleExportToExcel,
    ]
  );

  // ----------------------------------------------------------------
  //  Master-detail 
  // ----------------------------------------------------------------
  function DetailSection({ data }) {
    const d = data.data;
    return (
      <div style={{ padding: "8px", backgroundColor: "#f9f9f9", fontSize: "12px" }}>
        <strong>Instruction:</strong> {d.instruction || "-"} <br />
        <strong>Balancing Account:</strong> {d.balanceAccountName} ({d.balancingAccountNo}) <br />
        <strong>Deal Type:</strong> {d.dealTypeName || "-"} <br />
        <strong>Start – End:</strong> {d.startDate} → {d.endDate}
      </div>
    );
  }

  return (
    <div style={{ padding: "10px" }}>
      <DataGrid
        ref={dataGridRef}
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={true}
        allowColumnReordering={true}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        showBorders={true}
      >
        {/* ---------- Core features ---------- */}
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />
        <Export enabled={true} formats={exportFormats} />

        {/* ---------- Toolbar ---------- */}
        <Toolbar visible={true}>
          <Item name="searchPanel" />

                    <Item location="before">
                      <Button
                        icon="refresh"
                        hint="Refresh"
                       
                      />
                    </Item>
                     <Item location="before">
                      <div ref={printBtnRef} style={{ position: "relative" }}>
                        <Button
                        className="add-button"
                          icon="print"
                          hint="Print"
                          onClick={() => setPrintMenuOpen((v) => !v)}
                        />
                        {printMenuOpen && (
                          <>
                            <div
                              style={{ position: "fixed", inset: 0, zIndex: 999 }}
                              onClick={() => setPrintMenuOpen(false)}
                            />
                            <div style={{
                              position: "absolute", top: "100%", left: 0, zIndex: 1000,
                              background: "#fff", border: "1px solid #d1d5db",
                              borderRadius: 4, boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                              minWidth: 240, padding: "4px 0", fontSize: 12,
                            }}>
                              {[
                                { label: "Print Statement",                        handler: () => handlePrintStatement(selectedRow) },
                                { label: "Print Summary",                          handler: () => handlePrintSummary(selectedRow) },
                                { label: "Interest Accrual",                       handler: () => handleInterestAccrual(selectedRow) },
                                { label: "Export to Excel",                        handler: () => handleExportToExcel() },
                                { label: "Print Unit Trust Statement",             handler: () => handlePrintUnitTrustStatement(selectedRow) },
                                { label: "Print With Charge",                      handler: () => handlePrintWithCharge(selectedRow) },
                                { label: "Print Unit Trust Statement With Charge", handler: () => handlePrintUnitTrustWithCharge(selectedRow) },
                              ].map(({ label, handler }) => (
                                <div key={label}
                                  onClick={() => { handler(); setPrintMenuOpen(false); }}
                                  style={{ padding: "6px 16px", cursor: "pointer", whiteSpace: "nowrap" }}
                                  onMouseEnter={(e) => e.currentTarget.style.background = "#f3f4f6"}
                                  onMouseLeave={(e) => e.currentTarget.style.background = ""}
                                >
                                  {label}
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </Item>
          <Item location="after">
            <Button
              text={expanded ? "Collapse All" : "Expand All"}
              onClick={() => setExpanded((v) => !v)}
            />
          </Item>
          <Item name="columnChooserButton" />
        </Toolbar>

       
        <Column dataField="id" caption="ID" width={80} />
        <Column dataField="confirmed" caption="Status" width={60} cellRender={StatusCell} allowSorting={false} />
        <Column dataField="creationDate" caption="Creation Date" width={140} />
        <Column dataField="valueDate" caption="Value Date" width={140} />
        <Column dataField="accountNo" caption="Account No" width={120} />
        <Column dataField="accountName" caption="Account Name" width={180} />
        <Column dataField="transactionTypeName" caption="Txn Type" width={120} />
        <Column dataField="amount" caption="Amount" width={110} format={{ type: "fixedPoint", precision: 2 }} />

        <Column dataField="creditAmount" caption="Credit" width={110} format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="balanceBroughForward" caption="Bal B/F" width={110} format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="transactionAvailableBalance" caption="Avail Bal" width={120} format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="transactionActualBalance" caption="Actual Bal" width={120} format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="instruction" caption="Instruction" width={200} />
        <Column dataField="balancingAccountNo" caption="Bal Acct No" width={130} />
        <Column dataField="balancingAccountName" caption="Bal Acct Name" width={180} />
        <Column dataField="startDate" caption="Start Date" width={140} />
        <Column dataField="endDate" caption="End Date" width={140} />

        {/* --- ------- ---- ---- Master-detail (optional) -- ----- ----- */}
        <MasterDetail enabled={true} component={DetailSection} />


      </DataGrid>

      {/* ---------- Context Menu ---------- */}
      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={(e) => {
          // The click handler is already wired inside onContextMenuPreparing
        }}
      />

      {/* ---------- Print With Charge confirmation modal ---------- */}
      {showChargeConfirm && (
        <div style={{
          position: "fixed", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 9999,
        }}>
          <div style={{
            background: "#fff", border: "1px solid #ccc",
            borderRadius: "4px", padding: "20px 24px",
            minWidth: "320px", boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <span style={{ fontSize: "22px" }}>⚠️</span>
              <span style={{ fontSize: "14px" }}>Are you sure you want to charge for printing statement?</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                style={{ padding: "5px 18px", cursor: "pointer" }}
                onClick={() => {
                  setShowChargeConfirm(false);
                  handlePrintStatement(pendingChargeRow);
                  setPendingChargeRow(null);
                }}
              >
                Yes
              </button>
              <button
                style={{ padding: "5px 18px", cursor: "pointer" }}
                onClick={() => {
                  setShowChargeConfirm(false);
                  setPendingChargeRow(null);
                }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MMViewClientTransGrid;