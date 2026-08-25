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
import Modal from "react-modal";
import { FaTimes } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import BranchModal from "./BranchModal";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Branches");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "Branches.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("Branches.pdf");
    });
  }
}

function BranchAccountListGrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal]               = useState(false);
  const [editId, setEditId]                     = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting]             = useState(false);
  const dataGridRef                             = useRef(null);

  const refetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(getApiUrl(API_CONFIG.COMPANY_SETUP.BRANCH_LIST), {});
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
      if (props.onCountChange) props.onCountChange(Array.isArray(data) ? data.length : 0);
    } catch (err) {
      console.error("❌ BranchList fetch error:", err);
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

  const handleDelete = async () => {
    if (!selectedRow) return;
    setIsDeleting(true);
    try {
      const res = await axios.post(getApiUrl(API_CONFIG.COMPANY_SETUP.BRANCH_CREATE), {
        branchID:         selectedRow.id,
        name:             "",
        code:             "",
        manager:          "",
        phoneNo:          "",
        phoneNo2:         "",
        phoneNo3:         "",
        faxNo:            "",
        emailAddress:     "",
        physicalAddress:  "",
        physicalAddress2: "",
        physicalAddress3: "",
        physicalCity:     0,
        physicalCountry:  0,
        postalAddress:    "",
        postalAddress2:   "",
        postalAddress3:   "",
        postalCity:       0,
        postalCountry:    0,
        updatePath:       "",
        usePath:          false,
        emailerPath:      "",
        useEmailer:       false,
        update:           false,
        delete:           true,
      });
      if (res.data?.status !== "Ok") throw new Error(res.data?.message || "Delete failed");
      setSelectedRow(null);
      setShowDeleteConfirm(false);
      refetchData();
    } catch (err) {
      console.error("❌ Branch delete error:", err);
      alert(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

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
        id="branchListGrid"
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
                       <Button
                         className="add-button"
                         icon="file"
                         hint="New"
                         onClick={() => setShowModal(true)}
                       />
                     </Item>
                     <Item location="before">
                                 <Button
                                  className="edit-button"
                                   icon="edit"
                                   hint="Edit"
                                   disabled={!selectedRow}
                                   onClick={() => { setEditId(selectedRow.id); setShowModal(true); }}
                                 />
                               </Item>
                                <Item location="before">
                                 <Button
                                  className="delete-button"
                                   icon="trash"
                                   hint="Delete"
                                   disabled={!selectedRow}
                                   onClick={() => setShowDeleteConfirm(true)}
                                 />
                               </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"                   caption="ID"               width={60}  visible={false} />
        <Column dataField="name"                 caption="Branch Name"      minWidth={160} />
        <Column dataField="code"                 caption="Code"             width={80} />
        <Column dataField="manager"              caption="Manager"          width={140} />
        <Column dataField="phoneNo"              caption="Phone No."        width={130} />
        <Column dataField="phoneNo2"             caption="Phone No. (2)"    width={130} />
        <Column dataField="phoneNo3"             caption="Phone No. (3)"    width={130} />
        <Column dataField="faxNo"                caption="Fax No."          width={110} />
        <Column dataField="emailAddress"         caption="Email"            width={180} />
        <Column dataField="physicalAddress"      caption="Physical Address" width={180} />
        <Column dataField="physicalAddress2"     caption="Phys. Address 2"  width={160} visible={false} />
        <Column dataField="physicalAddress3"     caption="Phys. Address 3"  width={160} visible={false} />
        <Column dataField="physicalCityName"     caption="Physical City"    width={120} />
        <Column dataField="physicalCountryName"  caption="Physical Country" width={130} />
        <Column dataField="postalAddress"        caption="Postal Address"   width={180} />
        <Column dataField="postalAddress2"       caption="Post. Address 2"  width={160} visible={false} />
        <Column dataField="postalAddress3"       caption="Post. Address 3"  width={160} visible={false} />
        <Column dataField="postalCityName"       caption="Postal City"      width={120} />
        <Column dataField="postalCountryName"    caption="Postal Country"   width={130} />
        <Column dataField="usePath"              caption="Use Path"         width={80}  dataType="boolean" />
        <Column dataField="updatePath"           caption="Update Path"      width={160} visible={false} />
        <Column dataField="useEmailer"           caption="Use Emailer"      width={90}  dataType="boolean" />
        <Column dataField="emailerPath"          caption="Emailer Path"     width={160} visible={false} />
      </DataGrid>
      <BranchModal
        isOpen={showModal}
        branchId={editId}
        onClose={() => { setShowModal(false); setEditId(null); }}
        onSave={() => { setShowModal(false); setEditId(null); refetchData(); }}
      />

      <Modal
        isOpen={showDeleteConfirm}
        onRequestClose={() => setShowDeleteConfirm(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: "320px", height: "auto" } }}
      >
        <div className="modal-header">
          <span>Warning</span>
          <button className="modal-close-btn" onClick={() => setShowDeleteConfirm(false)}>
            <FaTimes />
          </button>
        </div>
        <div style={{ padding: "20px 16px", background: "#fff", display: "flex", alignItems: "flex-start", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>⚠️</span>
          <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.5" }}>
            Are you sure you want to permanently remove this record?
          </p>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", padding: "8px 16px 12px", borderTop: "1px solid #e5e7eb" }}>
          <ShadcnButton
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting…" : "Yes"}
          </ShadcnButton>
          <ShadcnButton
            size="sm"
            variant="outline"
            onClick={() => setShowDeleteConfirm(false)}
            disabled={isDeleting}
            className="border-gray-300 text-gray-700"
          >
            No
          </ShadcnButton>
        </div>
      </Modal>
    </div>
  );
}

export default BranchAccountListGrid;
