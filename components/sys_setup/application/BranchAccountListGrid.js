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
import BranchModal from "../company/BranchModal";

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
  const [showModal, setShowModal]     = useState(false);
  const [editId, setEditId]           = useState(null);
  const dataGridRef                   = useRef(null);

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
            <Button className="add-button" icon="file" hint="New"
              onClick={() => { setEditId(null); setShowModal(true); }} />
          </Item>
          <Item location="before">
            <Button className="edit-button" icon="edit" hint="Edit"
              disabled={!selectedRow}
              onClick={() => { setEditId(selectedRow.id); setShowModal(true); }} />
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
    </div>
  );
}

export default BranchAccountListGrid;
