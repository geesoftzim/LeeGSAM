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
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "./UsersListgrid.css";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("GroupPermissions");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "GroupPermissions.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("GroupPermissions.pdf");
    });
  }
}

function UsersGroupsPermissonsListgrid(props) {
  const [apiData, setApiData]     = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const dataGridRef               = useRef(null);

  const fetchData = useCallback(async () => {
    const groupID = props.userGroupID;
    if (!groupID) { setApiData([]); return; }

    setIsLoading(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.USER_SETUP.USER_GROUP_ROLE_LIST),
        { userGroupID: groupID, application: "gsam" },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ UserGroupRoleList fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.userGroupID]);

  useEffect(() => { fetchData(); }, [fetchData]);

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
        id="usersGroupsPermissonsListGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        allowColumnReordering={true}
        columnAutoWidth={true}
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
            <Button icon="refresh" hint="Refresh" onClick={fetchData} />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />

        <Column dataField="id"          caption="ID"           width={60}  visible={false} />
        <Column dataField="displayName" caption="Permission"   minWidth={200} />
        <Column dataField="module"      caption="Module"       width={120} />
        <Column dataField="form"        caption="Form"         width={180} />
        <Column dataField="groupName"   caption="Group Name"   minWidth={200} />
        <Column dataField="control"     caption="Control"      width={200} visible={false} />
        <Column dataField="application" caption="Application"  width={100} visible={false} />
        <Column dataField="isMember"    caption="Member"       width={80}  dataType="boolean" />
      </DataGrid>
    </div>
  );
}

export default UsersGroupsPermissonsListgrid;
