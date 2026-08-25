import { useCallback, useEffect, useRef, useState } from "react";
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
import Modal from "react-modal";
import { FaTimes } from "react-icons/fa";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "./UsersListgrid.css";

const exportFormats = ["xlsx", "pdf"];

const EMPTY_FORM = {
  name: "", description: "", limit: 0, maximumTotalPlacements: 0,
  allowEquities: false, allowUnitTrusts: false, allowMoneyMarket: false,
  active: true, securityAdministrator: false, administrator: false,
};

const row  = { display: "flex", alignItems: "center", padding: "3px 0" };
const lbl  = { width: 150, fontSize: 12, color: "#333", flexShrink: 0 };
const inp  = { flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px", height: 22, background: "#fff", boxSizing: "border-box", outline: "none" };
const secHdr = { background: "#d4d0c8", borderTop: "1px solid #808080", borderBottom: "1px solid #808080", fontWeight: 700, fontSize: 12, padding: "3px 8px", margin: "6px 0 2px" };

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div style={row}>
      <span style={lbl}>{label}</span>
      <input type={type} value={value} onChange={onChange} style={inp} />
    </div>
  );
}

function CheckField({ label, checked, onChange }) {
  return (
    <div style={row}>
      <span style={lbl}>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
        style={{ width: 14, height: 14, cursor: "pointer" }} />
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("UserGroups");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "UserGroups.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("UserGroups.pdf");
    });
  }
}

function UsersGroupsListgrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [isSaving, setIsSaving]       = useState(false);
  const [editID, setEditID]           = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dataGridRef                   = useRef(null);

  const refetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.USER_SETUP.USER_GROUPS2));
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ UserGroups2 fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refetchData(); }, [refetchData]);

  const openNew = () => {
    setEditID(0);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = () => {
    if (!selectedRow) return;
    setEditID(selectedRow.id);
    setForm({
      name:                  selectedRow.name                  || "",
      description:           selectedRow.description           || "",
      limit:                 selectedRow.limit                 ?? 0,
      maximumTotalPlacements: selectedRow.maximumTotalPlacements ?? 0,
      allowEquities:         selectedRow.equities              ?? false,
      allowUnitTrusts:       selectedRow.uniTrusts             ?? false,
      allowMoneyMarket:      selectedRow.moneyMarket           ?? false,
      active:                selectedRow.active                ?? true,
      securityAdministrator: selectedRow.securityAdministrator ?? false,
      administrator:         selectedRow.admin                 ?? false,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { alert("Name is required."); return; }
    setIsSaving(true);
    try {
      const isUpdate = editID > 0;
      const payload = {
        name:                  form.name,
        description:           form.description,
        limit:                 Number(form.limit)                 || 0,
        maximumTotalPlacements: Number(form.maximumTotalPlacements) || 0,
        allowEquities:         form.allowEquities,
        allowUnitTrusts:       form.allowUnitTrusts,
        allowMoneyMarket:      form.allowMoneyMarket,
        active:                form.active,
        securityAdministrator: form.securityAdministrator,
        administrator:         form.administrator,
        userGroupID:           editID,
        update:                isUpdate,
        delete:                false,
      };
      const res = await fetch(getApiUrl(API_CONFIG.USER_SETUP.USER_GROUP_CREATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setShowModal(false);
      setSelectedRow(null);
      refetchData();
    } catch (e) {
      console.error("UserGroup save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = useCallback(async () => {
    setShowDeleteConfirm(false);
    try {
      const payload = {
        name:                  selectedRow.name          || "",
        description:           selectedRow.description   || "",
        limit:                 selectedRow.limit         ?? 0,
        maximumTotalPlacements: selectedRow.maximumTotalPlacements ?? 0,
        allowEquities:         selectedRow.equities      ?? false,
        allowUnitTrusts:       selectedRow.uniTrusts     ?? false,
        allowMoneyMarket:      selectedRow.moneyMarket   ?? false,
        active:                selectedRow.active        ?? false,
        securityAdministrator: selectedRow.securityAdministrator ?? false,
        administrator:         selectedRow.admin         ?? false,
        userGroupID:           selectedRow.id,
        update:                false,
        delete:                true,
      };
      const res = await fetch(getApiUrl(API_CONFIG.USER_SETUP.USER_GROUP_CREATE), {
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
      console.error("UserGroup delete error:", e);
      alert(e.message);
    }
  }, [selectedRow, refetchData]);

  const onRowClick = useCallback((e) => {
    if (e.data) {
      setSelectedRow(e.data);
      if (props.onSelectOrder) props.onSelectOrder(e.data);
    }
  }, [props.onSelectOrder]);

  const sf  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const scb = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div style={{ position: "relative" }}>
      <LoadPanel visible={isLoading} message="Loading..." showIndicator={true} showPane={true} shading={true} shadingColor="rgba(0,0,0,0.4)" />

      <DataGrid
        ref={dataGridRef}
        id="usersGroupsListGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        allowColumnReordering={true}
        columnAutoWidth={true}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)"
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
            <Button className="add-button" icon="file" hint="New" onClick={openNew} />
          </Item>
          <Item location="before">
            <Button className="edit-button" icon="edit" hint="Edit" disabled={!selectedRow} onClick={openEdit} />
          </Item>
          <Item location="before">
            <Button className="delete-button" icon="trash" hint="Delete" disabled={!selectedRow}
              onClick={() => setShowDeleteConfirm(true)} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"                    caption="ID"             width={60}  visible={false} />
        <Column dataField="name"                  caption="Name"           minWidth={160} />
        <Column dataField="description"           caption="Description"    minWidth={180} />
        <Column dataField="active"                caption="Active"         width={70}  dataType="boolean" />
        <Column dataField="equities"              caption="Equities"       width={80}  dataType="boolean" />
        <Column dataField="uniTrusts"             caption="Unit Trusts"    width={90}  dataType="boolean" />
        <Column dataField="moneyMarket"           caption="Money Market"   width={110} dataType="boolean" />
        <Column dataField="admin"                 caption="Admin"          width={70}  dataType="boolean" />
        <Column dataField="securityAdministrator" caption="Sec. Admin"     width={90}  dataType="boolean" />
        <Column dataField="orphan"                caption="Orphan"         width={70}  dataType="boolean" />
        <Column dataField="limit"                 caption="Limit"          width={80} />
        <Column dataField="maximumTotalPlacements" caption="Max Placements" width={120} />
        <Column dataField="status"                caption="Status"         width={70} />
      </DataGrid>

      {/* ── Add / Edit Modal ── */}
      <Modal
        isOpen={showModal}
        onRequestClose={() => setShowModal(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ overlay: { backgroundColor: "rgba(0,0,0,0.65)", zIndex: 9999 }, content: { width: 440, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>User Group</span>
          <button className="modal-close-btn" onClick={() => setShowModal(false)}><FaTimes /></button>
        </div>

        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>
          <div style={secHdr}>Group Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px", marginBottom: 4 }}>
            <Field label="Name"        value={form.name}        onChange={sf("name")} />
            <Field label="Description" value={form.description} onChange={sf("description")} />
            <Field label="Limit"       value={form.limit}       onChange={sf("limit")}       type="number" />
            <Field label="Max Placements" value={form.maximumTotalPlacements} onChange={sf("maximumTotalPlacements")} type="number" />
          </div>

          <div style={secHdr}>Permissions</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px", marginBottom: 8 }}>
            <CheckField label="Active"                 checked={form.active}                onChange={scb("active")} />
            <CheckField label="Equities"               checked={form.allowEquities}         onChange={scb("allowEquities")} />
            <CheckField label="Unit Trusts"            checked={form.allowUnitTrusts}       onChange={scb("allowUnitTrusts")} />
            <CheckField label="Money Market"           checked={form.allowMoneyMarket}      onChange={scb("allowMoneyMarket")} />
            <CheckField label="Administrator"          checked={form.administrator}         onChange={scb("administrator")} />
            <CheckField label="Security Administrator" checked={form.securityAdministrator} onChange={scb("securityAdministrator")} />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button onClick={handleSave} disabled={isSaving}
              style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: isSaving ? "not-allowed" : "pointer", minWidth: 70 }}>
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setShowModal(false)}
              style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: "pointer", minWidth: 70 }}>
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirm ── */}
      {showDeleteConfirm && (
        <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.65)" }} onClick={() => setShowDeleteConfirm(false)} />
          <div style={{ position: "relative", background: "#fff", border: "1px solid #ccc", borderRadius: 4, padding: "20px 24px", minWidth: 320, boxShadow: "0 4px 12px rgba(0,0,0,0.25)", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>⚠️</span>
              <span style={{ fontSize: 13 }}>Are you sure you want to delete this record permanently?</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={confirmDelete}
                style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 20px", fontSize: 12, cursor: "pointer", minWidth: 60 }}>
                Yes
              </button>
              <button onClick={() => setShowDeleteConfirm(false)}
                style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 20px", fontSize: 12, cursor: "pointer", minWidth: 60 }}>
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersGroupsListgrid;
