"use client";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, Paging, Scrolling, Selection, GroupPanel,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import Toolbar, { Item } from "devextreme-react/toolbar";
import ContextMenu from "devextreme-react/context-menu";
import "devextreme/dist/css/dx.light.css";
import { FaSearch, FaFile, FaSave, FaEdit, FaTimes, FaDollarSign, FaUndo, FaCheck, FaBan } from "react-icons/fa";
import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import InLineOrderDetailsFields   from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../../client/ClientIconRow.css";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.getElementById("__next") || document.body);
}

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY = {
  id: 0, accountID: 0,
  name: "", description: "",
  propertyType: 0, sector: 0, propertyManagerID: 0,
  squareMetres: "", active: true,
  address: "", address2: "", address3: "",
  city: 0, country: 0, currencyID: 0,
  deedNumber: "", acquisitionDate: today(), subdivided: false, notes: "",
  marketValue: 0, bookValue: 0, numberOfUnits: 0,
  initialUnitPrice: 0, currentUnitPrice: 0,
  mortgageSecured: false,
  mortgageProvider: "", mortgageValue: 0,
  interestRate: 0, premium: 0,
};

const f2 = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

const SectionHeader = ({ title }) => (
  <div style={{ background: "#e5e7eb", padding: "4px 10px", margin: "10px 0 8px", fontWeight: 700, fontSize: 12, color: "#111827", borderTop: "1px solid #d1d5db", borderBottom: "1px solid #d1d5db" }}>
    {title}
  </div>
);

function ValuationStatusCell({ data }) {
  const s = { display: "flex", alignItems: "center", justifyContent: "center" };
  if (data.rejected)  return <div style={s}><XCircle       size={16} color="red"    /></div>;
  if (data.confirmed) return <div style={s}><CheckCircle2  size={16} color="green"  /></div>;
  return                     <div style={s}><AlertTriangle size={16} color="orange" /></div>;
}

