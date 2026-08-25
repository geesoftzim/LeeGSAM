"use client";
import { useState, useEffect, useCallback } from "react";
import SplitPane from "react-split-pane";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Selection, Toolbar, Item,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

if (typeof window !== "undefined") {
  const el = document.getElementById("__next") || document.body;
  require("react-modal").setAppElement(el);
}

const SEARCH_MODAL_STYLE = {
  content: {
    top: "50%", left: "50%", right: "auto", bottom: "auto",
    transform: "translate(-50%, -50%)",
    width: 680, maxHeight: "85vh", overflowY: "auto",
    padding: 0, borderRadius: 6, border: "1px solid #aaa",
  },
  overlay: { backgroundColor: "rgba(0,0,0,0.5)", zIndex: 9999 },
};

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY  = { id: 0, name: "", address: "", address2: "", address3: "", city: 1, country: 1, phone: "", phone2: "", contact: "", contact2: "" };

export default function PRAssociates() {
  const [managers,     setManagers]     = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [selectedMgr,  setSelectedMgr]  = useState(null);
  const [form,         setForm]         = useState(EMPTY);
  const [isNew,        setIsNew]        = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [saveResult,   setSaveResult]   = useState(null);
  const [cities,       setCities]       = useState([]);
  const [countries,    setCountries]    = useState([]);
  const [properties,   setProperties]   = useState([]);
  const [propsLoading, setPropsLoading] = useState(false);

  /* ── counterparty search modal ── */
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchInput,   setSearchInput]   = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_LIST));
      const json = await res.json();
      setManagers(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PRAssociates] PropertyManagerList error:", e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadManagers(); }, [loadManagers]);

  useEffect(() => {
    Promise.all([
      fetch(getApiUrl(API_CONFIG.PROPERTY.CITY_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.COUNTRY_LIST)).then(r => r.json()),
    ]).then(([cj, coj]) => {
      setCities(Array.isArray(cj.data) ? cj.data : []);
      setCountries(Array.isArray(coj.data) ? coj.data : []);
    }).catch(e => console.error("❌ [PRAssociates] CityList/CountryList error:", e));
  }, []);

  const loadProperties = async (mgrID) => {
    setPropsLoading(true);
    setProperties([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_PROPERTIES), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyMgrID: mgrID, valueDate: today() }),
      });
      const json = await res.json();
      setProperties(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PRAssociates] PropertyManagerProperties error:", e); }
    finally { setPropsLoading(false); }
  };

  const handleMgrSelect = (e) => {
    const row = e.data;
    setSelectedMgr(row);
    setIsNew(false);
    setSaveResult(null);
    setForm({
      id:       row.id,
      name:     row.name     ?? "",
      address:  row.address  ?? "",
      address2: row.address2 ?? "",
      address3: row.address3 ?? "",
      city:     row.city     || 1,
      country:  row.country  || 1,
      phone:    row.phone    ?? "",
      phone2:   row.phone2   ?? "",
      contact:  row.contact  ?? "",
      contact2: row.contact2 ?? "",
    });
    loadProperties(row.id);
  };

  const handleNew = () => {
    setSelectedMgr(null);
    setIsNew(true);
    setSaveResult(null);
    setForm(EMPTY);
    setProperties([]);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Name is required.");
    setSaving(true); setSaveResult(null);
    const payload = {
      id:       isNew ? 0 : form.id,
      name:     form.name,
      address:  form.address,
      address2: form.address2,
      address3: form.address3,
      city:     Number(form.city),
      country:  Number(form.country),
      phone:    form.phone,
      phone2:   form.phone2,
      contact:  form.contact,
      contact2: form.contact2,
      update:   !isNew,
    };
    console.log("📋 [PRAssociates] POST PropertyManagerUpdate →", payload);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_UPDATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setSaveResult(json);
      if (json.status === "Ok") { loadManagers(); if (isNew) setIsNew(false); }
    } catch (e) {
      setSaveResult({ status: "Error", message: e.message });
    }
    finally { setSaving(false); }
  };

  const handleSearch = async () => {
    if (!searchInput.trim()) return;
    setSearchLoading(true);
    setSearchResults([]);
    console.log("📋 [PRAssociates] POST ClientSearch (propertyManager) →", searchInput);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          searchString:      searchInput.trim(),
          client:            false,
          counterparty:      false,
          agent:             false,
          stockbroker:       false,
          bank:              false,
          transferSecretary: false,
          gratuityEmployer:  false,
          propertyManager:   true,
          evaluator:         false,
          conveyor:          false,
          custodian:         false,
        }),
      });
      const json = await res.json();
      const rows = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRAssociates] Search results:", rows.length, rows);
      setSearchResults(rows);
    } catch (e) { console.error("❌ [PRAssociates] Search error:", e); }
    finally { setSearchLoading(false); }
  };

  const handleSearchSelect = (e) => {
    const row = e.data;
    if (!row) return;
    const match = managers.find(
      m => m.name?.trim().toLowerCase() === row.name?.trim().toLowerCase()
    );
    if (match) {
      handleMgrSelect({ data: match });
    }
    setSearchOpen(false);
    setSearchInput("");
    setSearchResults([]);
  };

  const f2 = v => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

  const Field = ({ label, fKey, type = "text" }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
      <label style={{ width: 90, fontSize: 12, color: "#374151", flexShrink: 0 }}>{label}</label>
      <input type={type} value={form[fKey]}
        onChange={e => setForm(f => ({ ...f, [fKey]: e.target.value }))}
        style={{ flex: 1, padding: "3px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 3 }} />
    </div>
  );

  const SelectField = ({ label, fKey, options }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
      <label style={{ width: 90, fontSize: 12, color: "#374151", flexShrink: 0 }}>{label}</label>
      <select value={form[fKey]}
        onChange={e => setForm(f => ({ ...f, [fKey]: e.target.value }))}
        style={{ flex: 1, padding: "3px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 3 }}>
        {options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ height: "100%", overflow: "hidden" }}>
      <SplitPane split="vertical" minSize={200} defaultSize={280}>

        {/* ── left: managers list ── */}
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
          <DataGrid
            dataSource={managers}
            showBorders={false}
            hoverStateEnabled
            loadPanel={{ enabled: loading }}
            noDataText={loading ? "Loading…" : "No managers"}
            height="100%"
            onRowClick={handleMgrSelect}
          >
            <Toolbar>
              <Item location="before">
                <Button icon="plus"  hint="New Manager"    onClick={handleNew}                    className="add-button" />
              </Item>
              <Item location="before">
                <Button icon="find" hint="Search Managers" onClick={() => setSearchOpen(true)}    className="add-button" />
              </Item>
            </Toolbar>
            <Selection mode="single" />
            <FilterRow visible />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="id"   caption="ID"   width={55} />
            <Column dataField="name" caption="Name" />
          </DataGrid>
        </div>

        {/* ── right: detail panel ── */}
        <div style={{ height: "100%", display: "flex", flexDirection: "column", padding: "8px 14px", overflowY: "auto" }}>
          {!selectedMgr && !isNew ? (
            <div style={{ color: "#9ca3af", fontSize: 13, marginTop: 30, textAlign: "center" }}>
              Select a manager from the list or click + to create new
            </div>
          ) : (
            <Tabs forceRenderTabPanel defaultIndex={0}>
              <TabList>
                <Tab>Property Manager Details</Tab>
                <Tab>Managed Properties, {properties.length}</Tab>
              </TabList>

              {/* ── Tab 0: Details form ── */}
              <TabPanel>
                <div style={{ paddingTop: 10 }}>

                  <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    <button onClick={handleSave} disabled={saving}
                      style={{ padding: "4px 18px", fontSize: 12, background: "#2563eb", color: "#fff",
                        border: "none", borderRadius: 3,
                        cursor: saving ? "not-allowed" : "pointer",
                        opacity: saving ? 0.7 : 1 }}>
                      {saving ? "Saving…" : isNew ? "Create" : "Save"}
                    </button>
                    {isNew && (
                      <button onClick={() => { setIsNew(false); setSelectedMgr(null); }}
                        style={{ padding: "4px 14px", fontSize: 12, background: "#6b7280", color: "#fff",
                          border: "none", borderRadius: 3, cursor: "pointer" }}>
                        Cancel
                      </button>
                    )}
                  </div>

                  <Field label="Name"     fKey="name"    />
                  <Field label="Address"  fKey="address" />
                  <Field label=""         fKey="address2"/>
                  <Field label=""         fKey="address3"/>
                  <SelectField label="City"    fKey="city"    options={cities}    />
                  <SelectField label="Country" fKey="country" options={countries} />
                  <Field label="Phone"    fKey="phone"   />
                  <Field label="Phone2"   fKey="phone2"  />
                  <Field label="Contact"  fKey="contact" />
                  <Field label="Contact2" fKey="contact2"/>

                  {saveResult && (
                    <div style={{ marginTop: 10, padding: "6px 12px", borderRadius: 4, fontSize: 12,
                      background: saveResult.status === "Ok" ? "#d1fae5" : "#fee2e2",
                      color:      saveResult.status === "Ok" ? "#065f46" : "#991b1b" }}>
                      {saveResult.status === "Ok" ? "Saved successfully." : saveResult.message}
                    </div>
                  )}
                </div>
              </TabPanel>

              {/* ── Tab 1: Managed Properties ── */}
              <TabPanel>
                <div style={{ marginTop: 8, height: 350 }}>
                  <DataGrid
                    dataSource={properties}
                    showBorders={false}
                    hoverStateEnabled
                    loadPanel={{ enabled: propsLoading }}
                    noDataText={propsLoading ? "Loading…" : "No properties assigned"}
                    height="100%"
                  >
                    <FilterRow visible />
                    <Scrolling mode="virtual" />
                    <Paging enabled={false} />
                    <Column dataField="id"               caption="ID"         width={55} />
                    <Column dataField="name"             caption="Name"       />
                    <Column dataField="propertyTypeName" caption="Type"       width={120} />
                    <Column dataField="numberOfUnits"    caption="Units"      width={80}  format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="unallocatedUnits" caption="Available"  width={90}  format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="currentUnitPrice" caption="Unit Price" width={110} format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="active"           caption="Active"     width={65} />
                  </DataGrid>
                </div>
              </TabPanel>
            </Tabs>
          )}
        </div>

      </SplitPane>

      {/* ── Counterparty Search Modal ── */}
      <Modal isOpen={searchOpen} onRequestClose={() => { setSearchOpen(false); setSearchInput(""); setSearchResults([]); }} style={SEARCH_MODAL_STYLE}>
        <div style={{ background: "#1e293b", color: "#f1f5f9", padding: "12px 20px", fontSize: 14, fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Search Property Managers</span>
          <button onClick={() => { setSearchOpen(false); setSearchInput(""); setSearchResults([]); }}
            style={{ background: "none", border: "none", color: "#f1f5f9", fontSize: 18, cursor: "pointer", lineHeight: 1 }}>
            ×
          </button>
        </div>
        <div style={{ padding: "14px 20px 20px" }}>

          {/* search bar */}
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              type="text"
              placeholder="Type name or client no…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              style={{ flex: 1, padding: "5px 10px", fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4 }}
              autoFocus
            />
            <button onClick={handleSearch} disabled={searchLoading}
              style={{ padding: "5px 18px", fontSize: 13, background: "#2563eb", color: "#fff",
                border: "none", borderRadius: 4, cursor: searchLoading ? "not-allowed" : "pointer",
                opacity: searchLoading ? 0.7 : 1 }}>
              {searchLoading ? "Searching…" : "Search"}
            </button>
          </div>

          {/* results grid */}
          <DataGrid
            dataSource={searchResults}
            showBorders={false}
            hoverStateEnabled
            noDataText={searchLoading ? "Searching…" : "No results — type a name and click Search"}
            height={320}
            onRowClick={handleSearchSelect}
          >
            <Selection mode="single" />
            <FilterRow visible />
            <SearchPanel visible />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="id"       caption="ID"       width={65} />
            <Column dataField="name"     caption="Name"     />
            <Column dataField="clientNo" caption="ClientNo" width={100} />
            <Column dataField="phoneNo"  caption="Phone"    width={120} />
            <Column dataField="emailAddress" caption="Email" />
          </DataGrid>

        </div>
      </Modal>
    </div>
  );
}
