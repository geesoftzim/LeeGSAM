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
import BankAccountModal from "./BankAccountModal";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Bank Accounts");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "BankAccounts.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("BankAccounts.pdf");
    });
  }
}

function BankAccountListGrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [showModal, setShowModal]     = useState(false);
  const [editId, setEditId]           = useState(null);
  const dataGridRef                   = useRef(null);

  const refetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(getApiUrl(API_CONFIG.COMPANY_SETUP.BANK_ACCOUNT_LIST), {});
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
      if (props.onCountChange) props.onCountChange(Array.isArray(data) ? data.length : 0);
    } catch (err) {
      console.error("❌ BankAccountList fetch error:", err);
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
        id="bankAccountListGrid"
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
                 <Item name="columnChooserButton" location="before" />
                 <Item name="searchPanel" location="before" />
               </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"                  caption="ID"               width={60}  visible={false} />
        <Column dataField="accountNo"           caption="Account No."      width={200} />
        <Column dataField="longAccountNo"       caption="Full Account"     minWidth={200} />
        <Column dataField="bankName"            caption="Bank"             width={130} />
        <Column dataField="bankBranchName"      caption="Branch"           width={130} />
        <Column dataField="bankBranchNo"        caption="Branch No."       width={90} />
        <Column dataField="accountTypeName"     caption="Account Type"     width={120} />
        <Column dataField="currCode"            caption="Currency"         width={80} />
        <Column dataField="custodialGroupName"  caption="Custodial Group"  width={140} />
        <Column dataField="interestRate"        caption="Interest Rate"    width={110} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="commissionRate"      caption="Commission Rate"  width={130} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="managementFeeRate"   caption="Mgmt Fee Rate"    width={120} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
        <Column dataField="actualBalance"       caption="Actual Balance"   width={130} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="availableBalance"    caption="Available Bal."   width={130} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
        <Column dataField="active"              caption="Active"           width={70}  dataType="boolean" />
        <Column dataField="blocked"             caption="Blocked"          width={75}  dataType="boolean" />
        <Column dataField="counterpartyTypeName" caption="Counterparty Type" width={150} />
        <Column dataField="interestGroupName"   caption="Interest Group"   width={140} />
        <Column dataField="username"            caption="Created By"       width={160} />
        <Column dataField="creationDate"        caption="Created"          width={160} />
        <Column dataField="status"              caption="Status"           width={70} />
        <Column dataField="narrative"           caption="Narrative"        minWidth={180} />
      </DataGrid>

      <BankAccountModal
        isOpen={showModal}
        accountId={editId}
        onClose={() => { setShowModal(false); setEditId(null); }}
        onSave={() => { setShowModal(false); setEditId(null); refetchData(); }}
      />
    </div>
  );
}

export default BankAccountListGrid;
