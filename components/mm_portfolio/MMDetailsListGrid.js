"use client";
import React, { useState, useEffect, useRef } from "react";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { FaTimes, FaSearch } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import { useSelector } from "react-redux";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  DataGrid, Column, FilterRow, SearchPanel, Selection, Paging,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import "@/components/buttons/IconRow.css";
import "./MMDetailsListGrid.css";
import MMDetailsCounterpartPortGrid from "./MMDetailsCounterpartPortGrid";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

/* ── thin panel row ──────────────────────────────────────────────── */
const row  = { display: "flex", alignItems: "center", padding: "3px 8px", gap: 4 };
const lbl  = { width: 90, fontSize: 12, color: "#333", flexShrink: 0 };
const val  = { fontSize: 12, color: "#333" };
const inp  = { flex: 1, fontSize: 12, border: "1px solid #aaa", height: 22, padding: "0 4px", background: "#fff", outline: "none" };
const navBtn = { height: 22, minWidth: 22, fontSize: 11, border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer", padding: "0 4px" };

const MMDetailsListGrid = () => {
  const workdate = useSelector((s) => s.workdateparams?.workdate ?? "");

  /* ── selected client ────────────────────────────────────────────── */
  const [selectedClient, setSelectedClient] = useState(null); // { id, name, clientNo }
  const [clientList,     setClientList]     = useState([]);
  const [clientIndex,    setClientIndex]    = useState(-1);

  /* ── date ───────────────────────────────────────────────────────── */
  const [date, setDate] = useState(() => workdate ? new Date(workdate) : null);

  /* ── search modal ───────────────────────────────────────────────── */
  const [showSearch,     setShowSearch]     = useState(false);
  const [searchText,     setSearchText]     = useState("");
  const [searchResults,  setSearchResults]  = useState([]);
  const [searchLoading,  setSearchLoading]  = useState(false);
  const [modalSelected,  setModalSelected]  = useState(null);
  const searchInputRef = useRef(null);

  /* ── portfolio grid ─────────────────────────────────────────────── */
  const [selectedOrder, setSelectedOrder]  = useState(null);
  const accountDetails = selectedClient ? { counterpartyID: selectedClient.id } : null;

  /* ── search API ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (!searchText) { setSearchResults([]); return; }
    let cancelled = false;
    const run = async () => {
      setSearchLoading(true);
      try {
        const res = await axios.post(getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH), {
          searchString:      searchText,
          client:            true,
          counterparty:      false,
          agent:             false,
          stockbroker:       false,
          bank:              false,
          transferSecretary: false,
          gratuityEmployer:  false,
          propertyManager:   false,
          evaluator:         false,
          conveyor:          false,
          custodian:         false,
        });
        if (!cancelled) setSearchResults(res.data?.data || []);
      } catch (e) {
        console.error("Client search error:", e);
      } finally {
        if (!cancelled) setSearchLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [searchText]);

  /* ── navigation ─────────────────────────────────────────────────── */
  const pickClient = (item, list, idx) => {
    setSelectedClient({ id: item.id, name: item.name, clientNo: item.clientNo });
    setClientList(list);
    setClientIndex(idx);
  };

  const navPrev = () => {
    if (clientIndex > 0) pickClient(clientList[clientIndex - 1], clientList, clientIndex - 1);
  };
  const navNext = () => {
    if (clientIndex < clientList.length - 1) pickClient(clientList[clientIndex + 1], clientList, clientIndex + 1);
  };

  /* ── modal confirm ──────────────────────────────────────────────── */
  const handleModalOk = () => {
    if (!modalSelected) return;
    const idx = searchResults.findIndex((r) => r.id === modalSelected.id);
    pickClient(modalSelected, searchResults, idx);
    setShowSearch(false);
    setSearchText("");
    setModalSelected(null);
  };

  const openSearch = () => {
    setModalSelected(null);
    setSearchText("");
    setSearchResults([]);
    setShowSearch(true);
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>

    {/* Client Name */}
            <div style={row}>
              <span style={lbl}>Client Name</span>
              <input readOnly value={selectedClient?.name ?? ""} style={inp} />
              <button style={navBtn} title="Search" onClick={openSearch}><FaSearch size={10} /></button>
              <button style={navBtn} onClick={navPrev} disabled={clientIndex <= 0}>&lt;</button>
              <button style={navBtn} onClick={navNext} disabled={clientIndex >= clientList.length - 1}>&gt;</button>
            </div>

            {/* Client No. */}
            <div style={row}>
              <span style={lbl}>Client No.</span>
              <span style={val}>{selectedClient?.clientNo ?? ""}</span>
            </div>

            {/* Credit / Debit Limit */}
            <div style={row}>
              <span style={lbl}>Credit Limit</span>
              <span style={{ ...val, width: 130, textAlign: "right" }}>0.00</span>
              <span style={{ ...lbl, marginLeft: 20 }}>Debit Limit</span>
              <span style={{ ...val,  textAlign: "right" }}>0.00</span>
            </div>

            {/* Date */}
            <div style={row}>
              <span style={lbl}>Date</span>
              <DatePicker
                selected={date}
                onChange={setDate}
                dateFormat="M/d/yyyy"
                showPopperArrow={false}
                popperProps={{ strategy: "fixed" }}
                className="mm-portfolio-datepicker"
              />
            </div>

      {/* ── portfolio grid ──────────────────────────────────────────── */}
      <div style={{ flex: 1 }}>
        <MMDetailsCounterpartPortGrid
          onSelectOrder={setSelectedOrder}
          selectedOrder={selectedOrder}
          selectedAccountId={selectedClient?.id ?? null}
          fromDate={date}
          toDate={date}
          accountDetails={accountDetails}
        />
      </div>

      {/* ── Search Modal ─────────────────────────────────────────────── */}
      <Modal
        isOpen={showSearch}
        onRequestClose={() => setShowSearch(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999, maxWidth: 620 } }}
      >
        <div className="modal-header">
          <span>Client Search</span>
          <button className="modal-close-btn" onClick={() => setShowSearch(false)}><FaTimes /></button>
        </div>

        <div style={{ padding: "6px 10px 10px", background: "#f0f0f0" }}>
          {/* Search input */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
            <input
              ref={searchInputRef}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Type to search clients…"
              style={{ flex: 1, fontSize: 12, border: "1px solid #aaa", height: 24, padding: "0 6px" }}
            />
            {searchLoading && <span style={{ fontSize: 11, color: "#666" }}>Searching…</span>}
          </div>

          {/* Results grid */}
          <DataGrid
            dataSource={searchResults}
            keyExpr="id"
            height={320}
            showBorders={true}
            style={{ fontSize: 12 }}
            onSelectionChanged={(e) => {
              if (e.selectedRowsData?.[0]) setModalSelected(e.selectedRowsData[0]);
            }}
            onRowDblClick={(e) => {
              setModalSelected(e.data);
              setTimeout(handleModalOk, 0);
            }}
          >
            <Selection mode="single" />
            <FilterRow visible={false} />
            <Paging enabled={false} />
            <Column dataField="clientNo" caption="Client No" width={100} />
            <Column dataField="name"     caption="Name"      minWidth={200} />
            <Column dataField="custodialGroupName" caption="Custodian" width={120} />
          </DataGrid>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton variant="outline" size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setShowSearch(false)}>
              Cancel
            </ShadcnButton>
            <ShadcnButton size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={!modalSelected}
              onClick={handleModalOk}>
              OK
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MMDetailsListGrid;
