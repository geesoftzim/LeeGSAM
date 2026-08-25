import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  FilterRow,
  SearchPanel,
  Selection,
  Summary,
  TotalItem,
  Toolbar,
  Item,
  Export,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import "./MMAccountBalancesListGrid.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "AccountBalances.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("AccountBalances.pdf");
    });
  }
}

function MMAccountBalancesListGrid(props) {
  const [apiData,      setApiData]      = useState([]);
  const [accountTypes, setAccountTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(0);
  const [isLoading,    setIsLoading]    = useState(false);
  const dataGridRef = useRef(null);

  // ── Fetch account type dropdown options ──────────────────────────────────
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.PARAMS.ACCOUNT_PARAMS))
      .then((r) => r.json())
      .then((json) => setAccountTypes((json?.data?.AccountType || []).filter((t) => t.mmAllowStatement === true)))
      .catch((e) => console.error("AccountParams fetch failed:", e));
  }, []);

  // ── Fetch grid data when type changes ────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ACCOUNT_LIST), {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ accountType: selectedType }),
        });
        const json = await response.json();
        setApiData(json?.data || []);
      } catch (e) {
        console.error("AccountList fetch failed:", e);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [selectedType]);

  const onSelectionChanged = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((row) => {
      setSelectedRow(row);
      props.onSelectAccount?.(row);
    });
  }, [props]);

  const onContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row?.rowType === "data") {
      e.items.push(
        { text: "Refresh", icon: "refresh", onClick: () => setSelectedType((v) => v) },
      );
    }
  }, []);

  return (
    <div style={{ position: "relative" }}>
      <LoadPanel
        visible={isLoading}
        message="Loading..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.4)"
      />

      {/* ── Type filter ───────────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0 6px" }}>
        <span style={{ fontSize: 12, color: "#333", flexShrink: 0 }}>Type</span>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(Number(e.target.value))}
          style={{ fontSize: 12, border: "1px solid #aaa", padding: "2px 5px", height: 24, background: "#fff" }}
        >
          <option value={0}>-- All --</option>
          {accountTypes.map((t) => (
            <option key={t.type} value={t.type}>{t.name}</option>
          ))}
        </select>
      </div>

      <DataGrid
        ref={dataGridRef}
        id="mmAccountBalancesGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={onSelectionChanged}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 180px)"
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        <Column dataField="id"            visible={false} />
        <Column dataField="accountNo"     caption="Account No"       width={130} />
        <Column dataField="accountName"   caption="Account Name"     width={180} />
        <Column dataField="clientNo"      caption="Client No"        width={80} />
        <Column dataField="counterpartyTypeName" caption="Counterparty"  width={200} />
        <Column dataField="accountTypeName"      caption="Account Type"  width={110} />
        <Column dataField="currCode"      caption="Currency"         width={75} />
        <Column dataField="actualBalance"    caption="Actual Balance"    width={120} format="#,##0.00" />
        <Column dataField="availableBalance" caption="Available Balance" width={130} format="#,##0.00" />
        <Column dataField="interestRate"     caption="Interest %"        width={90}  format="#0.####" />
        <Column dataField="commissionRate"   caption="Commission %"      width={100} format="#0.####" />
        <Column dataField="managementFeeRate" caption="Mgmt Fee %"       width={90}  format="#0.####" />
        <Column dataField="custodialGroupName" caption="Custodian"       width={120} />
        <Column dataField="interestGroupName"  caption="Interest Group"  width={130} />
        <Column dataField="narrative"     caption="Narrative"        width={160} />
        <Column dataField="active"        caption="Active"           width={65}  dataType="boolean" />
        <Column dataField="blocked"       caption="Blocked"          width={70}  dataType="boolean" />
        <Column dataField="username"      caption="User"             width={100} />
        <Column dataField="creationDate"  caption="Created"          width={140} />
        <Column dataField="dimensionName"  visible={false} />
        <Column dataField="dimension2Name" visible={false} />
        <Column dataField="dimension3Name" visible={false} />
        <Column dataField="dimension4Name" visible={false} />
        <Column dataField="dimension5Name" visible={false} />
        <Column dataField="status"         visible={false} />

        <Toolbar>
          <Item location="before">
            <Button
              className="refresh-button"
              icon="refresh"
              hint="Refresh"
              onClick={() => setSelectedType((v) => v === -1 ? 0 : v)}
            />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel"         location="before" />
        </Toolbar>

        <Summary>
          <TotalItem column="actualBalance"    summaryType="sum" valueFormat="#,##0.00" displayFormat="Total: {0}" />
          <TotalItem column="availableBalance" summaryType="sum" valueFormat="#,##0.00" displayFormat="Total: {0}" />
        </Summary>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>
    </div>
  );
}

export default MMAccountBalancesListGrid;
