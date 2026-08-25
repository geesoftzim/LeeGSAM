"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Selection,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import Toolbar, { Item } from "devextreme-react/toolbar";
import "devextreme/dist/css/dx.light.css";
import { FaSync, FaSearch, FaFile, FaSave, FaEdit, FaTimes } from "react-icons/fa";
import InLineOrderDetailsFields   from "../../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../../orders/InLineOrderDetailsDropdown";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../../../client/ClientIconRow.css";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.getElementById("__next") || document.body);
}

const EMPTY = {
  id: 0, name: "", address: "", address2: "", address3: "",
  city: 1, country: 1, phone: "", phone2: "", contact: "", contact2: "",
};

export default function Evaluators() {
  const [selectedEvaluator, setSelectedEvaluator] = useState(null);
  const [form,             setForm]             = useState(EMPTY);
  const [isNew,            setIsNew]            = useState(false);
  const [isEditing,        setIsEditing]        = useState(false);
  const [isSaving,         setIsSaving]         = useState(false);
  const [saveResult,       setSaveResult]       = useState(null);
  const [cities,           setCities]           = useState([]);
  const [countries,        setCountries]        = useState([]);

  useEffect(() => {
    Promise.all([
      fetch(getApiUrl(API_CONFIG.PROPERTY.CITY_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.COUNTRY_LIST)).then(r => r.json()),
    ]).then(([cj, coj]) => {
      setCities(Array.isArray(cj.data) ? cj.data : []);
      setCountries(Array.isArray(coj.data) ? coj.data : []);
    }).catch(e => console.error("❌ [Evaluators] CityList/CountryList error:", e));
  }, []);

  const handleNew = () => {
    setSelectedEvaluator(null);
    setIsNew(true);
    setIsEditing(true);
    setSaveResult(null);
    setForm(EMPTY);
  };

  const handleCancel = () => {
    setIsNew(false);
    setSaveResult(null);
    if (selectedEvaluator) {
      setForm({
        id:       selectedEvaluator.id,
        name:     selectedEvaluator.name     ?? "",
        address:  selectedEvaluator.address  ?? "",
        address2: selectedEvaluator.address2 ?? "",
        address3: selectedEvaluator.address3 ?? "",
        city:     selectedEvaluator.city     || 1,
        country:  selectedEvaluator.country  || 1,
        phone:    selectedEvaluator.phone    ?? "",
        phone2:   selectedEvaluator.phone2   ?? "",
        contact:  selectedEvaluator.contact  ?? "",
        contact2: selectedEvaluator.contact2 ?? "",
      });
    } else {
      setForm(EMPTY);
    }
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Name is required.");
    setIsSaving(true);
    setSaveResult(null);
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
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.EVALUATOR_UPDATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setSaveResult(json);
      if (json.status === "Ok") {
        if (isNew) setIsNew(false);
        setIsEditing(false);
      }
    } catch (e) {
      setSaveResult({ status: "Error", message: e.message });
    } finally {
      setIsSaving(false);
    }
  };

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
          propertyManager:   false,
          evaluator:         true,
          conveyor:          false,
          custodian:         false,
        }),
      });
      const json = await res.json();
      setSearchResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [Evaluators] Search error:", e); }
    finally { setSearchLoading(false); }
  };

  const handleSearchSelect = async (e) => {
    const row = e.data;
    if (!row) return;
    closeSearch();
    try {
      const res  = await fetch(
        `${getApiUrl(API_CONFIG.PROPERTY.EVALUATOR_VIEW)}?id=${row.id}`
      );
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const c = json.data;
        setSelectedEvaluator(c);
        setIsNew(false);
        setIsEditing(false);
        setSaveResult(null);
        setForm({
          id:       c.id       ?? c.ID,
          name:     c.name     ?? c.Name     ?? "",
          address:  c.address  ?? c.Address  ?? "",
          address2: c.address2 ?? c.Address2 ?? "",
          address3: c.address3 ?? c.Address3 ?? "",
          city:     (c.city    ?? c.City)    || 1,
          country:  (c.country ?? c.Country) || 1,
          phone:    c.phone    ?? c.Phone    ?? "",
          phone2:   c.phone2   ?? c.Phone2   ?? "",
          contact:  c.contact  ?? c.Contact  ?? "",
          contact2: c.contact2 ?? c.Contact2 ?? "",
        });
      }
    } catch (e) { console.error("❌ [Evaluators] ConveyorView error:", e); }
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
          <Button hint="New" onClick={handleNew}
            render={() => <FaFile style={{ fontSize: 13, color: "#374151" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Search" onClick={() => setSearchOpen(true)}
            render={() => <FaSearch style={{ fontSize: 13, color: "#374151" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Save" disabled={!isEditing || isSaving}
            onClick={() => handleSaveRef.current()}
            render={() => <FaSave style={{ fontSize: 13, color: isEditing ? "#2563eb" : "#9ca3af" }} />} />
        </Item>
        <Item location="before">
          <Button hint="Edit" disabled={!selectedEvaluator || isEditing}
            onClick={() => setIsEditing(true)}
            render={() => <FaEdit style={{ fontSize: 13, color: (!selectedEvaluator || isEditing) ? "#9ca3af" : "#374151" }} />} />
        </Item>
      </Toolbar>

      <Tabs forceRenderTabPanel defaultIndex={0}>
        <TabList>
          <Tab>Evaluators Details</Tab>
        </TabList>

        <TabPanel>
          <div style={{ paddingTop: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 24px", alignItems: "start" }}>
              {/* Left column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsFields name="Name"     value={form.name}     onInput={onChange("name")}     disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address"  value={form.address}  onInput={onChange("address")}  disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address2" value={form.address2} onInput={onChange("address2")} disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address3" value={form.address3} onInput={onChange("address3")} disabled={!isEditing} />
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
            <FaSearch /> Evaluator Search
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
