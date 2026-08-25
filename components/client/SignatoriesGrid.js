import React, { useCallback, useEffect, useRef, useState } from "react";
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
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import SignatoryModal from "./SignatoryModal";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Signatories");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "Signatories.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("Signatories.pdf");
    });
  }
}

function SignatoriesGrid({ clientId }) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [editData, setEditData]       = useState(null);
  const dataGridRef                   = useRef(null);

  const refetchData = useCallback(async () => {
    if (!clientId) return;
    setIsLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.SIGNATORY_LIST), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ clientID: clientId }),
      });
      const json = await res.json();
      const data = json?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ SignatoryList fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => { refetchData(); }, [refetchData]);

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
        id="signatoriesGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        allowColumnReordering={true}
        columnAutoWidth={true}
        onExporting={exportGrid}
        onRowClick={(e) => setSelectedRow(e.data)}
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
            <Button className="add-button" icon="file" hint="New"
              onClick={() => { setEditData(null); setShowModal(true); }}
            />
          </Item>
          <Item location="before">
            <Button className="edit-button" icon="edit" hint="Edit"
              disabled={!selectedRow}
              onClick={() => { setEditData(selectedRow); setShowModal(true); }}
            />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"                   caption="ID"                  width={60}  visible={false} />
        <Column dataField="name"                 caption="Name"                minWidth={160} />
        <Column dataField="signatoryTypeName"    caption="Signatory Type"      width={180} />
        <Column dataField="identificationTypeName" caption="ID Type"           width={160} />
        <Column dataField="identificationNo"     caption="ID No."              width={140} />
        <Column dataField="mandate"              caption="Mandate"             width={140} />
        <Column dataField="phoneNo"              caption="Phone No."           width={120} />
        <Column dataField="phoneNo2"             caption="Phone No. (2)"       width={120} visible={false} />
        <Column dataField="phoneNo3"             caption="Phone No. (3)"       width={120} visible={false} />
        <Column dataField="faxNo"                caption="Fax No."             width={110} visible={false} />
        <Column dataField="emailAddress"         caption="Email"               width={180} />
        <Column dataField="physicalAddress"      caption="Physical Address"    width={180} />
        <Column dataField="physicalCityName"     caption="Physical City"       width={130} />
        <Column dataField="physicalCountryName"  caption="Physical Country"    width={140} />
        <Column dataField="postalAddress"        caption="Postal Address"      width={180} visible={false} />
        <Column dataField="postalCityName"       caption="Postal City"         width={130} visible={false} />
        <Column dataField="postalCountryName"    caption="Postal Country"      width={140} visible={false} />
        <Column dataField="username"             caption="Created By"          width={130} />
        <Column dataField="creationDate"         caption="Created"             width={160} />
      </DataGrid>

      <SignatoryModal
        isOpen={showModal}
        signatoryData={editData}
        clientId={clientId}
        onClose={() => { setShowModal(false); setEditData(null); }}
        onSave={() => { setShowModal(false); setEditData(null); refetchData(); }}
      />
    </div>
  );
}

export default SignatoriesGrid;
