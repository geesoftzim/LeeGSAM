import React, { useCallback, useEffect, useRef, useState } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan, FaSlidersH } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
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
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineDatePickerFields   from "../../orders/InLineDatePickerFields";
import "../../buttons/IconRow.css";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("System Parameters");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "SystemParameters.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("SystemParameters.pdf");
    });
  }
}

function toInputDate(value) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (isNaN(d)) return "";
  const year  = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day   = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const EMPTY_FORM = { numericValue: "", stringValue: "", dateValue: "", bitValue: false };

function SystemParametersGrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [isSaving, setIsSaving]       = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm]               = useState(EMPTY_FORM);
  const dataGridRef                   = useRef(null);

  const refetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.APPLICATION_SETUP.SYSTEM_PARAMETERS));
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
      if (props.onCountChange) props.onCountChange(Array.isArray(data) ? data.length : 0);
    } catch (err) {
      console.error("❌ SystemParameters fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.onCountChange]);

  useEffect(() => { refetchData(); }, [refetchData]);

  const onRowClick = useCallback((e) => {
    if (e.data) {
      setSelectedRow(e.data);
      if (props.onSelectRow) props.onSelectRow(e.data);
    }
  }, [props.onSelectRow]);

  const handleEditClick = useCallback(() => {
    if (!selectedRow) { alert("Please select a row to edit."); return; }
    setForm({
      numericValue: selectedRow.numericValue ?? "",
      stringValue:  selectedRow.stringValue  ?? "",
      dateValue:    toInputDate(selectedRow.dateValue),
      bitValue:     selectedRow.bitValue     ?? false,
    });
    setIsModalOpen(true);
  }, [selectedRow]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setForm(EMPTY_FORM);
  }, []);

  const handleSave = useCallback(async () => {
    if (!selectedRow) return;
    setIsSaving(true);
    try {
      const payload = {
        id:           selectedRow.id,
        numericValue: form.numericValue !== "" ? String(form.numericValue) : null,
        stringValue:  form.stringValue  || "",
        dateValue:    form.dateValue    || "",
        bitValue:     form.bitValue,
      };
      await axios.post(getApiUrl(API_CONFIG.APPLICATION_SETUP.SYSTEM_PARAMETERS_UPDATE), payload);
      await refetchData();
      handleCloseModal();
    } catch (err) {
      console.error("❌ SystemParameters update error:", err);
      alert("Save failed. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [selectedRow, form, refetchData, handleCloseModal]);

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
        id="systemParametersGrid"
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
            <Button icon="edit" hint="Edit selected parameter" onClick={handleEditClick} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"           caption="ID"            width={60}  visible={false} />
        <Column dataField="name"         caption="Name"          minWidth={150} />
        <Column dataField="numericValue" caption="Numeric Value" width={130} dataType="number" />
        <Column dataField="stringValue"  caption="String Value"  width={190} />
        <Column dataField="dateValue"    caption="Date Value"    width={130} />
        <Column dataField="bitValue"     caption="Bit Value"     width={80}  dataType="boolean" />
        <Column dataField="admin"        caption="Admin"         width={70}  dataType="boolean" />
      </DataGrid>

      {/* Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaSlidersH /> {selectedRow?.name || "Edit Parameter"}
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">

          <div className="card-divider2">Parameter Values</div>
          <div className="flex flex-col gap-1.5 mb-4">
            <InLineOrderDetailsFields
              name="Numeric Value"
              value={form.numericValue}
              onInput={(e) => setForm((p) => ({ ...p, numericValue: e.target.value }))}
            />
            <InLineOrderDetailsFields
              name="String Value"
              value={form.stringValue}
              onInput={(e) => setForm((p) => ({ ...p, stringValue: e.target.value }))}
            />
            <InLineDatePickerFields
              name="Date Value"
              value={form.dateValue}
              onDateChange={(d) => setForm((p) => ({ ...p, dateValue: d ? d.toISOString().split("T")[0] : "" }))}
            />
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pl-2 mt-1">
              <input
                type="checkbox"
                checked={!!form.bitValue}
                onChange={(e) => setForm((p) => ({ ...p, bitValue: e.target.checked }))}
                className="w-3.5 h-3.5"
              />
              Bit Value
            </label>
          </div>

          {/* Footer */}
          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isSaving}
              onClick={handleSave}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {isSaving ? "Saving..." : "Save"}
            </ShadcnButton>
          </div>

        </div>
      </Modal>
    </div>
  );
}

export default SystemParametersGrid;
