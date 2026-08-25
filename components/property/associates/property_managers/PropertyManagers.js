"use client";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Selection,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import Toolbar, { Item } from "devextreme-react/toolbar";
import "devextreme/dist/css/dx.light.css";
import { FaSync, FaSearch, FaFile, FaSave, FaEdit, FaTimes } from "react-icons/fa";
import InLineOrderDetailsFields    from "../../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown  from "../../../orders/InLineOrderDetailsDropdown";
import InLineDatePickerFields      from "../../../orders/InLineDatePickerFields";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../../../client/ClientIconRow.css";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.getElementById("__next") || document.body);
}

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = {
  id: 0, name: "", address: "",
  city: 1, country: 1, phone: "", phone2: "", contact: "", contact2: "",
};

export default function PropertyManagers() {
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
  const [propValueDate, setPropValueDate] = useState(today());

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_LIST));
      const json = await res.json();
      setManagers(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PropertyManagers] PropertyManagerList error:", e); }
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
    }).catch(e => console.error("❌ [PropertyManagers] CityList/CountryList error:", e));
  }, []);

  const loadProperties = async (mgrID, valueDate) => {
    setPropsLoading(true);
    setProperties([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_PROPERTIES), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyMgrID: mgrID, valueDate: valueDate ?? today() }),
      });
      const json = await res.json();
      setProperties(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PropertyManagers] PropertyManagerProperties error:", e); }
    finally { setPropsLoading(false); }
  };

  const handleMgrSelect = (e) => {
    const row = e.data;
    setSelectedMgr(row);
    setIsNew(false);
    setSaveResult(null);
    setForm({
      id:      row.id,
      name:    row.name    ?? "",
      address: row.address ?? "",
      city:    row.city    || 1,
      country: row.country || 1,
      phone:   row.phone   ?? "",
      phone2:  row.phone2  ?? "",
      contact: row.contact ?? "",
      contact2:row.contact2 ?? "",
    });
    loadProperties(row.id);
  };

  const handleNew = () => {
    setSelectedMgr(null);
    setIsNew(true);
    setIsEditing(true);
    setSaveResult(null);
    setForm(EMPTY);
    setProperties([]);
  };

  const handleCancel = () => {
    setIsNew(false);
    setSaveResult(null);
    if (selectedMgr) {
      setForm({
        id:      selectedMgr.id,
        name:    selectedMgr.name    ?? "",
        address: selectedMgr.address ?? "",
        city:    selectedMgr.city    || 1,
        country: selectedMgr.country || 1,
        phone:   selectedMgr.phone   ?? "",
        phone2:  selectedMgr.phone2  ?? "",
        contact: selectedMgr.contact ?? "",
        contact2:selectedMgr.contact2 ?? "",
      });
    } else {
      setForm(EMPTY);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Name is required.");
    setSaving(true);
    setIsSaving(true);
    setSaveResult(null);
    const payload = {
      id:      isNew ? 0 : form.id,
      name:    form.name,
      address: form.address,
      city:    Number(form.city),
      country: Number(form.country),
      phone:   form.phone,
      phone2:  form.phone2,
      contact: form.contact,
      contact2:form.contact2,
      update:  !isNew,
    };
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_UPDATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setSaveResult(json);
      if (json.status === "Ok") {
        await loadManagers();
        if (isNew) setIsNew(false);
        setIsEditing(false);
      }
    } catch (e) {
      setSaveResult({ status: "Error", message: e.message });
    } finally {
      setSaving(false);
      setIsSaving(false);
    }
  };

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving,  setIsSaving]  = useState(false);

  /* ── counterparty search modal ── */
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchInput,   setSearchInput]   = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchInput.trim()) return;
    setSearchLoading(true);
    setSearchResults([]);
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
      setSearchResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [PropertyManagers] Search error:", e); }
    finally { setSearchLoading(false); }
  };

  const handleSearchSelect = async (e) => {
    const row = e.data;
    if (!row) return;
    closeSearch();
    try {
      const res  = await fetch(
        `${getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_VIEW)}?id=${row.id}`
      );
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const mgr = json.data;
        setSelectedMgr(mgr);
        setIsNew(false);
        setIsEditing(false);
        setSaveResult(null);
        setForm({
          id:       mgr.id      ?? mgr.ID,
          name:     mgr.name    ?? mgr.Name    ?? "",
          address:  mgr.address ?? mgr.Address ?? "",
          city:     (mgr.city    ?? mgr.City)    || 1,
          country:  (mgr.country ?? mgr.Country) || 1,
          phone:    mgr.phone   ?? mgr.Phone   ?? "",
          phone2:   mgr.phone2  ?? mgr.Phone2  ?? "",
          contact:  mgr.contact ?? mgr.Contact ?? "",
          contact2: mgr.contact2 ?? mgr.Contact2 ?? "",
        });
        loadProperties(mgr.id ?? mgr.ID);
      }
    } catch (e) { console.error("❌ [PropertyManagers] PropertyManagerView error:", e); }
  };

  const closeSearch = () => { setSearchOpen(false); setSearchInput(""); setSearchResults([]); };

  const handleSaveRef = useRef(handleSave);
  useEffect(() => { handleSaveRef.current = handleSave; }, [handleSave]);

  const onChange = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  const onSelect = (key) => (val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div style={{ height: "calc(100vh - 120px)", overflow: "hidden" }}>
      <Toolbar>
        <Item location="before">
          <Button hint="Refresh" onClick={loadManagers}
            render={() => <FaSync style={{ fontSize: 13, color: "#374151" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Search" onClick={() => setSearchOpen(true)}
            render={() => <FaSearch style={{ fontSize: 13, color: "#374151" }} />} />
        </Item>
        <Item location="before">
          <Button hint="New" onClick={handleNew}
            render={() => <FaFile style={{ fontSize: 13, color: "#374151" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Save" disabled={!isEditing || isSaving}
            onClick={() => handleSaveRef.current()}
            render={() => <FaSave style={{ fontSize: 13, color: isEditing ? "#2563eb" : "#9ca3af" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Edit" disabled={isEditing}
            onClick={() => setIsEditing(true)}
            render={() => <FaEdit style={{ fontSize: 13, color: isEditing ? "#9ca3af" : "#374151" }} />} />
        </Item>
      </Toolbar>

      <Tabs forceRenderTabPanel defaultIndex={0}>
              <TabList>
                <Tab>Property Manager Details</Tab>
                <Tab>Managed Properties, {properties.length}</Tab>
              </TabList>

              {/* ── Tab 0: Details form ── */}
              <TabPanel>
                <div style={{ paddingTop: 10 }}>

                  {/* toolbar buttons */}
                

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 24px", alignItems: "start" }}>
                    {/* Left column */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <InLineOrderDetailsFields name="Name"    value={form.name}    onInput={onChange("name")}    disabled={!isEditing} />
                      <InLineOrderDetailsFields name="Address" value={form.address} onInput={onChange("address")} disabled={!isEditing} />
                      <InLineOrderDetailsDropdown
                        name="City"
                        value={form.city}
                        options={cities.map(c => ({ label: c.name, value: c.id }))}
                        onSelect={onSelect("city")}
                        disabled={!isEditing}
                      />
                      <InLineOrderDetailsDropdown
                        name="Country"
                        value={form.country}
                        options={countries.map(c => ({ label: c.name, value: c.id }))}
                        onSelect={onSelect("country")}
                        disabled={!isEditing}
                      />
                    </div>
                    {/* Right column */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <InLineOrderDetailsFields name="Phone"    value={form.phone}    onInput={onChange("phone")}    disabled={!isEditing} />
                      <InLineOrderDetailsFields name="Phone2"   value={form.phone2}   onInput={onChange("phone2")}   disabled={!isEditing} />
                      <InLineOrderDetailsFields name="Contact"  value={form.contact}  onInput={onChange("contact")}  disabled={!isEditing} />
                      <InLineOrderDetailsFields name="Contact2" value={form.contact2} onInput={onChange("contact2")} disabled={!isEditing} />
                    </div>
                  </div>

                  {saveResult && (
                    <div style={{
                      marginTop: 10, padding: "6px 12px", borderRadius: 4, fontSize: 12,
                      background: saveResult.status === "Ok" ? "#d1fae5" : "#fee2e2",
                      color:      saveResult.status === "Ok" ? "#065f46" : "#991b1b",
                    }}>
                      {saveResult.status === "Ok" ? "Saved successfully." : saveResult.message}
                    </div>
                  )}
                </div>
              </TabPanel>

              {/* ── Tab 1: Managed Properties ── */}
              <TabPanel>
                <div style={{ background: "linear-gradient(90deg, #f3f4f6 0%, #e5e7eb 100%)", borderLeft: "4px solid #4f46e5", padding: "5px 10px", marginTop: 8, marginBottom: 8, borderRadius: 4, fontWeight: 600, fontSize: 12, color: "#374151", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Manager Details
                </div>
                <InLineOrderDetailsFields name="Name"    value={form.name}    disabled />
                <InLineOrderDetailsFields name="Contact" value={form.contact} disabled />
                <InLineDatePickerFields
                  name="Value Date"
                  value={propValueDate}
                  onDateChange={(d) => {
                    setPropValueDate(d);
                    if (selectedMgr) loadProperties(selectedMgr.id, d);
                  }}
                />
                <div style={{ marginTop: 8, height: 280 }}>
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
                    <Column dataField="name"             caption="Name" />
                    <Column dataField="propertyTypeName" caption="Type"       width={120} />
                    <Column dataField="numberOfUnits"    caption="Units"      width={80}  format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="unallocatedUnits" caption="Available"  width={90}  format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="currentUnitPrice" caption="Unit Price" width={110} format={{ type: "fixedPoint", precision: 2 }} />
                    <Column dataField="active"           caption="Active"     width={65} />
                  </DataGrid>
                </div>
              </TabPanel>
            </Tabs>

      {/* ── Counterparty Search Modal ── */}
      <Modal
        isOpen={searchOpen}
        onRequestClose={closeSearch}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaSearch /> Property Manager Search
          </h2>
          <button className="modal-close-btn" onClick={closeSearch}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <form className="search-form" onSubmit={e => { e.preventDefault(); handleSearch(); }}>
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search by name or client no…"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="search-input"
                autoFocus
              />
              <button type="submit" className="search-btn" disabled={searchLoading}>
                {searchLoading ? "Searching…" : "Search"}
              </button>
            </div>
          </form>

          <DataGrid
            dataSource={searchResults}
            showBorders={false}
            hoverStateEnabled
            noDataText={searchLoading ? "Searching…" : "No results — type a name and click Search"}
            height={340}
            onRowClick={handleSearchSelect}
          >
            <Selection mode="single" />
            <FilterRow visible />
            <SearchPanel visible />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="id"           caption="ID"        width={65} />
            <Column dataField="name"         caption="Name" />
            <Column dataField="clientNo"     caption="Client No" width={110} />
            <Column dataField="phoneNo"      caption="Phone"     width={120} />
            <Column dataField="emailAddress" caption="Email" />
          </DataGrid>
        </div>
      </Modal>
    </div>
  );
}
