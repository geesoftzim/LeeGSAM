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
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import ClientContactModal from "./ClientContactModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

const GRID_ID = "contactsDataGrid";

const ContactsGrid = ({ counterpartyId, isEditing }) => {
  const [apiData, setApiData]               = useState([]);
  const [refreshKey, setRefreshKey]         = useState(0);
  const [selectedRow, setSelectedRow]       = useState(null);
  const [modalOpen, setModalOpen]           = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [deleteOpen, setDeleteOpen]         = useState(false);
  const [rowToDelete, setRowToDelete]       = useState(null);
  const dataGridRef   = useRef(null);
  const contextMenuRef = useRef(null);

  // ── Fetch contacts ────────────────────────────────────────────────────────

  useEffect(() => {
    if (!counterpartyId) return;
    const fetchData = async () => {
      try {
        const payload = {
          clientID:           counterpartyId,
          counterpartyID:     0,
          stockBrokerID:      0,
          custodianID:        0,
          transferSecretaryID: 0,
        };
        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.GET_COUNTERPARTY_CONTACT_LIST),
          payload
        );
        setApiData(response.data?.data ?? []);
      } catch (error) {
        console.error("❌ Error fetching contacts:", error);
        setApiData([]);
      }
    };
    fetchData();
  }, [counterpartyId, refreshKey]);

  // ── Modal helpers ─────────────────────────────────────────────────────────

  const openNew  = useCallback(() => { setEditingContact(null); setModalOpen(true); }, []);
  const openEdit = useCallback((row) => { setEditingContact(row); setModalOpen(true); }, []);

  const handleModalClose = useCallback(() => { setModalOpen(false); setEditingContact(null); }, []);
  const handleModalSave  = useCallback(() => {
    setModalOpen(false);
    setEditingContact(null);
    setRefreshKey((k) => k + 1);
  }, []);

  // ── Delete: step 1 — open confirm modal ──────────────────────────────────

  const handleDeleteContact = useCallback((row) => {
    setRowToDelete(row);
    setDeleteOpen(true);
  }, []);

  // ── Delete: step 2 — confirmed, fire endpoint ─────────────────────────────

  const handleConfirmDelete = useCallback(async () => {
    setDeleteOpen(false);
    if (!rowToDelete) return;
    try {
      const payload = {
        counterpartyID:      0,
        mmCounterpartyID:    0,
        stockBrokerID:       0,
        custodianID:         0,
        transferSecretaryID: 0,
        contactType:         0,
        name:                "",
        physicalAddress:     "", physicalAddress2: "", physicalAddress3: "",
        physicalCity:        0,  physicalCountry:  0,
        postalAddress:       "", postalAddress2:   "", postalAddress3:   "",
        postalCity:          0,  postalCountry:    0,
        phoneNo:             "", phoneNo2:         "",
        faxNo:               "", emailAddress:     "",
        identificationType:  0,  identificationNo: "",
        contactID:           rowToDelete.id,
        update:              false,
        delete:              true,
      };
      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CONTACT_CREATE_EX22), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Delete failed (${response.status})`);
      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Delete failed");
      setRowToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error("❌ Delete contact error:", e);
      alert(e.message);
    }
  }, [rowToDelete]);

  // ── Row click: capture right-click and show ContextMenu ──────────────────

  const onRowClick = useCallback((e) => {
    if (e.data) setSelectedRow(e.data);
    if (e.event?.button === 2 && e.data) {
      e.event.preventDefault();
      dataGridRef.current?.instance?.selectRowsByIndexes([e.rowIndex]);
      contextMenuRef.current?.instance?.show({ x: e.event.pageX, y: e.event.pageY });
    }
  }, []);

  // ── DevExtreme native context menu (right-click on row) ──────────────────

  const onContextMenuPreparing = useCallback((e) => {
    if (e.row?.rowType !== "data") return;
    if (!e.items) e.items = [];
    const data = e.row.data;
    setSelectedRow(data);
    if (isEditing) {
      e.items.push(
        { text: "New Contact",    icon: "plus",  onClick: () => openNew() },
        { text: "Edit Contact",   icon: "edit",  onClick: () => openEdit(data) },
        { text: "Delete Contact", icon: "trash", onClick: () => handleDeleteContact(data) }
      );
    }
  }, [isEditing, openNew, openEdit, handleDeleteContact]);

  // ── Standalone ContextMenu item click ────────────────────────────────────

  const onContextMenuItemClick = useCallback((e) => {
    switch (e.itemData.text) {
      case "New Contact":    openNew();                         break;
      case "Edit Contact":   openEdit(selectedRow);             break;
      case "Delete Contact": handleDeleteContact(selectedRow);  break;
      default: break;
    }
  }, [selectedRow, openNew, openEdit, handleDeleteContact]);

  // ── Export ────────────────────────────────────────────────────────────────

  const exportGrid = (e) => {
    const workbook  = new Workbook();
    const worksheet = workbook.addWorksheet("Contacts");
    exportDataGrid({ component: e.component, worksheet }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "Contacts.xlsx");
      });
    });
    e.cancel = true;
  };

  // ─────────────────────────────────────────────────────────────────────────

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
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />
        <Export enabled={true} formats={["xlsx"]} />

        <Column dataField="id"                   caption="ID"               width={60}  visible={false} allowHiding={true} />
        <Column dataField="name"                 caption="Name"             width={160} allowHiding={true} visible={true} />
        <Column dataField="contactTypeName"      caption="Contact Type"     width={130} allowHiding={true} visible={true} />
        <Column dataField="identificationTypeName" caption="ID Type"        width={140} allowHiding={true} visible={true} />
        <Column dataField="identificationNo"     caption="ID Number"        width={130} allowHiding={true} visible={true} />
        <Column dataField="phoneNo"              caption="Phone No"         width={120} allowHiding={true} visible={true} />
        <Column dataField="emailAddress"         caption="Email"            width={190} allowHiding={true} visible={true} />
        <Column dataField="physicalAddress"      caption="Physical Address" width={170} allowHiding={true} visible={true} />
        <Column dataField="physicalCityName"     caption="Physical City"    width={120} allowHiding={true} visible={true} />
        <Column dataField="physicalCountryName"  caption="Physical Country" width={140} allowHiding={true} visible={true} />
        <Column dataField="postalAddress"        caption="Postal Address"   width={170} allowHiding={true} visible={true} />
        <Column dataField="postalCityName"       caption="Postal City"      width={120} allowHiding={true} visible={true} />
        <Column dataField="username"             caption="Created By"       width={110} allowHiding={true} visible={true} />
        <Column
          dataField="creationDate"
          caption="Created Date"
          dataType="datetime"
          format="shortDate"
          width={110}
          allowHiding={true}
          visible={true}
          calculateCellValue={(row) => {
            if (!row.creationDate) return null;
            const d = new Date(row.creationDate);
            return isNaN(d.getTime()) ? null : d;
          }}
        />

        <Toolbar>
          <Item location="before">
            <Button icon="refresh" hint="Refresh" onClick={() => setRefreshKey((k) => k + 1)} />
          </Item>
          <Item location="before">
            <Button
              icon="plus"
              className="add-button"
              hint="New Contact"
              disabled={!isEditing}
              onClick={openNew}
            />
          </Item>
          <Item name="searchPanel" />
          <Item name="columnChooserButton" />
          <Item name="exportButton" />
        </Toolbar>
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target={`#${GRID_ID}`}
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={onContextMenuItemClick}
        items={[
          { text: "New Contact",    icon: "plus"  },
          { text: "Edit Contact",   icon: "edit"  },
          { text: "Delete Contact", icon: "trash" },
        ]}
      />

      <ClientContactModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        counterpartyId={counterpartyId}
        initialData={editingContact}
      />

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onConfirm={handleConfirmDelete}
        onCancel={() => { setDeleteOpen(false); setRowToDelete(null); }}
      />
    </div>
  );
};

export default ContactsGrid;
