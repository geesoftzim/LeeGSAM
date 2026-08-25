import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  FilterRow,
  SearchPanel,
  Selection,
  Toolbar,
  Item,
  Export,
} from "devextreme-react/data-grid";
import { LoadPanel } from "devextreme-react/load-panel";
import { Button } from "devextreme-react/button";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./AuditTrailListGrid.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Audit Trail Details");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(
          new Blob([buffer], { type: "application/octet-stream" }),
          "AuditTrailDetails.xlsx"
        );
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("AuditTrailDetails.pdf");
    });
  }
}

function toIsoDate(value) {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (isNaN(d)) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function AuditTrailDetailsListGrid(props) {
  const { startDate, endDate, selectedItem, selectedOrder } = props;
  const setStartDate = props.onStartDateChange;
  const setEndDate = props.onEndDateChange;

  const [apiData, setApiData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [itemsRawData, setItemsRawData] = useState([]);

  const dataGridRef = useRef(null);

  const itemsOptions = useMemo(
    () => itemsRawData.map((i) => ({ label: i.alias, value: i.object })),
    [itemsRawData]
  );

  const handleItemSelect = useCallback((v) => props.onItemSelect?.(v), [props.onItemSelect]);

  useEffect(() => {
    if (!startDate || !endDate) return;
    const fetchItems = async () => {
      try {
        const response = await axios.post(
          getApiUrl(API_CONFIG.AUDIT_TRAIL.AUDIT_TRAIL_ITEMS),
          { startDate, endDate }
        );
        if (response.data?.data) setItemsRawData(response.data.data);
      } catch (error) {
        console.error("Error fetching audit trail items:", error);
      }
    };
    fetchItems();
  }, [startDate, endDate]);

  const fetchDetails = useCallback(async () => {
    if (!selectedOrder?.recordID || !selectedItem) return;
    setIsLoading(true);
    try {
      const date = toIsoDate(selectedOrder.valueDate ?? selectedOrder.creationDate);
      const payload = {
        recordID: selectedOrder.recordID,
        object: selectedItem,
        date,
      };
      console.log("Fetching audit trail details with payload:", payload);
      const response = await axios.post(
        getApiUrl(API_CONFIG.AUDIT_TRAIL.AUDIT_TRAIL_DETAILS),
        payload
      );
      setApiData(response.data?.data ?? []);
    } catch (error) {
      console.error("❌ Error fetching audit trail details:", error);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedOrder?.recordID, selectedOrder?.date, selectedOrder?.creationDate, selectedItem]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  return (
    <div className="App" style={{ position: "relative" }}>
      <div style={{ margin: "8px 16px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 8 }}>
          <div style={{  }}>
            <InLineDatePickerFields
              name="Start Date"
              value={startDate}
              onDateChange={setStartDate}
            />
          </div>
          <div style={{ }}>
            <InLineDatePickerFields
              name="End Date"
              value={endDate}
              onDateChange={setEndDate}
            />
          </div>
        </div>
        <div style={{ width: "32%" }}>
          <InLineOrderDetailsDropdown
            name="Items"
            value={selectedItem}
            options={itemsOptions}
            onSelect={handleItemSelect}
          />
        </div>
      </div>
      <LoadPanel
        visible={isLoading}
        message="Loading ..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.5)"
      />

      <DataGrid
        ref={dataGridRef}
        id="auditTrailDetailsGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={true}
        allowColumnReordering={true}
        onExporting={exportGrid}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 260px)"
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        <Toolbar>
          <Item location="before">
            <Button icon="refresh" hint="Refresh" onClick={fetchDetails} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Column dataField="id" visible={false} />
        <Column dataField="userName" caption="User" width={120} />
        <Column dataField="creationDate" caption="Date" width={160} />
        <Column dataField="object" caption="Object" width={160} />
        <Column dataField="field" caption="Field" width={160} />
        <Column dataField="action" caption="Action" width={100} />
        <Column dataField="newValue" caption="New Value" width={200} />
        <Column dataField="workstation" caption="Workstation" width={160} />
        <Column dataField="application" caption="Application" width={200} visible={false} />

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>
    </div>
  );
}

export default AuditTrailDetailsListGrid;
