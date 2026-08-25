import React, { useCallback, useEffect, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, ColumnChooser, ColumnFixing, FilterRow,
  SearchPanel, Selection, Export, Toolbar, Item,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import HolidayModal from "./HolidayModal";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Holidays");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "Holidays.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("Holidays.pdf");
    });
  }
}

function HolidaysListGrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal]           = useState(false);
  const [editData, setEditData]             = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dataGridRef                   = useRef(null);

  const refetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.APPLICATION_SETUP.HOLIDAYS));
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
      if (props.onCountChange) props.onCountChange(Array.isArray(data) ? data.length : 0);
    } catch (err) {
      console.error("❌ Holidays fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.onCountChange]);

  useEffect(() => { refetchData(); }, [refetchData]);

  const handleDelete = useCallback(() => {
    if (!selectedRow) return;
    setShowDeleteConfirm(true);
  }, [selectedRow]);

  const confirmDelete = useCallback(async () => {
    setShowDeleteConfirm(false);
    try {
      const payload = {
        isUpdate: false,
        isDelete: true,
        id:         selectedRow.id,
        name:       selectedRow.name,
        date:       selectedRow.date ? new Date(selectedRow.date).toISOString() : new Date().toISOString(),
        recur:      selectedRow.recur,
        nonWorking: selectedRow.nonWorking,
        weekly:     selectedRow.weekly,
        yearly:     selectedRow.yearly,
      };
      const res = await fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.HOLIDAY_SAVE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setSelectedRow(null);
      refetchData();
    } catch (e) {
      console.error("Holiday delete error:", e);
      alert(e.message);
    }
  }, [selectedRow, refetchData]);

  const onRowClick = useCallback((e) => {
    if (e.data) {
      setSelectedRow(e.data);
      if (props.onSelectRow) props.onSelectRow(e.data);
    }
  }, [props.onSelectRow]);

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

      <DataGrid
        ref={dataGridRef}
        id="holidaysListGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        allowColumnReordering={true}
        columnAutoWidth={true}
        onRowClick={onRowClick}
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
            <Button icon="refresh" hint="Refresh" onClick={refetchData} />
          </Item>
          <Item location="before">
            <Button className="add-button" icon="file" hint="New"
              onClick={() => { setEditData(null); setShowModal(true); }} />
          </Item>
          <Item location="before">
            <Button className="edit-button" icon="edit" hint="Edit"
              disabled={!selectedRow}
              onClick={() => { setEditData(selectedRow); setShowModal(true); }} />
          </Item>
          <Item location="before">
            <Button className="delete-button" icon="trash" hint="Delete"
              disabled={!selectedRow}
              onClick={handleDelete} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"          caption="ID"          width={60}  visible={false} />
        <Column dataField="name"        caption="Name"        minWidth={160} />
        <Column dataField="date"        caption="Date"        width={140} />
        <Column dataField="description" caption="Description" minWidth={180} />
        <Column dataField="recur"       caption="Recur"       width={70}  dataType="boolean" />
        <Column dataField="nonWorking"  caption="Non-Working" width={100} dataType="boolean" />
        <Column dataField="weekly"      caption="Weekly"      width={70}  dataType="boolean" />
        <Column dataField="yearly"      caption="Yearly"      width={70}  dataType="boolean" />
      </DataGrid>

      <HolidayModal
        isOpen={showModal}
        holidayData={editData}
        onClose={() => { setShowModal(false); setEditData(null); }}
        onSave={() => { setShowModal(false); setEditData(null); refetchData(); }}
      />

      {showDeleteConfirm && (
        <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.65)" }} onClick={() => setShowDeleteConfirm(false)} />
          <div style={{ position: "relative", background: "#fff", border: "1px solid #ccc", borderRadius: 4, padding: "20px 24px", minWidth: 320, boxShadow: "0 4px 12px rgba(0,0,0,0.25)", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>⚠️</span>
              <span style={{ fontSize: 13 }}>Are you sure you want to delete this record permanently?</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button
                onClick={confirmDelete}
                style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 20px", fontSize: 12, cursor: "pointer", minWidth: 60 }}
              >
                Yes
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 20px", fontSize: 12, cursor: "pointer", minWidth: 60 }}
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

export default HolidaysListGrid;
