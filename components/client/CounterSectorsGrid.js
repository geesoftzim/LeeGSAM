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
  Toolbar,
  Item,
  Export,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import CounterSectorModal from "./CounterSectorModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

const GRID_ID = "counterSectorsDataGrid";

const CounterSectorsGrid = ({ clientId, clientNo, clientName, isEditing }) => {
  const [apiData, setApiData]       = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedRow, setSelectedRow] = useState(null);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);
  const dataGridRef = useRef(null);

  useEffect(() => {
    if (!clientId) return;
    const fetchData = async () => {
      try {
        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.PORT_MODEL_SECTOR_LIST),
          { clientID: clientId }
        );
        setApiData(response.data?.data ?? []);
      } catch (error) {
        console.error("Error fetching counter sectors:", error);
        setApiData([]);
      }
    };
    fetchData();
  }, [clientId, refreshKey]);

  const openNew  = useCallback(() => { setEditingRow(null); setModalOpen(true); }, []);
  const openEdit = useCallback((row) => { setEditingRow(row); setModalOpen(true); }, []);
  const closeModal = () => { setModalOpen(false); setEditingRow(null); };
  const handleSave = () => { closeModal(); setRefreshKey((k) => k + 1); };

  const handleDeleteSector = async () => {
    setDeleteOpen(false);
    if (!rowToDelete) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.PORT_MODEL_SECTOR_DELETE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: rowToDelete.id }),
      });
      if (!response.ok) throw new Error(`Delete failed (${response.status})`);
      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Delete failed");
      setRowToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error(e);
      alert(e.message);
    }
  };

  const onRowClick = useCallback((e) => {
    if (e.data) setSelectedRow(e.data);
  }, []);

  const exportGrid = (e) => {
    const workbook  = new Workbook();
    const worksheet = workbook.addWorksheet("CounterSectors");
    exportDataGrid({ component: e.component, worksheet }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(
          new Blob([buffer], { type: "application/octet-stream" }),
          "CounterSectors.xlsx"
        );
      });
    });
    e.cancel = true;
  };

  return (
    <div>
      <DataGrid
        ref={dataGridRef}
        id={GRID_ID}
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        style={{ fontSize: "12px" }}
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />
        <Export enabled={true} formats={["xlsx"]} />

        <Column dataField="id"                      caption="ID"             width={60}  visible={false} allowHiding={true} />
        <Column dataField="counterIndustryTypeName" caption="Sector"         width={520} allowHiding={true} visible={true} />
        <Column dataField="percentage"              caption="Percentage (%)" width={150} dataType="number" allowHiding={true} visible={true} />
        <Column dataField="global"                  caption="Global"         width={150} dataType="number" allowHiding={true} visible={true} />
        <Column dataField="counterIndustryType"     caption="Industry Type"  width={120} dataType="number" allowHiding={true} visible={false} />
        <Column dataField="clientID"                caption="Client ID"      width={90}  dataType="number" allowHiding={true} visible={false} />

        <Toolbar>
          <Item location="before">
            <Button icon="refresh" hint="Refresh" onClick={() => setRefreshKey((k) => k + 1)} />
          </Item>
          <Item location="before">
            <Button
              icon="add"
              className="add-button"
              hint="New Sector"
              disabled={!isEditing}
              onClick={openNew}
            />
          </Item>
          <Item location="before">
            <Button
              icon="edit"
              hint="Edit Sector"
              disabled={!isEditing || !selectedRow}
              onClick={() => selectedRow && openEdit(selectedRow)}
            />
          </Item>
          <Item location="before">
            <Button
              icon="trash"
              hint="Delete Sector"
              disabled={!isEditing || !selectedRow}
              onClick={() => { setRowToDelete(selectedRow); setDeleteOpen(true); }}
            />
          </Item>
          <Item name="searchPanel" />
          <Item name="columnChooserButton" />
          <Item name="exportButton" />
        </Toolbar>
      </DataGrid>

      <CounterSectorModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        clientId={clientId}
        clientNo={clientNo}
        clientName={clientName}
        initialData={editingRow}
      />

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onConfirm={handleDeleteSector}
        onCancel={() => { setDeleteOpen(false); setRowToDelete(null); }}
      />
    </div>
  );
};

export default CounterSectorsGrid;
