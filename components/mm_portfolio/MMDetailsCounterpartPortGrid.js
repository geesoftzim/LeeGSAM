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


function MMDetailsCounterpartPortGrid(props) {

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const dataGridRef = useRef(null);
  const contextMenuRef = useRef(null);
  const [expanded, setExpanded] = useState(true);


  useEffect(() => {
    const fetchTransactions = async () => {
      if (!props.accountDetails?.counterpartyID) return;
      try {
        const payload = {
          counterpartyID: props.accountDetails.counterpartyID || 0,
          date:           props.fromDate ? props.fromDate.toISOString() : new Date().toISOString(),
          filter:         true,
        };

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.PORTFOLIO_VIEW),
          payload,
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.data?.status === "Ok" && Array.isArray(response.data.data)) {
          setApiData(response.data.data);
          props.onPortfolioDataChange?.(response.data.data);
        } else {
          setApiData([]);
          props.onPortfolioDataChange?.([]);
        }
      } catch (err) {
        console.error("PortfolioView fetch failed:", err);
        setApiData([]);
      }
    };

    fetchTransactions();
  }, [props.selectedAccountId, props.fromDate, props.accountDetails]);

  // ----------------------------------------------------------------
  //  Context-menu actions (you can replace alerts with real logic)
  // ----------------------------------------------------------------
  const handleNewOrder = useCallback((row) => {
    alert(`New Order for ${row.accountName}`);
  }, []);

  const handleGoToPlacement = useCallback((row) => {
    alert(`Go To Placement for ${row.accountName}`);
  }, []);

  const handleConfirm = useCallback((row) => {
    alert(`Confirm transaction #${row.id}`);
  }, []);

  const handleUnConfirm = useCallback((row) => {
    alert(`Un-confirm transaction #${row.id}`);
  }, []);

  const handleReject = useCallback((row) => {
    alert(`Reject transaction #${row.id}`);
  }, []);

  const handleUnReject = useCallback((row) => {
    alert(`Un-reject transaction #${row.id}`);
  }, []);

  const handleExportToExcel = useCallback((row) => {
    alert(`Export transaction #${row.id} to Excel`);
  }, []);

  // ----------------------------------------------------------------
  //  Right-click → context menu
  // ----------------------------------------------------------------
  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];
      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        e.items.push(
          { text: "New Order", icon: "plus", onClick: () => handleNewOrder(data) },
          { text: "Go To Placement", icon: "forward", onClick: () => handleGoToPlacement(data) },
          { text: "Confirm", icon: "check", onClick: () => handleConfirm(data), disabled: isConfirmed },
          { text: "Un Confirm Order", icon: "undo", onClick: () => handleUnConfirm(data) },
          { text: "Reject Order", icon: "close", onClick: () => handleReject(data),Snackbar: true, disabled: isRejected },
          { text: "Un Reject Order", icon: "redo", onClick: () => handleUnReject(data) },
          { text: "Export to Excel", icon: "export", onClick: () => handleExportToExcel(data) }
        );

        setSelectedRow(data);
      }
    },
    [
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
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
           height="calc(100vh - 200px)" // Grid Fixed Height
      >
        {/* ---------- Core features ---------- */}
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />
        <Export enabled={true} formats={exportFormats} />

        {/* ---------- Toolbar ---------- */}
        <Toolbar visible={false}>
          <Item name="searchPanel" />
          <Item location="after">
            <Button
              text={expanded ? "Collapse All" : "Expand All"}
              onClick={() => setExpanded((v) => !v)}
            />
          </Item>
          <Item name="columnChooserButton" />
        </Toolbar>

       
        <Column dataField="id"                  visible={false} />
        <Column dataField="dealNo"               caption="Deal No"          width={120} />
        <Column dataField="accountNo"            caption="Account No"       width={120} />
        <Column dataField="counterpartyName"     caption="Counterparty"     width={200} />
        <Column dataField="clientNo"             caption="Client No"        width={80} />
        <Column dataField="instrumentTypeName"   caption="Instrument"       width={140} />
        <Column dataField="currCode"             caption="Ccy"              width={60} />
        <Column dataField="valueDate"            caption="Value Date"       width={110} />
        <Column dataField="maturityDate"         caption="Maturity Date"    width={110} />
        <Column dataField="tenor"                caption="Tenor"            width={65} />
        <Column dataField="daysToRun"            caption="Days Left"        width={75} />
        <Column dataField="nominal"              caption="Nominal"          width={120} format="#,##0.00" />
        <Column dataField="marketValue"          caption="Market Value"     width={120} format="#,##0.00" />
        <Column dataField="maturityValue"        caption="Maturity Value"   width={120} format="#,##0.00" />
        <Column dataField="interest"             caption="Interest"         width={110} format="#,##0.00" />
        <Column dataField="interestAccrued"      caption="Interest Accrued" width={120} format="#,##0.00" />
        <Column dataField="netInterestAccrued"   caption="Net Accrued"      width={110} format="#,##0.00" />
        <Column dataField="yieldRate"            caption="Yield %"          width={80}  format="#0.####" />
        <Column dataField="exposureName"         caption="Exposure"         width={150} />
        <Column dataField="rateTypeName"         caption="Rate Type"        width={90} />
        <Column dataField="accountTypeName"      caption="Account Type"     width={100} />
        <Column dataField="userName"             caption="User"             width={90} />
        <Column dataField="confirmed"            caption="Confirmed"        width={80}  dataType="boolean" />
        <Column dataField="rejected"             caption="Rejected"         width={75}  dataType="boolean" />
        <Column dataField="matured"              caption="Matured"          width={75}  dataType="boolean" />
        <Column dataField="terminated"           caption="Terminated"       width={85}  dataType="boolean" />
        <Column dataField="daysRun"              visible={false} />
        <Column dataField="price"                visible={false} />
        <Column dataField="vat"                  visible={false} />
        <Column dataField="tax"                  visible={false} />
        <Column dataField="witholdingTax"        visible={false} />
        <Column dataField="commission"           visible={false} />
        <Column dataField="commissionPercentage" visible={false} />

        {/* ---------- Master-detail (optional) ---------- */}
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
    </div>
  );
}

export default MMDetailsCounterpartPortGrid;