export default function Manage() {
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [form,             setForm]             = useState(EMPTY);
  const [isNew,            setIsNew]            = useState(false);
  const [isEditing,        setIsEditing]        = useState(false);
  const [isSaving,         setIsSaving]         = useState(false);
  const [saveResult,       setSaveResult]       = useState(null);

  const [cities,           setCities]           = useState([]);
  const [countries,        setCountries]        = useState([]);
  const [managers,         setManagers]         = useState([]);

  const [lettableSections,        setLettableSections]        = useState([]);
  const [loadingLettableSections, setLoadingLettableSections] = useState(false);
  const [selectedLettableSection,  setSelectedLettableSection]  = useState(null);
  const [lsModalOpen,              setLsModalOpen]              = useState(false);
  const [lsModalIsNew,             setLsModalIsNew]             = useState(false);
  const [lsForm,                   setLsForm]                   = useState({ floor: "", description: "", squareMetres: "" });
  const [lsSaving,                 setLsSaving]                 = useState(false);
  const lettableSectionGridRef = useRef(null);
  const lettableSectionMenuRef = useRef(null);

  const [unitPrices,        setUnitPrices]        = useState([]);
  const [loadingUnitPrices, setLoadingUnitPrices] = useState(false);
  const [unitPriceStart,    setUnitPriceStart]    = useState(today());
  const [unitPriceEnd,      setUnitPriceEnd]      = useState(today());
  const [selectedUnitPrice,      setSelectedUnitPrice]      = useState(null);
  const [unitPricingModalOpen,   setUnitPricingModalOpen]   = useState(false);
  const [unitPricingValueDate,   setUnitPricingValueDate]   = useState(today());
  const [unitPricingUnitsValue,  setUnitPricingUnitsValue]  = useState("");
  const [unitPricingSaving,      setUnitPricingSaving]      = useState(false);
  const unitPriceGridRef = useRef(null);
  const unitPriceMenuRef = useRef(null);

  const [allocations,        setAllocations]        = useState([]);
  const [loadingAllocations, setLoadingAllocations] = useState(false);

  const [valuations,        setValuations]        = useState([]);
  const [loadingValuations, setLoadingValuations] = useState(false);
  const [selectedValuation,  setSelectedValuation]  = useState(null);
  const [valModalOpen,       setValModalOpen]       = useState(false);
  const [valModalIsNew,      setValModalIsNew]      = useState(false);
  const [valForm,            setValForm]            = useState({ evaluatorID: 0, valuationDate: "", value: "", fees: "" });
  const [valSaving,          setValSaving]          = useState(false);
  const [evaluatorList,      setEvaluatorList]      = useState([]);
  const valGridRef            = useRef(null);
  const valMenuRef            = useRef(null);
  const selectedValuationRef  = useRef(null);

  const clientParamsState = useSelector((state) => state.clientparams);

  const currencyOptions = useMemo(() => {
    const raw = clientParamsState?.data?.Currency || [];
    return raw.map(item => ({ label: item.reason || item.name, value: item.id }));
  }, [clientParamsState?.data?.Currency]);

  const propertyTypeOptions = useMemo(() => {
    const raw = clientParamsState?.data?.PropertyType || [];
    return raw.map(item => ({ label: item.name, value: item.id ?? item.type }));
  }, [clientParamsState?.data?.PropertyType]);

  const propertySectorOptions = useMemo(() => {
    const raw = clientParamsState?.data?.PropertySector || [];
    return raw.map(item => ({ label: item.name, value: item.id ?? item.type }));
  }, [clientParamsState?.data?.PropertySector]);

  const managerOptions = useMemo(() =>
    managers.map(m => ({ label: m.name, value: m.id })),
  [managers]);

  useEffect(() => {
    Promise.all([
      fetch(getApiUrl(API_CONFIG.PROPERTY.CITY_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.COUNTRY_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_MANAGER_LIST)).then(r => r.json()),
      fetch(getApiUrl(API_CONFIG.PROPERTY.EVALUATOR_LIST)).then(r => r.json()),
    ]).then(([cj, coj, mj, ej]) => {
      setCities(Array.isArray(cj.data) ? cj.data : []);
      setCountries(Array.isArray(coj.data) ? coj.data : []);
      setManagers(Array.isArray(mj.data) ? mj.data : []);
      setEvaluatorList(Array.isArray(ej.data) ? ej.data : []);
    }).catch(e => console.error("❌ [Manage] lookup error:", e));
  }, []);

  const cityOptions    = useMemo(() => cities.map(c => ({ label: c.name, value: c.id })),    [cities]);
  const countryOptions = useMemo(() => countries.map(c => ({ label: c.name, value: c.id })), [countries]);

  const propertyTypeName = useMemo(() =>
    propertyTypeOptions.find(o => o.value === form.propertyType)?.label || "",
  [propertyTypeOptions, form.propertyType]);

  const propertyManagerName = useMemo(() =>
    managerOptions.find(o => o.value === form.propertyManagerID)?.label || "",
  [managerOptions, form.propertyManagerID]);

  const loadAllocations = useCallback(async (propertyID) => {
    if (!propertyID) return;
    setLoadingAllocations(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.ALLOCATION_LISTING), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: propertyID }),
      });
      const json = await res.json();
      setAllocations(Array.isArray(json.data) ? json.data : []);
    } catch (e) {
      console.error("❌ [Manage] AllocationListing error:", e);
    } finally {
      setLoadingAllocations(false);
    }
  }, []);

  const loadUnitPrices = useCallback(async (propertyID, startDate, endDate) => {
    if (!propertyID) return;
    setLoadingUnitPrices(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.UNIT_PRICE_LISTING), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: propertyID, StartDate: startDate, EndDate: endDate }),
      });
      const json = await res.json();
      setUnitPrices(Array.isArray(json.data) ? json.data : []);
    } catch (e) {
      console.error("❌ [Manage] UnitPriceListing error:", e);
    } finally {
      setLoadingUnitPrices(false);
    }
  }, []);

  useEffect(() => {
    if (form.id) loadUnitPrices(form.id, unitPriceStart, unitPriceEnd);
  }, [unitPriceStart, unitPriceEnd, form.id, loadUnitPrices]);

  const loadValuations = useCallback(async (propertyID) => {
    if (!propertyID) return;
    setLoadingValuations(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.VALUATION_LISTING), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: propertyID }),
      });
      const json = await res.json();
      setValuations(Array.isArray(json.data) ? json.data : []);
    } catch (e) {
      console.error("❌ [Manage] ValuationListing error:", e);
    } finally {
      setLoadingValuations(false);
    }
  }, []);

  const loadLettableSections = useCallback(async (propertyID) => {
    if (!propertyID) return;
    setLoadingLettableSections(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.LETTABLE_SECTION_LISTING), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: propertyID }),
      });
      const json = await res.json();
      setLettableSections(Array.isArray(json.data) ? json.data : []);
    } catch (e) {
      console.error("❌ [Manage] LettableSectionListing error:", e);
    } finally {
      setLoadingLettableSections(false);
    }
  }, []);

  const handleLettableSectionNew = () => {
    setLsForm({ floor: "", description: "", squareMetres: "" });
    setLsModalIsNew(true);
    setLsModalOpen(true);
  };

  const handleLettableSectionEdit = () => {
    if (!selectedLettableSection) return;
    setLsForm({
      floor:        selectedLettableSection.floor        ?? "",
      description:  selectedLettableSection.description  ?? "",
      squareMetres: selectedLettableSection.squareMetres ?? "",
    });
    setLsModalIsNew(false);
    setLsModalOpen(true);
  };

  const handleLsSave = async () => {
    if (!lsForm.description.trim()) return alert("Description is required.");
    setLsSaving(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.LETTABLE_SECTION_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id:           lsModalIsNew ? 0 : (selectedLettableSection?.id ?? 0),
          propertyID:   form.id,
          description:  lsForm.description,
          floor:        lsForm.floor !== "" ? Number(lsForm.floor) : null,
          squareMetres: lsForm.squareMetres !== "" ? Number(lsForm.squareMetres) : null,
          newRecord:    lsModalIsNew,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setLsModalOpen(false);
        loadLettableSections(form.id);
      } else {
        alert(json.message || "Save failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    } finally {
      setLsSaving(false);
    }
  };

  const onLettableSectionRowClick = (e) => {
    if (e.rowType !== "data") return;
    setSelectedLettableSection(e.data);
    if (e.event?.button === 2) {
      lettableSectionMenuRef.current?.instance?.show(e.event);
    }
  };

  const onLettableSectionContextMenuPreparing = (e) => {
    if (e.rowType !== "data") return;
    setSelectedLettableSection(e.row?.data || null);
    e.items = [];
    if (lettableSectionMenuRef.current?.instance) {
      lettableSectionMenuRef.current.instance.show(e.event);
    }
  };

  const lettableSectionMenuItems = [
    { text: "New",  icon: "plus",  onItemClick: handleLettableSectionNew },
    { text: "Edit", icon: "edit",  onItemClick: handleLettableSectionEdit },
  ];

  const handleUnitPricing = () => {
    setUnitPricingValueDate(today());
    setUnitPricingUnitsValue(String(form.currentUnitPrice ?? form.initialUnitPrice ?? ""));
    setUnitPricingModalOpen(true);
  };

  const handleSaveUnitPricing = async () => {
    if (!form.id) return alert("No property selected.");
    setUnitPricingSaving(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.UNIT_PRICE_UPDATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          PropertyID: form.id,
          Date:       unitPricingValueDate,
          Valuation:  Number(form.marketValue) || 0,
          UnitPrice:  Number(unitPricingUnitsValue) || 0,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setUnitPricingModalOpen(false);
        loadUnitPrices(form.id, unitPriceStart, unitPriceEnd);
      } else {
        alert(json.message || "Save failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    } finally {
      setUnitPricingSaving(false);
    }
  };

  const handleUndoUnitPricing = async () => {
    if (!selectedUnitPrice?.id) return alert("Select a unit price row first.");
    if (!window.confirm("Delete this unit price entry?")) return;
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.UNIT_PRICE_DELETE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ID: selectedUnitPrice.id }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setSelectedUnitPrice(null);
        loadUnitPrices(form.id, unitPriceStart, unitPriceEnd);
      } else {
        alert(json.message || "Delete failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    }
  };

  const onUnitPriceRowClick = (e) => {
    if (e.rowType !== "data") return;
    setSelectedUnitPrice(e.data);
    if (e.event?.button === 2) unitPriceMenuRef.current?.instance?.show(e.event);
  };

  const onUnitPriceContextMenuPreparing = (e) => {
    if (e.rowType !== "data") return;
    setSelectedUnitPrice(e.row?.data || null);
    e.items = [];
    if (unitPriceMenuRef.current?.instance) unitPriceMenuRef.current.instance.show(e.event);
  };

  const unitPriceMenuItems = [
    { text: "Unit Pricing",      icon: "money", onItemClick: handleUnitPricing },
    { text: "Undo Unit Pricing", icon: "undo",  onItemClick: handleUndoUnitPricing },
  ];

  const evaluatorOptions = useMemo(() =>
    evaluatorList.map(e => ({ label: e.name, value: e.id })),
  [evaluatorList]);

  const handleValuationNew = () => {
    setValForm({ evaluatorID: 0, valuationDate: today(), value: "", fees: "" });
    setValModalIsNew(true);
    setValModalOpen(true);
  };

  const handleValuationEdit = (rowData) => {
    const row = rowData ?? selectedValuationRef.current;
    if (!row) return;
    setValForm({
      evaluatorID:   row.evaluatorID   ?? 0,
      valuationDate: row.valuationDate ? row.valuationDate.slice(0, 10) : today(),
      value:         row.value         ?? "",
      fees:          row.valuationFees ?? "",
    });
    setValModalIsNew(false);
    setValModalOpen(true);
  };

  const handleSaveValuation = async () => {
    if (!form.id) return alert("No property selected.");
    if (!valForm.evaluatorID) return alert("Evaluator is required.");
    setValSaving(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.VALUATION_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id:            valModalIsNew ? 0 : (selectedValuation?.id ?? 0),
          propertyID:   form.id,
          evaluatorID:  Number(valForm.evaluatorID),
          valuationDate: valForm.valuationDate,
          value:        Number(valForm.value) || 0,
          fees:         Number(valForm.fees)  || 0,
          newRecord:    valModalIsNew,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setValModalOpen(false);
        setSelectedValuation(null);
        loadValuations(form.id);
      } else {
        alert(json.message || "Save failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    } finally {
      setValSaving(false);
    }
  };

  const handleValuationAction = async (confirm, reject) => {
    const row = selectedValuationRef.current;
    if (!row?.id) return alert("Select a valuation row first.");
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.VALUATION_CONFIRM_REJECT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ID: row.id, Confirm: confirm, Reject: reject }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        loadValuations(form.id);
      } else {
        alert(json.message || "Action failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    }
  };

  const handleValuationConfirmToggle = () => handleValuationAction(!selectedValuationRef.current?.confirmed, false);
  const handleValuationRejectToggle  = () => handleValuationAction(false, !selectedValuationRef.current?.rejected);

  const onValuationRowClick = (e) => {
    if (e.rowType !== "data") return;
    selectedValuationRef.current = e.data;
    setSelectedValuation(e.data);
  };

  const onValuationContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row && e.row.rowType === "data") {
      const row = e.row.data;
      selectedValuationRef.current = row;
      setSelectedValuation(row);
      const isConfirmed = row.confirmed === true;
      const isRejected  = row.rejected  === true;
      e.items.push(
        { text: "New",                                    icon: "plus",   onClick: () => handleValuationNew() },
        { text: "Edit",                                   icon: "edit",   onClick: () => handleValuationEdit(row) },
        { text: isConfirmed ? "Unconfirm" : "Confirm",   icon: "check",  onClick: () => handleValuationAction(!isConfirmed, false) },
        { text: isRejected  ? "Unreject"  : "Reject",    icon: "remove", onClick: () => handleValuationAction(false, !isRejected) },
      );
    }
  }, [handleValuationNew, handleValuationEdit, handleValuationAction]);

  const isValConfirmed = selectedValuation?.confirmed === true;
  const isValRejected  = selectedValuation?.rejected  === true;

  const mapPropertyToForm = (p) => ({
    id:              p.id              ?? p.ID              ?? 0,
    accountID:       p.accountID       ?? p.AccountID       ?? 0,
    name:            p.name            ?? p.Name            ?? "",
    description:     p.description     ?? p.Description     ?? "",
    propertyType:    p.propertyType    ?? p.PropertyType    ?? 0,
    sector:          p.sector          ?? p.Sector          ?? 0,
    propertyManagerID: p.propertyManagerID ?? p.PropertyManagerID ?? 0,
    squareMetres:    p.squareMetres    ?? p.SquareMetres    ?? "",
    active:          p.active          ?? p.Active          ?? true,
    address:         p.address         ?? p.Address         ?? "",
    address2:        p.address2        ?? p.Address2        ?? "",
    address3:        p.address3        ?? p.Address3        ?? "",
    city:            (p.city           ?? p.City)           || 0,
    country:         (p.country        ?? p.Country)        || 0,
    currencyID:      p.currencyID      ?? p.CurrencyID      ?? 0,
    deedNumber:      p.titleDeedNumber ?? p.TitleDeedNumber ?? p.deedNumber ?? "",
    acquisitionDate: p.acquisitionDate ?? p.AcquisitionDate ?? today(),
    subdivided:      p.subdivided      ?? p.Subdivided      ?? false,
    notes:           p.notes           ?? p.Notes           ?? "",
    marketValue:     p.propertyValue   ?? p.PropertyValue   ?? p.marketValue   ?? 0,
    bookValue:       p.bookValue       ?? p.BookValue       ?? 0,
    numberOfUnits:   p.numberOfUnits   ?? p.NumberOfUnits   ?? 0,
    initialUnitPrice: p.unitPrice      ?? p.UnitPrice       ?? p.initialUnitPrice ?? 0,
    currentUnitPrice: p.currentUnitPrice ?? p.CurrentUnitPrice ?? 0,
    mortgageSecured:  p.mortgageSecured  ?? p.MortgageSecured  ?? false,
    mortgageProvider: p.mortgageProvider ?? p.MortgageProvider ?? "",
    mortgageValue:    p.mortgageValue    ?? p.MortgageValue    ?? 0,
    interestRate:     p.interestRate     ?? p.InterestRate     ?? 0,
    premium:          p.premium          ?? p.Premium          ?? 0,
  });

  const handleNew = () => {
    setSelectedProperty(null);
    setIsNew(true);
    setIsEditing(true);
    setSaveResult(null);
    setForm(EMPTY);
    setLettableSections([]);
    setSelectedLettableSection(null);
    setUnitPrices([]);
    setAllocations([]);
    setValuations([]);
    setSelectedValuation(null);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Name is required.");
    setIsSaving(true);
    setSaveResult(null);
    const payload = {
      propertyID:       isNew ? 0 : form.id,
      name:             form.name,
      description:      form.description,
      propertyType:     Number(form.propertyType),
      sector:           Number(form.sector),
      propertyManagerID: Number(form.propertyManagerID),
      squareMetres:     Number(form.squareMetres) || 0,
      active:           form.active,
      address:          form.address,
      address2:         form.address2,
      address3:         form.address3,
      city:             Number(form.city),
      country:          Number(form.country),
      currencyID:       Number(form.currencyID),
      titleDeedNumber:  form.deedNumber,
      acquisitionDate:  form.acquisitionDate,
      subdivided:       form.subdivided,
      notes:            form.notes,
      numberOfUnits:    Number(form.numberOfUnits),
      bookValue:        Number(form.bookValue),
      cost:             0,
      unitPrice:        Number(form.initialUnitPrice),
      unallocatedUnits: 0,
      mortgageSecured:  form.mortgageSecured,
      mortgageProvider: form.mortgageProvider,
      mortgageValue:    Number(form.mortgageValue),
      interestRate:     Number(form.interestRate),
      premium:          Number(form.premium),
      newRecord:        isNew,
    };
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_CREATE), {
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

  /* ── search modal ── */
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
        `${getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH)}?name=${encodeURIComponent(searchInput.trim())}`
      );
      const json = await res.json();
      setSearchResults(Array.isArray(json.data) ? json.data : []);
    } catch (e) { console.error("❌ [Manage] PropertySearch error:", e); }
    finally { setSearchLoading(false); }
  };

  const handleSearchSelect = async (e) => {
    const row = e.data;
    if (!row) return;
    closeSearch();
    loadLettableSections(row.id);
    loadUnitPrices(row.id, unitPriceStart, unitPriceEnd);
    loadValuations(row.id);
    loadAllocations(row.id);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ PropertyID: row.id, ValueDate: today() }),
      });
      const json = await res.json();
      if (json.status === "Ok" && json.data) {
        const mapped = mapPropertyToForm(json.data);
        setSelectedProperty(mapped);
        setIsNew(false);
        setIsEditing(false);
        setSaveResult(null);
        setForm(mapped);
      }
    } catch (e) { console.error("❌ [Manage] PropertyView error:", e); }
  };

  const closeSearch = () => { setSearchOpen(false); setSearchInput(""); setSearchResults([]); };

  const handleSaveRef = useRef(handleSave);
  useEffect(() => { handleSaveRef.current = handleSave; }, [handleSave]);

  const onChange  = (key) => (e)   => setForm(f => ({ ...f, [key]: e.target.value }));
  const onSelect  = (key) => (val) => setForm(f => ({ ...f, [key]: val }));
  const onCheck   = (key) => (e)   => setForm(f => ({ ...f, [key]: e.target.checked }));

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
          <Button hint="Edit" disabled={!selectedProperty || isEditing}
            onClick={() => setIsEditing(true)}
            render={() => <FaEdit style={{ fontSize: 13, color: (!selectedProperty || isEditing) ? "#9ca3af" : "#374151" }} />} />
        </Item>
      </Toolbar>

      <Tabs forceRenderTabPanel defaultIndex={0}>
        <TabList>
          <Tab>Property Details</Tab>
          <Tab>Lettable Sections</Tab>
          <Tab>Unit Price</Tab>
          <Tab>Allocations</Tab>
          <Tab>Valuations</Tab>
        </TabList>

        {/* ── Tab 0: Property Details ── */}
        <TabPanel>
          <div style={{ overflowY: "auto", height: "calc(100vh - 195px)", paddingRight: 4 }}>

            {/* ── Basic Details ── */}
            <SectionHeader title="Basic Details" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 32px", padding: "0 4px" }}>
              {/* Left */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsFields name="Name"             value={form.name}        onInput={onChange("name")}        disabled={!isEditing} />
                <InLineOrderDetailsFields name="Description"      value={form.description} onInput={onChange("description")} disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="Property Type"  value={form.propertyType}  options={propertyTypeOptions}   onSelect={onSelect("propertyType")}  disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="Property Sector" value={form.sector}       options={propertySectorOptions} onSelect={onSelect("sector")}         disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="Property Manager" value={form.propertyManagerID} options={managerOptions} onSelect={onSelect("propertyManagerID")} disabled={!isEditing} />
                <InLineOrderDetailsFields name="Square Metres"    value={form.squareMetres} onInput={onChange("squareMetres")} type="number" disabled={!isEditing} />
                <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 8 }}>
                  <input type="checkbox" id="active" checked={!!form.active}
                    onChange={onCheck("active")} disabled={!isEditing} />
                  <label htmlFor="active" style={{ fontSize: 12, color: "#374151" }}>Active</label>
                </div>
              </div>
              {/* Right */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsFields name="Address"   value={form.address}  onInput={onChange("address")}  disabled={!isEditing} />
                <InLineOrderDetailsFields name=""          value={form.address2} onInput={onChange("address2")} disabled={!isEditing} />
                <InLineOrderDetailsFields name=""          value={form.address3} onInput={onChange("address3")} disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="City"    value={form.city}     options={cityOptions}    onSelect={onSelect("city")}    disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="Country" value={form.country}  options={countryOptions} onSelect={onSelect("country")} disabled={!isEditing} />
                <InLineOrderDetailsDropdown name="Currency" value={form.currencyID} options={currencyOptions} onSelect={onSelect("currencyID")} disabled={!isEditing} />
              </div>
            </div>

            {/* ── Title ── */}
            <SectionHeader title="Title" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 32px", padding: "0 4px" }}>
              {/* Left */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <InLineOrderDetailsFields name="Deed Number"      value={form.deedNumber}      onInput={onChange("deedNumber")}      disabled={!isEditing} />
                <InLineOrderDetailsFields name="Acquisition Date" value={form.acquisitionDate} onInput={onChange("acquisitionDate")} type="date" disabled={!isEditing} />
                <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 8 }}>
                  <input type="checkbox" id="subdivided" checked={!!form.subdivided}
                    onChange={onCheck("subdivided")} disabled={!isEditing} />
                  <label htmlFor="subdivided" style={{ fontSize: 12, color: "#374151" }}>Subdivided</label>
                </div>
                <div style={{ display: "flex", alignItems: "start", gap: 8, marginTop: 4 }}>
                  <label style={{ width: 128, fontSize: 12, color: "#374151", paddingTop: 4, flexShrink: 0 }}>Notes</label>
                  <textarea value={form.notes} onChange={onChange("notes")} disabled={!isEditing} rows={4}
                    style={{ flex: 1, fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, padding: "4px 8px", resize: "vertical", background: !isEditing ? "#f9fafb" : "#fff" }} />
                </div>
              </div>
              {/* Right */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {/* Read-only computed values */}
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 128, fontSize: 12, color: "#374151", flexShrink: 0 }}>Market Value</span>
                  <span style={{ flex: 1, textAlign: "right", fontSize: 12, padding: "5px 8px", border: "1px solid #e5e7eb", borderRadius: 4, background: "#f9fafb" }}>{f2(form.marketValue)}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 128, fontSize: 12, color: "#374151", flexShrink: 0 }}>Book Value</span>
                  <span style={{ flex: 1, textAlign: "right", fontSize: 12, padding: "5px 8px", border: "1px solid #e5e7eb", borderRadius: 4, background: "#f9fafb" }}>{f2(form.bookValue)}</span>
                </div>
                <InLineOrderDetailsFields name="Number of Units" value={form.numberOfUnits} onInput={onChange("numberOfUnits")} type="number" disabled={!isEditing} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 128, fontSize: 12, color: "#374151", flexShrink: 0 }}>Initial Unit Price</span>
                  <span style={{ flex: 1, textAlign: "right", fontSize: 12, fontWeight: 700, padding: "5px 8px" }}>{f2(form.initialUnitPrice)}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 128, fontSize: 12, color: "#374151", flexShrink: 0 }}>Current Unit Price</span>
                  <span style={{ flex: 1, textAlign: "right", fontSize: 12, fontWeight: 700, padding: "5px 8px" }}>{f2(form.currentUnitPrice)}</span>
                </div>
              </div>
            </div>

            {/* ── Mortgage ── */}
            <SectionHeader title="Mortgage" />
            <div style={{ padding: "0 4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, paddingLeft: 8 }}>
                <input type="checkbox" id="mortgageSecured" checked={!!form.mortgageSecured}
                  onChange={onCheck("mortgageSecured")} disabled={!isEditing} />
                <label htmlFor="mortgageSecured" style={{ fontSize: 12, color: "#374151" }}>Mortgage Secured</label>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 32px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <InLineOrderDetailsFields name="Mortgage Provider" value={form.mortgageProvider} onInput={onChange("mortgageProvider")} disabled={!isEditing} />
                  <InLineOrderDetailsFields name="Mortgage Value"    value={form.mortgageValue}    onInput={onChange("mortgageValue")}    type="number" disabled={!isEditing} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <InLineOrderDetailsFields name="Interest Rate" value={form.interestRate} onInput={onChange("interestRate")} type="number" disabled={!isEditing} />
                  <InLineOrderDetailsFields name="Premium"       value={form.premium}       onInput={onChange("premium")}       type="number" disabled={!isEditing} />
                </div>
              </div>
            </div>

            {saveResult && (
              <div style={{ margin: "10px 4px 0", padding: "6px 12px", borderRadius: 4, fontSize: 12,
                background: saveResult.status === "Ok" ? "#d1fae5" : "#fee2e2",
                color:      saveResult.status === "Ok" ? "#065f46" : "#991b1b" }}>
                {saveResult.status === "Ok" ? "Saved successfully." : saveResult.message}
              </div>
            )}
          </div>
        </TabPanel>

        {/* ── Tab 1: Lettable Sections ── */}
        <TabPanel>
          <div style={{ padding: "0 4px" }}>
            {/* Property Summary */}
            <div style={{ background: "#e5e7eb", padding: "4px 10px", marginBottom: 6, fontWeight: 700, fontSize: 12, color: "#111827", borderBottom: "1px solid #d1d5db" }}>
              Property Summary
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 32px", padding: "2px 4px 8px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Name</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.name}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Description</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.description}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Type</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyTypeName}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Manager</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyManagerName}</span>
                </div>
              </div>
            </div>
            <hr style={{ borderColor: "#e5e7eb", margin: "0 0 4px" }} />

            <Toolbar>
              <Item location="before">
                <Button hint="New" onClick={handleLettableSectionNew}
                  render={() => <FaFile style={{ fontSize: 13, color: "#374151" }} />} />
              </Item>
              <Item location="before">
                <Button hint="Edit" disabled={!selectedLettableSection} onClick={handleLettableSectionEdit}
                  render={() => <FaEdit style={{ fontSize: 13, color: selectedLettableSection ? "#374151" : "#9ca3af" }} />} />
              </Item>
            </Toolbar>

            <DataGrid
              ref={lettableSectionGridRef}
              id="lettableSectionGrid"
              dataSource={lettableSections}
              showBorders={false}
              hoverStateEnabled
              noDataText={loadingLettableSections ? "Loading…" : "No lettable sections — select a property first"}
              height={290}
              allowColumnReordering
              rowAlternationEnabled
              onRowClick={onLettableSectionRowClick}
              onContextMenuPreparing={onLettableSectionContextMenuPreparing}
            >
              <Selection mode="single" />
              <GroupPanel visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column dataField="floor"        caption="Floor"         width={70} />
              <Column dataField="description"  caption="Description" />
              <Column dataField="tenant"       caption="Tenant" />
              <Column dataField="squareMetres" caption="Square Metres" width={110} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="occupied"     caption="Occupied"      width={80}  dataType="boolean" />
              <Column dataField="creationDate" caption="Creation Date" width={110} dataType="date" />
            </DataGrid>

            <ContextMenu
              ref={lettableSectionMenuRef}
              target="#lettableSectionGrid"
              dataSource={lettableSectionMenuItems}
              showEvent="none"
              hideOnOutsideClick
            />
          </div>
        </TabPanel>

        {/* ── Tab 2: Unit Price ── */}
        <TabPanel>
          <div style={{ padding: "0 4px" }}>
            {/* Property Summary */}
            <div style={{ background: "#e5e7eb", padding: "4px 10px", marginBottom: 6, fontWeight: 700, fontSize: 12, color: "#111827", borderBottom: "1px solid #d1d5db" }}>
              Property Summary
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 32px", padding: "2px 4px 8px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Name</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.name}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Description</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.description}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Type</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyTypeName}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Manager</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyManagerName}</span>
                </div>
              </div>
            </div>

            {/* Dates section */}
            <div style={{ background: "#e5e7eb", padding: "4px 10px", margin: "4px 0 6px", fontWeight: 700, fontSize: 12, color: "#111827", borderTop: "1px solid #d1d5db", borderBottom: "1px solid #d1d5db" }}>
              Dates
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "0 4px 10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "#374151", width: 65, flexShrink: 0 }}>Start Date</span>
                <input type="date" value={unitPriceStart} onChange={e => setUnitPriceStart(e.target.value)}
                  style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: "3px 6px", fontSize: 12, height: 30 }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "#374151", width: 55, flexShrink: 0 }}>End Date</span>
                <input type="date" value={unitPriceEnd} onChange={e => setUnitPriceEnd(e.target.value)}
                  style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: "3px 6px", fontSize: 12, height: 30 }} />
              </div>
            </div>
            <hr style={{ borderColor: "#e5e7eb", margin: "0 0 4px" }} />

            <Toolbar>
              <Item location="before">
                <Button hint="Unit Pricing" onClick={handleUnitPricing}
                  render={() => <FaDollarSign style={{ fontSize: 13, color: "#374151" }} />} />
              </Item>
              <Item location="before">
                <Button hint="Undo Unit Pricing" disabled={!selectedUnitPrice} onClick={handleUndoUnitPricing}
                  render={() => <FaUndo style={{ fontSize: 13, color: selectedUnitPrice ? "#374151" : "#9ca3af" }} />} />
              </Item>
            </Toolbar>

            <DataGrid
              ref={unitPriceGridRef}
              id="unitPriceGrid"
              dataSource={unitPrices}
              showBorders={false}
              hoverStateEnabled
              noDataText={loadingUnitPrices ? "Loading…" : "No unit price history — select a property first"}
              height={250}
              rowAlternationEnabled
              onRowClick={onUnitPriceRowClick}
              onContextMenuPreparing={onUnitPriceContextMenuPreparing}
            >
              <Selection mode="single" />
              <GroupPanel visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column dataField="date"      caption="Date"       dataType="date"   width={110} />
              <Column dataField="unitPrice" caption="Unit Price" dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
              <Column dataField="valuation" caption="Valuation"  dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
            </DataGrid>

            <ContextMenu
              ref={unitPriceMenuRef}
              target="#unitPriceGrid"
              dataSource={unitPriceMenuItems}
              showEvent="none"
              hideOnOutsideClick
            />
          </div>
        </TabPanel>

        {/* ── Tab 3: Allocations ── */}
        <TabPanel>
          <div style={{ padding: "0 4px" }}>
            {/* Property Summary */}
            <div style={{ background: "#e5e7eb", padding: "4px 10px", marginBottom: 6, fontWeight: 700, fontSize: 12, color: "#111827", borderBottom: "1px solid #d1d5db" }}>
              Property Summary
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 32px", padding: "2px 4px 8px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Name</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.name}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Description</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.description}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Type</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyTypeName}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Manager</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyManagerName}</span>
                </div>
              </div>
            </div>
            <hr style={{ borderColor: "#e5e7eb", margin: "0 0 8px" }} />

            <DataGrid
              dataSource={allocations}
              showBorders={false}
              hoverStateEnabled
              noDataText={loadingAllocations ? "Loading…" : "No allocations — select a property first"}
              height={340}
              rowAlternationEnabled
            >
              <Selection mode="single" />
              <GroupPanel visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column dataField="name"                caption="Name" />
              <Column dataField="clientNo"            caption="Client No"            width={90} />
              <Column dataField="accountNo"           caption="Account No"           width={120} />
              <Column dataField="accountTypeName"     caption="Account Type"         width={120} />
              <Column dataField="unitBalance"         caption="Unit Balance"         width={110} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
              <Column dataField="currentValue"        caption="Current Value"        width={130} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="percentageOwnership" caption="% Ownership"          width={110} dataType="number" format={{ type: "fixedPoint", precision: 4 }} />
            </DataGrid>
          </div>
        </TabPanel>

        {/* ── Tab 4: Valuations ── */}
        <TabPanel>
          <div style={{ padding: "0 4px" }}>
            {/* Property Summary */}
            <div style={{ background: "#e5e7eb", padding: "4px 10px", marginBottom: 6, fontWeight: 700, fontSize: 12, color: "#111827", borderBottom: "1px solid #d1d5db" }}>
              Property Summary
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 32px", padding: "2px 4px 8px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Name</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.name}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 90, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Description</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{form.description}</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Type</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyTypeName}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ width: 110, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Manager</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{propertyManagerName}</span>
                </div>
              </div>
            </div>
            <hr style={{ borderColor: "#e5e7eb", margin: "0 0 4px" }} />

            <Toolbar>
              <Item location="before">
                <Button hint="New" onClick={handleValuationNew}
                  render={() => <FaFile style={{ fontSize: 13, color: "#374151" }} />} />
              </Item>
              <Item location="before">
                <Button hint="Edit" disabled={!selectedValuation} onClick={handleValuationEdit}
                  render={() => <FaEdit style={{ fontSize: 13, color: selectedValuation ? "#374151" : "#9ca3af" }} />} />
              </Item>
              <Item location="before">
                <Button
                  hint={isValConfirmed ? "Unconfirm" : "Confirm"}
                  disabled={!selectedValuation}
                  onClick={handleValuationConfirmToggle}
                  render={() => <FaCheck style={{ fontSize: 13, color: !selectedValuation ? "#9ca3af" : isValConfirmed ? "#16a34a" : "#374151" }} />}
                />
              </Item>
              <Item location="before">
                <Button
                  hint={isValRejected ? "Unreject" : "Reject"}
                  disabled={!selectedValuation}
                  onClick={handleValuationRejectToggle}
                  render={() => <FaBan style={{ fontSize: 13, color: !selectedValuation ? "#9ca3af" : isValRejected ? "#dc2626" : "#374151" }} />}
                />
              </Item>
            </Toolbar>

            <DataGrid
              ref={valGridRef}
              id="valuationGrid"
              dataSource={valuations}
              showBorders={false}
              hoverStateEnabled
              noDataText={loadingValuations ? "Loading…" : "No valuations — select a property first"}
              height={300}
              rowAlternationEnabled
              onRowClick={onValuationRowClick}
              onContextMenuPreparing={onValuationContextMenuPreparing}
            >
              <Selection mode="single" />
              <GroupPanel visible />
              <Scrolling mode="virtual" />
              <Paging enabled={false} />
              <Column caption="Status" width={70} alignment="center" cellRender={ValuationStatusCell} />
              <Column dataField="valuationDate"          caption="Date"                   dataType="date"   width={100} />
              <Column dataField="evaluator"             caption="Evaluator" />
              <Column dataField="value"                 caption="Value"                  dataType="number" width={120} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="valuationFees"         caption="Valuation Fees"         dataType="number" width={120} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="previousValue"         caption="Previous Value"         dataType="number" width={120} format={{ type: "fixedPoint", precision: 2 }} />
              <Column dataField="previousValuationDate" caption="Previous Valuation Date" dataType="date"  width={150} />
              <Column dataField="creationDate"          caption="Creation Date"          dataType="date"   width={110} />
              <Column dataField="userName"              caption="User Name"              width={120} />
            </DataGrid>

          </div>
        </TabPanel>
      </Tabs>

      {/* ── Property Search Modal ── */}
      <Modal
        isOpen={searchOpen}
        onRequestClose={closeSearch}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaSearch /> Property Search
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
                placeholder="Search by property name…"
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
            <Column dataField="id"               caption="ID"          width={60} />
            <Column dataField="name"             caption="Name" />
            <Column dataField="propertyTypeName" caption="Type"        width={120} />
            <Column dataField="sectorName"       caption="Sector"      width={120} />
            <Column dataField="currencyID"       caption="CCY"         width={60} />
            <Column dataField="active"           caption="Active"      width={60} />
          </DataGrid>
        </div>
      </Modal>

      {/* ── Unit Pricing Modal ── */}
      <Modal
        isOpen={unitPricingModalOpen}
        onRequestClose={() => setUnitPricingModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">Unit Pricing</h2>
          <button className="modal-close-btn" onClick={() => setUnitPricingModalOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body" style={{ padding: "0 0 16px" }}>
          {/* Property Details section */}
          <SectionHeader title="Property Details" />
          <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "4px 20px 8px" }}>
            {[
              ["Name",             form.name],
              ["Description",      form.description],
              ["Property Type",    propertyTypeName],
              ["Property Manager", propertyManagerName],
              ["Units",            f2(form.numberOfUnits)],
            ].map(([label, value]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</span>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Allocation Details section */}
          <SectionHeader title="Allocation Details" />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "4px 20px 16px" }}>
            {/* Value Date */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Value Date</span>
              <input type="date" value={unitPricingValueDate}
                onChange={e => setUnitPricingValueDate(e.target.value)}
                style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: "3px 8px", fontSize: 12, height: 30, width: 160 }} />
            </div>
            {/* Property Value — read-only */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Property Value</span>
              <span style={{ fontSize: 12, minWidth: 140, textAlign: "right", padding: "3px 0" }}>{f2(form.marketValue)}</span>
            </div>
            {/* Units Value — editable */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 120, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Units Value</span>
              <input type="number" value={unitPricingUnitsValue}
                onChange={e => setUnitPricingUnitsValue(e.target.value)}
                step="0.000001"
                style={{ border: "1px solid #d1d5db", borderRadius: 4, padding: "3px 8px", fontSize: 12, height: 30, width: 160 }} />
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "0 20px" }}>
            <button onClick={() => setUnitPricingModalOpen(false)}
              style={{ padding: "6px 20px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#f9fafb" }}>
              Cancel
            </button>
            <button onClick={handleSaveUnitPricing} disabled={unitPricingSaving}
              style={{ padding: "6px 20px", fontSize: 12, border: "none", borderRadius: 4, cursor: "pointer", background: "#2563eb", color: "#fff", opacity: unitPricingSaving ? 0.6 : 1 }}>
              {unitPricingSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Valuation New / Edit Modal ── */}
      <Modal
        isOpen={valModalOpen}
        onRequestClose={() => setValModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            {valModalIsNew ? "New Valuation" : "Edit Valuation"}
          </h2>
          <button className="modal-close-btn" onClick={() => setValModalOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 10, padding: "16px 20px" }}>
          <InLineOrderDetailsDropdown
            name="Evaluator"
            value={valForm.evaluatorID}
            options={evaluatorOptions}
            onSelect={val => setValForm(f => ({ ...f, evaluatorID: val }))}
          />
          <InLineOrderDetailsFields
            name="Valuation Date"
            value={valForm.valuationDate}
            onInput={e => setValForm(f => ({ ...f, valuationDate: e.target.value }))}
            type="date"
          />
          <InLineOrderDetailsFields
            name="Value"
            value={valForm.value}
            onInput={e => setValForm(f => ({ ...f, value: e.target.value }))}
            type="number"
          />
          <InLineOrderDetailsFields
            name="Fees"
            value={valForm.fees}
            onInput={e => setValForm(f => ({ ...f, fees: e.target.value }))}
            type="number"
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
            <button onClick={() => setValModalOpen(false)}
              style={{ padding: "6px 16px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#f9fafb" }}>
              Cancel
            </button>
            <button onClick={handleSaveValuation} disabled={valSaving}
              style={{ padding: "6px 16px", fontSize: 12, border: "none", borderRadius: 4, cursor: "pointer", background: "#2563eb", color: "#fff", opacity: valSaving ? 0.6 : 1 }}>
              {valSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Lettable Section New / Edit Modal ── */}
      <Modal
        isOpen={lsModalOpen}
        onRequestClose={() => setLsModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            {lsModalIsNew ? "New Lettable Section" : "Edit Lettable Section"}
          </h2>
          <button className="modal-close-btn" onClick={() => setLsModalOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 10, padding: "16px 20px" }}>
          <InLineOrderDetailsFields
            name="Floor"
            value={lsForm.floor}
            onInput={e => setLsForm(f => ({ ...f, floor: e.target.value }))}
            type="number"
          />
          <InLineOrderDetailsFields
            name="Description"
            value={lsForm.description}
            onInput={e => setLsForm(f => ({ ...f, description: e.target.value }))}
          />
          <InLineOrderDetailsFields
            name="Square Metres"
            value={lsForm.squareMetres}
            onInput={e => setLsForm(f => ({ ...f, squareMetres: e.target.value }))}
            type="number"
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
            <button onClick={() => setLsModalOpen(false)}
              style={{ padding: "6px 16px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", background: "#f9fafb" }}>
              Cancel
            </button>
            <button onClick={handleLsSave} disabled={lsSaving}
              style={{ padding: "6px 16px", fontSize: 12, border: "none", borderRadius: 4, cursor: "pointer", background: "#2563eb", color: "#fff", opacity: lsSaving ? 0.6 : 1 }}>
              {lsSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
