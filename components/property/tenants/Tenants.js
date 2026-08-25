"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Selection,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import Toolbar, { Item } from "devextreme-react/toolbar";
import ContextMenu from "devextreme-react/context-menu";
import "devextreme/dist/css/dx.light.css";
import { FaSearch, FaFile, FaSave, FaEdit, FaTimes, FaPlay, FaCheck, FaBan } from "react-icons/fa";
import InLineOrderDetailsFields   from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../../client/ClientIconRow.css";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.getElementById("__next") || document.body);
}

const EMPTY = {
  id: 0, name: "",
  identType: 0, identNumber: "", businessType: "",
  address: "", address2: "", address3: "",
  city: 1, country: 1,
  phone: "", phone2: "", contact: "", contact2: "",
  active: true,
};

export default function Tenants() {
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [form,           setForm]           = useState(EMPTY);
  const [isNew,          setIsNew]          = useState(false);
  const [isEditing,      setIsEditing]      = useState(false);
  const [isSaving,       setIsSaving]       = useState(false);
  const [saveResult,     setSaveResult]     = useState(null);
  const [cities,         setCities]         = useState([]);
  const [countries,      setCountries]      = useState([]);

  const [rentedProps,        setRentedProps]        = useState([]);
  const [rentedPropsLoading, setRentedPropsLoading] = useState(false);
  const [showCurrentOnly,    setShowCurrentOnly]    = useState(false);
  const [rentals,            setRentals]            = useState([]);
  const [rentalsLoading,     setRentalsLoading]     = useState(false);

  const clientParamsState = useSelector((state) => state.clientparams);
  const identificationTypeOptions = useMemo(() => {
    const raw = clientParamsState?.data?.IdentificationType || [];
    return raw.map(item => ({ label: item.name, value: item.type }));
  }, [clientParamsState?.data?.IdentificationType]);

  useEffect(() => {
    Promise.all([
      fetch(getApiUrl(API_CONFIG.PROPERTY.CITY_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.COUNTRY_LIST)).then(r => r.json()),
    ]).then(([cj, coj]) => {
      setCities(Array.isArray(cj.data) ? cj.data : []);
      setCountries(Array.isArray(coj.data) ? coj.data : []);
    }).catch(e => console.error("❌ [Tenants] CityList/CountryList error:", e));
  }, []);

  const rentedPropsGridRef    = useRef(null);
  const rentedPropsMenuRef    = useRef(null);
  const [selectedRentedProp,  setSelectedRentedProp] = useState(null);

  const rentalsGridRef        = useRef(null);
  const rentalsMenuRef        = useRef(null);
  const [selectedRental,      setSelectedRental]     = useState(null);

  const onRentedPropRowClick = (e) => {
    if (!e.data) return;
    setSelectedRentedProp(e.data);
    if (e.event?.button === 2) {
      rentedPropsGridRef.current?.instance?.selectRowsByIndexes([e.rowIndex]);
      rentedPropsMenuRef.current?.instance?.show({ x: e.event.pageX, y: e.event.pageY });
    }
  };

  const onRentalRowClick = (e) => {
    if (!e.data) return;
    setSelectedRental(e.data);
    if (e.event?.button === 2) {
      rentalsGridRef.current?.instance?.selectRowsByIndexes([e.rowIndex]);
      rentalsMenuRef.current?.instance?.show({ x: e.event.pageX, y: e.event.pageY });
    }
  };

  const onRentalContextMenuPreparing = (e) => {
    if (!e.items) e.items = [];
    if (e.row?.rowType !== "data") return;
    setSelectedRental(e.row.data);
    e.items.push(
      { text: "Confirm", icon: "check", onItemClick: () => console.log("Confirm rental", e.row.data) },
      { text: "Reject",  icon: "close", onItemClick: () => console.log("Reject rental",  e.row.data) },
    );
  };

  const onRentedPropContextMenuPreparing = (e) => {
    if (!e.items) e.items = [];
    if (e.row?.rowType !== "data") return;
    setSelectedRentedProp(e.row.data);
    e.items.push(
      { text: "New",          icon: "plus",   onItemClick: () => console.log("New rented property") },
      { text: "Edit",         icon: "edit",   onItemClick: () => console.log("Edit rented property", e.row.data) },
      { text: "Process Rent", icon: "check",  onItemClick: () => console.log("Process Rent", e.row.data) },
    );
  };

  const loadRentals = async (tenantID) => {
    setRentalsLoading(true);
    setRentals([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.TENANT_RENTALS), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ TenantID: tenantID }),
      });
      const json = await res.json();
      setRentals(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [Tenants] TenantRentals error:", e); }
    finally { setRentalsLoading(false); }
  };

  const loadRentedProps = async (tenantID, currentOnly = false) => {
    setRentedPropsLoading(true);
    setRentedProps([]);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.TENANT_RENTED_PROPERTIES), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantID, currentOnly }),
      });
      const json = await res.json();
      setRentedProps(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [Tenants] TenantRentedProperties error:", e); }
    finally { setRentedPropsLoading(false); }
  };

  const handleNew = () => {
    setSelectedTenant(null);
    setIsNew(true);
    setIsEditing(true);
    setSaveResult(null);
    setForm(EMPTY);
  };

  const handleCancel = () => {
    setIsNew(false);
    setSaveResult(null);
    if (selectedTenant) {
      setForm({
        id:           selectedTenant.id,
        name:         selectedTenant.name         ?? "",
        identType:    selectedTenant.identType    ?? 0,
        identNumber:  selectedTenant.identNumber  ?? "",
        businessType: selectedTenant.businessType ?? "",
        address:      selectedTenant.address      ?? "",
        address2:     selectedTenant.address2     ?? "",
        address3:     selectedTenant.address3     ?? "",
        city:         selectedTenant.city         || 1,
        country:      selectedTenant.country      || 1,
        phone:        selectedTenant.phone        ?? "",
        phone2:       selectedTenant.phone2       ?? "",
        contact:      selectedTenant.contact      ?? "",
        contact2:     selectedTenant.contact2     ?? "",
        active:       selectedTenant.active       ?? true,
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
      tenantID:      isNew ? 0 : form.id,
      name:          form.name,
      idType:        Number(form.identType),
      idNo:          form.identNumber,
      postalAddress:  form.address,
      postalAddress2: form.address2,
      postalAddress3: form.address3,
      postalCity:    Number(form.city),
      postalCountry: Number(form.country),
      phone:         form.phone,
      phone2:        form.phone2,
      contact:       form.contact,
      contact2:      form.contact2,
      typeOfBusiness: form.businessType,
      active:        form.active,
      newRecord:     isNew,
    };
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.TENANT_CREATE), {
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

  /* ── tenant search modal ── */
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchInput,   setSearchInput]   = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchInput.trim()) return;
    setSearchLoading(true);
    setSearchResults([]);
    try {
      const res  = await fetch(
        `${getApiUrl(API_CONFIG.PROPERTY.TENANT_SEARCH)}?name=${encodeURIComponent(searchInput.trim())}`
      );
      const json = await res.json();
      setSearchResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [Tenants] TenantSearch error:", e); }
    finally { setSearchLoading(false); }
  };

  const handleSearchSelect = async (e) => {
    const row = e.data;
    if (!row) return;
    closeSearch();
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.TENANT_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantID: row.id }),
      });
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const t = json.data;
        const mapped = {
          id:           t.id           ?? t.ID,
          name:         t.name         ?? t.Name         ?? "",
          identType:    t.identificationType ?? t.IdentificationType ?? 0,
          identNumber:  t.identificationNo   ?? t.IdentificationNo   ?? "",
          businessType: t.typeOfBusiness     ?? t.TypeOfBusiness     ?? "",
          address:      t.postalAddress      ?? t.PostalAddress      ?? "",
          address2:     t.postalAddress2     ?? t.PostalAddress2     ?? "",
          address3:     t.postalAddress3     ?? t.PostalAddress3     ?? "",
          city:         (t.postalCity    ?? t.PostalCity)    || 1,
          country:      (t.postalCountry ?? t.PostalCountry) || 1,
          phone:        t.phone    ?? t.Phone    ?? "",
          phone2:       t.phone2   ?? t.Phone2   ?? "",
          contact:      t.contact  ?? t.Contact  ?? "",
          contact2:     t.contact2 ?? t.Contact2 ?? "",
          active:       t.active   ?? t.Active   ?? true,
        };
        setSelectedTenant(mapped);
        setIsNew(false);
        setIsEditing(false);
        setSaveResult(null);
        setForm(mapped);
        loadRentedProps(mapped.id, showCurrentOnly);
        loadRentals(mapped.id);
      }
    } catch (e) { console.error("❌ [Tenants] TenantView error:", e); }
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
          <Button hint="Edit" disabled={!selectedTenant || isEditing}
            onClick={() => setIsEditing(true)}
            render={() => <FaEdit style={{ fontSize: 13, color: (!selectedTenant || isEditing) ? "#9ca3af" : "#374151" }} />} />
        </Item>
      </Toolbar>

      <Tabs forceRenderTabPanel defaultIndex={0}>
        <TabList>
          <Tab>Tenant Information</Tab>
          <Tab>Rented Properties/Subsections</Tab>
          <Tab>Rentals</Tab>
        </TabList>

        {/* ── Tab 0: Tenant Information ── */}
        <TabPanel>
          <div style={{ paddingTop: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 24px", alignItems: "start" }}>
              {/* Left column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsFields name="Name" value={form.name} onInput={onChange("name")} disabled={!isEditing} />
                <InLineOrderDetailsDropdown
                  name="Identification Type"
                  value={form.identType}
                  options={identificationTypeOptions}
                  onSelect={onSelect("identType")}
                  disabled={!isEditing}
                />
                <InLineOrderDetailsFields name="Identification No" value={form.identNumber}  onInput={onChange("identNumber")}  disabled={!isEditing} />
                <InLineOrderDetailsFields name="Type Of Business"  value={form.businessType} onInput={onChange("businessType")} disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address"           value={form.address}      onInput={onChange("address")}      disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address 2"         value={form.address2}     onInput={onChange("address2")}     disabled={!isEditing} />
                <InLineOrderDetailsFields name="Address 3"         value={form.address3}     onInput={onChange("address3")}     disabled={!isEditing} />
              </div>
              {/* Right column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsDropdown
                  name="Country"
                  value={form.country}
                  options={countries.map(c => ({ label: c.name, value: c.id }))}
                  onSelect={onSelect("country")}
                  disabled={!isEditing}
                />
                <InLineOrderDetailsDropdown
                  name="City"
                  value={form.city}
                  options={cities.map(c => ({ label: c.name, value: c.id }))}
                  onSelect={onSelect("city")}
                  disabled={!isEditing}
                />
                <InLineOrderDetailsFields name="Phone"             value={form.phone}    onInput={onChange("phone")}    disabled={!isEditing} />
                <InLineOrderDetailsFields name="Phone 2"           value={form.phone2}   onInput={onChange("phone2")}   disabled={!isEditing} />
                <InLineOrderDetailsFields name="Primary Contact"   value={form.contact}  onInput={onChange("contact")}  disabled={!isEditing} />
                <InLineOrderDetailsFields name="Secondary Contact" value={form.contact2} onInput={onChange("contact2")} disabled={!isEditing} />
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

        {/* ── Tab 1: Rented Properties/Subsections ── */}
        <TabPanel>
          {/* Tenant Summary header */}
          <div style={{ background: "#e5e7eb", padding: "5px 10px", marginBottom: 8, borderBottom: "1px solid #d1d5db" }}>
            <span style={{ fontWeight: 700, fontSize: 12, color: "#111827" }}>Tenant Summary</span>
          </div>

          {/* Summary fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "0 10px 8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12 }}>
              <span style={{ width: 110, color: "#6b7280" }}>Name</span>
              <span style={{ color: "#111827", fontWeight: 500 }}>{form.name || "—"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12 }}>
              <span style={{ width: 110, color: "#6b7280" }}>Type of Business</span>
              <span style={{ color: "#111827", fontWeight: 500 }}>{form.businessType || "—"}</span>
            </div>
          </div>

          {/* Show Current Only checkbox */}
          <div style={{ padding: "4px 10px 8px", display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              id="showCurrentOnly"
              checked={showCurrentOnly}
              onChange={e => {
                setShowCurrentOnly(e.target.checked);
                if (selectedTenant) loadRentedProps(selectedTenant.id, e.target.checked);
              }}
            />
            <label htmlFor="showCurrentOnly" style={{ fontSize: 12, color: "#374151", cursor: "pointer" }}>
              Show Current Only
            </label>
          </div>

          <Toolbar>
            <Item location="before">
              <Button hint="New" onClick={() => console.log("New rented property")}
                render={() => <FaFile style={{ fontSize: 13, color: "#374151" }} />} />
            </Item>
            <Item location="before">
              <Button hint="Edit" disabled={!selectedRentedProp}
                onClick={() => console.log("Edit rented property", selectedRentedProp)}
                render={() => <FaEdit style={{ fontSize: 13, color: selectedRentedProp ? "#374151" : "#9ca3af" }} />} />
            </Item>
            <Item location="before">
              <Button hint="Process Rent" disabled={!selectedRentedProp}
                onClick={() => console.log("Process Rent", selectedRentedProp)}
                render={() => <FaPlay style={{ fontSize: 13, color: selectedRentedProp ? "#374151" : "#9ca3af" }} />} />
            </Item>
          </Toolbar>

          <div style={{ borderTop: "1px solid #e5e7eb", height: "calc(100vh - 355px)" }}>
            <DataGrid
              ref={rentedPropsGridRef}
              id="rentedPropsGrid"
              dataSource={rentedProps}
              showBorders={false}
              hoverStateEnabled
              loadPanel={{ enabled: rentedPropsLoading }}
              noDataText={rentedPropsLoading ? "Loading…" : "No rented properties"}
              height="100%"
              onRowClick={onRentedPropRowClick}
              onContextMenuPreparing={onRentedPropContextMenuPreparing}
            >
              <FilterRow visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column dataField="propertyName"         caption="Property"       minWidth={140} />
              <Column dataField="description"          caption="Section"        width={120} />
              <Column dataField="floor"                caption="Floor"          width={70} />
              <Column dataField="squareMetres"         caption="Sq M"           width={70}  format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="dateSigned"           caption="Date Signed"    dataType="date" width={105} />
              <Column dataField="startDate"            caption="Start Date"     dataType="date" width={100} />
              <Column dataField="endDate"              caption="End Date"       dataType="date" width={100} />
              <Column dataField="rentalAmount"         caption="Rental Amount"  width={120} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="baseRent"             caption="Base Rent"      width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="grossRent"            caption="Gross Rent"     width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="commissionPercentage" caption="Commission %"   width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="leaseRenewalDate"     caption="Renewal Date"   dataType="date" width={110} />
              <Column dataField="agentName"            caption="Agent"          width={130} />
              <Column dataField="comment"              caption="Comment" />
            </DataGrid>
            <ContextMenu
              ref={rentedPropsMenuRef}
              target="#rentedPropsGrid"
              showEvent="none"
              hideOnOutsideClick
            />
          </div>
        </TabPanel>

        {/* ── Tab 2: Rentals ── */}
        <TabPanel>
          {/* Tenant Summary header */}
          <div style={{ background: "#e5e7eb", padding: "5px 10px", marginBottom: 8, borderBottom: "1px solid #d1d5db" }}>
            <span style={{ fontWeight: 700, fontSize: 12, color: "#111827" }}>Tenant Summary</span>
          </div>

          {/* Summary fields */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "0 10px 8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12 }}>
              <span style={{ width: 110, color: "#6b7280" }}>Name</span>
              <span style={{ color: "#111827", fontWeight: 500 }}>{form.name || "—"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12 }}>
              <span style={{ width: 110, color: "#6b7280" }}>Type of Business</span>
              <span style={{ color: "#111827", fontWeight: 500 }}>{form.businessType || "—"}</span>
            </div>
          </div>

          <Toolbar>
            <Item location="before">
              <Button hint="Confirm" disabled={!selectedRental}
                onClick={() => console.log("Confirm rental", selectedRental)}
                render={() => <FaCheck style={{ fontSize: 13, color: selectedRental ? "#16a34a" : "#9ca3af" }} />} />
            </Item>
            <Item location="before">
              <Button hint="Reject" disabled={!selectedRental}
                onClick={() => console.log("Reject rental", selectedRental)}
                render={() => <FaBan style={{ fontSize: 13, color: selectedRental ? "#dc2626" : "#9ca3af" }} />} />
            </Item>
          </Toolbar>

          <div style={{ borderTop: "1px solid #e5e7eb", height: "calc(100vh - 335px)" }}>
            <DataGrid
              ref={rentalsGridRef}
              id="rentalsGrid"
              dataSource={rentals}
              showBorders={false}
              hoverStateEnabled
              loadPanel={{ enabled: rentalsLoading }}
              noDataText={rentalsLoading ? "Loading…" : "No rentals"}
              height="100%"
              onRowClick={onRentalRowClick}
              onContextMenuPreparing={onRentalContextMenuPreparing}
            >
              <FilterRow visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column dataField="status"                      caption="Sta"            width={45} />
              <Column dataField="valueDate"                   caption="Value Date"     dataType="date" width={105} />
              <Column dataField="month"                       caption="Month"          width={60} />
              <Column dataField="year"                        caption="Year"           width={60} />
              <Column dataField="propertyName"                caption="Property"       minWidth={120} />
              <Column dataField="lettableSectionDescription"  caption="Section"        width={120} />
              <Column dataField="paymentTypeName"             caption="Payment Type"   width={120} />
              <Column dataField="amount"                      caption="Amount"         width={120} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="commissionPercentage"        caption="Commission %"   width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="commission"                  caption="Commission"     width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="vat"                         caption="VAT"            width={90}  format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="totalAmount"                 caption="Total"          width={110} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="confirmed"                   caption="Confirmed"      width={80} />
              <Column dataField="settled"                     caption="Settled"        width={70} />
            </DataGrid>
            <ContextMenu
              ref={rentalsMenuRef}
              target="#rentalsGrid"
              showEvent="none"
              hideOnOutsideClick
            />
          </div>
        </TabPanel>
      </Tabs>

      {/* ── Tenant Search Modal ── */}
      <Modal
        isOpen={searchOpen}
        onRequestClose={closeSearch}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaSearch /> Tenant Search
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
                placeholder="Search by tenant name…"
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
            <Column dataField="id"             caption="ID"              width={65} />
            <Column dataField="name"           caption="Name" />
            <Column dataField="typeOfBusiness" caption="Type of Business" width={160} />
            <Column dataField="active"         caption="Active"           width={70} />
            <Column dataField="commenced"      caption="Commenced"        width={110} dataType="date" />
          </DataGrid>
        </div>
      </Modal>
    </div>
  );
}
