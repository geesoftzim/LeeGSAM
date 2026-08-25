"use client";
import { Button as ShadcnButton } from "@/components/ui/button"
import { useState, useMemo, useEffect,useRef  } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import Toolbar, { Item } from "devextreme-react/toolbar";
import { Button } from "devextreme-react/button";
import { FaEdit, FaSave } from "react-icons/fa";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import AccountModal from "./AccountModal";
import ContactModal from "./ContactModal";

import CompanyAccountListListGrid from "./CompanyAccountListListGrid";
import BankAccountListGrid from "./BankAccountListGrid";
import BranchAccountListGrid from "./BranchAccountListGrid";
import SystemParametersGrid from "./SystemParametersGrid";
import DirectorsListGrid from "./DirectorsListGrid";
import HolidaysListGrid from "./HolidaysListGrid";
import SplitPane from "react-split-pane";

import {
  DataGrid, Column, FilterRow, SearchPanel,
  Paging, Scrolling, Selection,
  Toolbar as GridToolbar, Item as GridItem,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";

const CATEGORIES = [
  { key: "AccountType",            label: "Account Types",
    columns: [
      { dataField: "name", caption: "Name", minWidth: 200 },
    ],
    detailFields: {
      textFields: [
        { field: "name", label: "Type" },
      ],
      checkboxGrid: [
        [{ field: "requiresCustodialGroup", label: "Requires Custodial Group" }],
        [{ field: "utFundSpecific",         label: "Unit Trust Fund Specific" }],
      ],
    },
  },
  { key: "AgentArea",              label: "Agent Areas",
    columns: [
      { dataField: "name",   caption: "Name",    minWidth: 180 },
      { dataField: "areaNo", caption: "Area No.", width: 100 },
    ],
    detailFields: [
      { field: "name",   label: "Name" },
      { field: "areaNo", label: "Area No." },
    ],
  },
  { key: "AgentTeam",              label: "Agent Teams",
    columns: [
      { dataField: "name",         caption: "Name",     minWidth: 180 },
      { dataField: "teamNo",       caption: "Team No",  width: 100 },
      { dataField: "districtName", caption: "District", minWidth: 160 },
    ],
    detailFields: [
      { field: "name",         label: "Name" },
      { field: "teamNo",       label: "Team No" },
      { field: "districtName", label: "District" },
    ],
    formFields: [
      { field: "name",       label: "Name",        inputType: "text" },
      { field: "teamNo",     label: "Team No",     inputType: "text" },
      { field: "districtID", label: "District ID", inputType: "number" },
    ],
  },
  { key: "OtherAssetType",         label: "Alternative Asset Types" },
  { key: "BankAccountType",        label: "Bank Account Types" },
  { key: "City",                   label: "Cities",
    columns: [
      { dataField: "name",        caption: "Name",         minWidth: 180 },
      { dataField: "countryName", caption: "Country Name", minWidth: 150 },
    ],
    detailFields: [
      { field: "name",        label: "Name" },
      { field: "countryName", label: "Country" },
    ],
    formFields: [
      { field: "name",      label: "Name",    inputType: "text" },
      { field: "countryID", label: "Country", inputType: "select", optionsSource: "Country" },
    ],
  },
  { key: "ClientGroup",            label: "Client Groups",
    detailFields: [{ field: "name", label: "Name" }],
  },
  { key: "CounterpartyType",       label: "Client Types",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "ContactType",            label: "Contact Types",
    columns: [
      { dataField: "name",          caption: "Name",           minWidth: 200 },
      { dataField: "allowMultiple", caption: "Allow Multiple", dataType: "boolean", width: 120 },
    ],
    detailFields: {
      textFields: [
        { field: "name", label: "Type" },
      ],
      checkboxGrid: [
        [{ field: "allowMultiple", label: "Allow Multiple" }],
      ],
    },
  },
  { key: "CounterIndustryType",    label: "Counter Sectors",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "Country",                label: "Countries",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "CustodialGroup",         label: "Custodial Groups",
    detailFields: [{ field: "name", label: "Name" }],
  },
  { key: "ElectronicPaymentSetup", label: "E-Payment Setup",
    columns: [
      { dataField: "name",                caption: "Name",             minWidth: 180 },
      { dataField: "transactionTypeName", caption: "Transaction Type", minWidth: 160 },
      { dataField: "paymentTypeName",     caption: "Payment Type",     minWidth: 150 },
    ],
    detailFields: [
      { field: "name",                label: "Name" },
      { field: "transactionTypeName", label: "Transaction Type" },
      { field: "paymentTypeName",     label: "Payment Type" },
      { field: "narration",           label: "Narration" },
      { field: "clientNarration",     label: "Client Narration" },
    ],
    formFields: [
      { field: "name",            label: "Name",             inputType: "text" },
      { field: "transactionType", label: "Transaction Type", inputType: "select", optionsSource: "TransactionType" },
      { field: "paymentType",     label: "Payment Type",     inputType: "select", optionsSource: "PaymentType" },
      { field: "narration",       label: "Narration",        inputType: "text" },
      { field: "clientNarration", label: "Client Narration", inputType: "text" },
    ],
  },
  { key: "FundAdmin",              label: "Fund Administrators" },
  { key: "IdentificationType",     label: "Identification Types",
    columns: [
      { dataField: "name",      caption: "Name",      minWidth: 200 },
      { dataField: "corporate", caption: "Corporate", dataType: "boolean", width: 100 },
      { dataField: "mask",      caption: "Mask",      minWidth: 150 },
    ],
    detailFields: {
      textFields: [
        { field: "name", label: "Name" },
        { field: "mask", label: "Mask" },
      ],
      checkboxGrid: [
        [{ field: "corporate", label: "Corporate" }],
      ],
    },
  },
  { key: "Sector",                 label: "Industries",
    detailFields: [{ field: "name", label: "Name" }],
  },
  { key: "InstrumentType",         label: "Instrument Types",
    columns: [
      { dataField: "name",         caption: "Name",             minWidth: 200 },
      { dataField: "exposureName", caption: "Default Exposure", minWidth: 160 },
      { dataField: "prescribable", caption: "Prescribed",       dataType: "boolean", width: 100 },
    ],
    detailFields: {
      textFields: [
        { field: "name",         label: "Name" },
        { field: "exposureName", label: "Default Exposure" },
      ],
      checkboxGrid: [
        [{ field: "prescribable", label: "Prescribable" }, { field: "tradeable", label: "Tradeable" }],
        [{ field: "useInitialAccruedInterest", label: "Use Initial Accrued Interest" }],
      ],
    },
  },
  { key: "InterestGroup",          label: "Interest Groups",
    columns: [
      { dataField: "name",                   caption: "Name",                     minWidth: 200 },
      { dataField: "minimumInterestBalance", caption: "Minimum Interest Balance", dataType: "number", format: { type: "fixedPoint", precision: 2 }, width: 200 },
    ],
    detailFields: [
      { field: "name",                   label: "Name" },
      { field: "minimumInterestBalance", label: "Minimum Balance", format: "number" },
    ],
  },
  { key: "KYCDocumentType",        label: "KYC Document Types",
    columns: [
      { dataField: "name",      caption: "Name",      minWidth: 280 },
      { dataField: "corporate", caption: "Corporate", dataType: "boolean", width: 100 },
      { dataField: "mandatory", caption: "Mandatory", dataType: "boolean", width: 100 },
    ],
    detailFields: {
      textFields: [{ field: "name", label: "Document Name" }],
      checkboxGrid: [
        [{ field: "corporate", label: "Corporate" }, { field: "mandatory", label: "Mandatory" }],
      ],
    },
  },
  { key: "PaymentType",            label: "Payment Types",
    columns: [
      { dataField: "name",        caption: "Name",         minWidth: 180 },
      { dataField: "moneyMarket", caption: "Money Market", dataType: "boolean", width: 110 },
      { dataField: "unitTrusts",  caption: "Unit Trusts",  dataType: "boolean", width: 100 },
      { dataField: "equities",    caption: "Equities",     dataType: "boolean", width: 90 },
      { dataField: "receipt",     caption: "Receipt",      dataType: "boolean", width: 85 },
      { dataField: "property",    caption: "Property",     dataType: "boolean", width: 85 },
    ],
    detailFields: {
      left: [
        { field: "name",             label: "Name" },
        { field: "valueDays",        label: "Value Days", format: "number" },
        { field: "charge",           label: "Charge",   format: "decimal" },
        { field: "percentageCharge", label: "% Charge", format: "decimal" },
        { field: "minimumCharge",    label: "Minimum",  format: "decimal" },
        { field: "maximumCharge",    label: "Maximum",  format: "decimal" },
      ],
      right: [
        { field: "payable",     label: "Payable" },
        { field: "moneyMarket", label: "Money Market" },
        { field: "equities",    label: "Equities" },
        { field: "unitTrusts",  label: "Unit Trusts" },
        { field: "property",    label: "Property" },
      ],
      bottomLeft: [
        { field: "receipt", label: "Receipt" },
        { field: "payment", label: "Payment" },
      ],
    },
  },
  { key: "PropertyType",           label: "Property Types" },
  { key: "RejectionReasonType",    label: "Rejection Reasons",
    columns: [
      { dataField: "reason", caption: "Reason", minWidth: 200 },
    ],
    detailFields: [
      { field: "reason", label: "Reason" },
    ],
  },
  { key: "SafeCustodyType",         label: "Safe Custody Types",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "SalutationType",         label: "Salutation Types",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "ScripCategory",          label: "Scrip Categories",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "ScripDischargeType",     label: "Scrip Discharge Types",
    columns: [
      { dataField: "name",   caption: "Name",   minWidth: 200 },
      { dataField: "system", caption: "System", dataType: "boolean", width: 90 },
    ],
    detailFields: {
      textFields: [{ field: "name", label: "Name" }],
      checkboxGrid: [[{ field: "system", label: "System" }]],
    },
  },
  { key: "ShareTransferSecretary", label: "Share Transfer Secretaries",
    columns: [
      { dataField: "name",         caption: "Name",    minWidth: 220 },
      { dataField: "phoneNo",      caption: "Phone",   minWidth: 130 },
      { dataField: "emailAddress", caption: "Email",   minWidth: 200 },
      { dataField: "clientNo",     caption: "Client No", minWidth: 100 },
      { dataField: "active",       caption: "Active",  dataType: "boolean", width: 80 },
    ],
    formFields: [
      { field: "name",              label: "Name",              inputType: "text" },
      { field: "phoneNo",           label: "Phone 1",           inputType: "text" },
      { field: "phoneNo2",          label: "Phone 2",           inputType: "text" },
      { field: "phoneNo3",          label: "Phone 3",           inputType: "text" },
      { field: "faxNo",             label: "Fax",               inputType: "text" },
      { field: "emailAddress",      label: "Email",             inputType: "text" },
      { field: "clientNo",          label: "Client No",         inputType: "text" },
      { field: "licenceNo",         label: "Licence No",        inputType: "text" },
      { field: "vatRegistrationNo", label: "VAT Reg No",        inputType: "text" },
      { field: "physicalAddress",   label: "Physical Addr 1",   inputType: "text" },
      { field: "physicalAddress2",  label: "Physical Addr 2",   inputType: "text" },
      { field: "physicalAddress3",  label: "Physical Addr 3",   inputType: "text" },
      { field: "physicalCity",      label: "Physical City ID",  inputType: "number" },
      { field: "physicalCountry",   label: "Physical Country ID", inputType: "number" },
      { field: "postalAddress",     label: "Postal Addr 1",     inputType: "text" },
      { field: "postalAddress2",    label: "Postal Addr 2",     inputType: "text" },
      { field: "postalAddress3",    label: "Postal Addr 3",     inputType: "text" },
      { field: "postalCity",        label: "Postal City ID",    inputType: "number" },
      { field: "postalCountry",     label: "Postal Country ID", inputType: "number" },
      { field: "active",            label: "Active",            inputType: "checkbox" },
    ],
  },
  { key: "StorageLocation",        label: "Storage Locations",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "TransactionFeeType",     label: "Transaction Fee Types",
    detailFields: [
      { field: "name", label: "Name" },
    ],
  },
  { key: "TransactionType",        label: "Transaction Types",
    columns: [
      { dataField: "name", caption: "Name", minWidth: 200 },
      { dataField: "code", caption: "Code", width: 120 },
    ],
    detailFields: {
      textFields: [
        { field: "name", label: "Name" },
        { field: "code", label: "Code" },
      ],
      checkboxGrid: [
        [
          { field: "shares",           label: "Shares" },
          { field: "unitTrust",        label: "Unit Trust" },
          { field: "fixture",          label: "Fixture" },
        ],
        [
          { field: "buy",              label: "Buy" },
          { field: "trading",          label: "Trading" },
          { field: "call",             label: "Call" },
        ],
        [
          { field: "property",         label: "Property" },
          { field: "allowOnStatement", label: "Show On Statement" },
        ],
      ],
    },
  },
  { key: "EQTradingMarket",        label: "Trading Markets",
    detailFields: [{ field: "name", label: "Name" }],
  },
];

const EMPTY = {
  counterpartyName:"",vatRegNo:"",customisationPostfix:"",bpNo:"",
  clientNo:"",licenseNo:"",code:"",isBank:false,active:false,
  dimensionName1:"",dimensionName2:"",dimensionName3:"",dimensionName4:"",dimensionName5:"",
  bankName:"",branchId:0,branchCode:"",accountType:0,accountNo:"",
  phoneNo:"",phoneNo2:"",mobileNo:"",faxNo:"",emailAddress:"",
  physicalAddress1:"",physicalAddress2:"",physicalAddress3:"",physicalCity:0,physicalCountry:0,
  postalAddress1:"",postalAddress2:"",postalAddress3:"",postalCity:0,postalCountry:0,
  creditLimit:"",debitLimit:"",dealLimit:"",actualDebitLimit:"",actualCreditLimit:"",
  creditLimitPct:"",debitLimitPct:"",bookSizePct:"",
  counterpartyID:0,
  // Defaults tab
  identificationType:      0,
  defaultCounterpartyType: 0,
  defaultCity:             0,
  defaultCountry:          0,
  defaultCurrency:         0,
  scripLocation:           0,
  statementPeriod:         0,
  brokerNotePaymentType:   0,
};

const Application = () => {
  const [form, setForm] = useState(EMPTY);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCat, setSelectedCat]     = useState(null);
  const [extraTypes, setExtraTypes]       = useState({});
  const [catLoading, setCatLoading]       = useState(false);
  const [selectedTypeRow, setSelectedTypeRow] = useState(null);
  const [typeFormMode, setTypeFormMode]       = useState(null); // null | 'new' | 'edit'
  const [typeFormData, setTypeFormData]       = useState({});
  const [typeFormSaving, setTypeFormSaving]   = useState(false);
  const [typeFormError, setTypeFormError]     = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showAccountModal, setShowAccountModal]   = useState(false);
  const [showContactModal, setShowContactModal]   = useState(false);
  const [showSearchModal,  setShowSearchModal]    = useState(false);

  const formRef    = useRef(form);
  const activeTabRef = useRef(0);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  // ── Contacts list ──────────────────────────────────────────────────────────
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [branchCount, setBranchCount] = useState(0);
  const [bankAccountCount, setBankAccountCount] = useState(0);
  const [systemAccountCount, setSystemAccountCount] = useState(0);
  const [selectedBranch,   setSelectedBranch]   = useState(null);
  const [selectedBank,     setSelectedBank]     = useState(null);
  const [selectedDirector, setSelectedDirector] = useState(null);
  const [selectedHoliday,  setSelectedHoliday]  = useState(null);

  // ── Reporting Details ──────────────────────────────────────────────────────
  const [reportAddress, setReportAddress]   = useState("");
  const [reportFooter, setReportFooter]     = useState("");
  const [centerLogo, setCenterLogo]         = useState(false);
  const [isSavingDefaults, setIsSavingDefaults] = useState(false);

  // ── CompanyView prefill ────────────────────────────────────────────────────
  useEffect(() => {
    const fetchCompanyView = async () => {
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.COMPANY_VIEW), {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({}),
        });
        const json = await res.json();
        const d    = json?.data?.[0];
        if (!d) return;

        setForm((p) => ({
          ...p,
          counterpartyID:       d.id                    || 0,
          counterpartyName:     d.name                  || "",
          vatRegNo:             d.vatRegistrationNo      || "",
          customisationPostfix: d.postFix               || "",
          bpNo:                 d.bpNumber              || "",
          phoneNo:              d.phoneNo               || "",
          phoneNo2:             d.phoneNo2              || "",
          mobileNo:             d.phoneNo3              || "",
          faxNo:                d.faxNo                 || "",
          emailAddress:         d.emailAddress          || "",
          physicalAddress1:     d.physicalAddress       || "",
          physicalAddress2:     d.physicalAddress2      || "",
          physicalAddress3:     d.physicalAddress3      || "",
          physicalCity:         d.physicalCity          || 0,
          physicalCountry:      d.physicalCountry       || 0,
          postalAddress1:       d.postalAddress         || "",
          postalAddress2:       d.postalAddress2        || "",
          postalAddress3:       d.postalAddress3        || "",
          postalCity:           d.postalCity            || 0,
          postalCountry:        d.postalCountry         || 0,
          dimensionName1:       d.dimensionName         || "",
          dimensionName2:       d.dimension2Name        || "",
          dimensionName3:       d.dimension3Name        || "",
          dimensionName4:       d.dimension4Name        || "",
          dimensionName5:       d.dimension5Name        || "",
        }));

        setReportAddress(d.reportAddress  || "");
        setReportFooter(d.letterFooter    || "");
        setCenterLogo(d.centerLogo        ?? false);
      } catch (e) {
        console.error("CompanyView fetch failed:", e);
      }
    };
    fetchCompanyView();
  }, []); // eslint-disable-line

  const BACKEND_KEYS = new Set([
    "InterestGroup", "ScripCategory", "ScripDischargeType", "StorageLocation",
    "PropertyType", "TransactionFeeType", "KYCDocumentType", "FundAdmin", "ElectronicPaymentSetup",
    "PaymentType", "TransactionType", "SafeCustodyType", "RejectionReasonType", "City", "ContactType", "AgentTeam", "AccountType", "AgentArea",
    "ClientGroup", "CounterpartyType", "CounterIndustryType",
    "Country", "CustodialGroup", "IdentificationType", "Sector", "InstrumentType",
    "SalutationType", "ShareTransferSecretary", "EQTradingMarket",
  ]);

  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.DEFAULTS), {
          method: "GET", headers: { "Content-Type": "application/json" },
        });
        const json = await res.json();
        const rows = json?.data ?? [];
        const byId = {};
        rows.forEach((r) => { byId[r.id] = r.numericValue; });
        setForm((p) => ({
          ...p,
          identificationType:      byId[1] ?? p.identificationType,
          defaultCounterpartyType: byId[2] ?? p.defaultCounterpartyType,
          brokerNotePaymentType:   byId[3] ?? p.brokerNotePaymentType,
          defaultCity:             byId[4] ?? p.defaultCity,
          defaultCountry:          byId[5] ?? p.defaultCountry,
          defaultCurrency:         byId[6] ?? p.defaultCurrency,
          scripLocation:           byId[7] ?? p.scripLocation,
          statementPeriod:         byId[8] ?? p.statementPeriod,
        }));
      } catch (e) {
        console.error("Defaults fetch error:", e);
      }
    };
    fetchDefaults();
  }, []); // eslint-disable-line

  useEffect(() => { fetchContacts(form.counterpartyID); }, [form.counterpartyID]); // eslint-disable-line

  const fetchContacts = async (cpID) => {
    if (!cpID) return;
    setContactsLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.COUNTERPARTY_CONTACT_LIST), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ clientID: 0, counterpartyID: cpID, stockBrokerID: 0, custodianID: 0, transferSecretaryID: 0 }),
      });
      const json = await res.json();
      setContacts(json?.data || []);
    } catch (e) {
      console.error("Contact list fetch failed:", e);
    } finally {
      setContactsLoading(false);
    }
  };

  // ── Country / City (from persisted clientparams) ─────────────────────────
  const params        = useSelector((s) => s.clientparams?.data);
  const countryOptions = useMemo(
    () => (params?.Country || []).map((x) => ({ label: x.name, value: x.id })),
    [params]
  );

  const cityRawData = useMemo(() => params?.City || [], [params]);
  const physicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.physicalCountry]
  );
  const postalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.postalCountry]
  );

  const allCityOptions = useMemo(
    () => cityRawData.map((x) => ({ label: x.name, value: x.id })),
    [cityRawData]
  );
  const branchPhysicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === selectedBranch?.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, selectedBranch?.physicalCountry]
  );
  const branchPostalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === selectedBranch?.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, selectedBranch?.postalCountry]
  );
  const bankPhysicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === selectedBank?.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, selectedBank?.physicalCountry]
  );
  const bankPostalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === selectedBank?.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, selectedBank?.postalCountry]
  );
  const identificationTypeOptions = useMemo(
    () => (params?.IdentificationType || []).map((x) => ({ label: x.name, value: x.id ?? x.type })),
    [params]
  );
  const counterpartyTypeOptions = useMemo(
    () => (params?.CounterpartyType || []).map((x) => ({ label: x.name, value: x.id ?? x.type })),
    [params]
  );
  const currencyOptions = useMemo(
    () => (params?.Currency || []).map((x) => ({ label: x.reason, value: x.id ?? x.reason })),
    [params]
  );
  const scripLocationOptions = useMemo(
    () => (params?.StorageLocation || []).map((x) => ({ label: x.name, value: x.id })),
    [params]
  );
  const paymentTypeOptions = useMemo(
    () => (params?.PaymentType || []).map((x) => ({ label: x.name, value: x.id ?? x.type })),
    [params]
  );

  const setF  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD  = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const setPhysicalCountry = (v) => setForm((p) => ({ ...p, physicalCountry: Number(v), physicalCity: 0 }));
  const setPostalCountry   = (v) => setForm((p) => ({ ...p, postalCountry:   Number(v), postalCity:   0 }));

  const copyAddr = () => setForm((p) => ({
    ...p, postalAddress1:p.physicalAddress1, postalAddress2:p.physicalAddress2,
    postalAddress3:p.physicalAddress3, postalCity:p.physicalCity, postalCountry:p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    const f = formRef.current;
    try {
      const payload = {
        name:             f.counterpartyName,
        vatRegistrationNo: f.vatRegNo,
        bpNumber:         f.bpNo,
        postfix:          f.customisationPostfix,
        physicalAddress:  f.physicalAddress1,
        physicalAddress2: f.physicalAddress2,
        physicalAddress3: f.physicalAddress3,
        physicalCity:     f.physicalCity  || 0,
        physicalCountry:  f.physicalCountry || 0,
        postalAddress:    f.postalAddress1,
        postalAddress2:   f.postalAddress2,
        postalAddress3:   f.postalAddress3,
        postalCity:       f.postalCity    || 0,
        postalCountry:    f.postalCountry || 0,
        phoneNo:          f.phoneNo,
        phoneNo2:         f.phoneNo2,
        phoneNo3:         f.mobileNo,
        faxNo:            f.faxNo,
        emailAddress:     f.emailAddress,
        reportAddress:    reportAddress,
        letterFooter:     reportFooter,
        dimensionName:    f.dimensionName1,
        dimension2Name:   f.dimensionName2,
        dimension3Name:   f.dimensionName3,
        dimension4Name:   f.dimensionName4,
        dimension5Name:   f.dimensionName5,
        centerLogo:       centerLogo,
        companyID:        f.counterpartyID || 0,
        update:           (f.counterpartyID || 0) > 0,
        delete:           false,
      };

      const response = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.COMPANY_CREATE_EX), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      const returnedId = result.data?.companyID || result.data?.id || result.data;
      if (returnedId) setForm((p) => ({ ...p, counterpartyID: Number(returnedId) }));

      setIsEditing(false);
    } catch (e) {
      console.error("❌ Company save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDefaultsSave = async () => {
    const f = formRef.current;
    const entries = [
      { name: "Identification Type",                   numericValue: f.identificationType      },
      { name: "Counterparty Type",                     numericValue: f.defaultCounterpartyType },
      { name: "Broker's Note Settlement Payment Type", numericValue: f.brokerNotePaymentType   },
      { name: "City",                                  numericValue: f.defaultCity             },
      { name: "Country",                               numericValue: f.defaultCountry          },
      { name: "Currency",                              numericValue: f.defaultCurrency         },
      { name: "Scrip Location",                        numericValue: f.scripLocation           },
      { name: "Statement Period",                      numericValue: f.statementPeriod         },
    ];
    setIsSavingDefaults(true);
    console.log("🔵 handleDefaultsSave — payloads:", entries.map((entry) => ({
      name: entry.name, form: "", numericValue: Number(entry.numericValue) || 0, stringValue: "", dateValue: "",
    })));
    try {
      await Promise.all(entries.map((entry) => {
        const payload = { name: entry.name, form: "", numericValue: Number(entry.numericValue) || 0, stringValue: "", dateValue: "" };
        console.log("📤 POST SetDefault:", payload);
        return fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.SET_DEFAULT), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then((r) => r.json()).then((json) => {
          console.log(`📥 Response [${entry.name}]:`, json);
          if (json.status !== "Ok") throw new Error(`${entry.name}: ${json.message || "Save failed"}`);
        });
      }));
    } catch (e) {
      console.error("❌ Defaults save error:", e);
      alert(e.message);
    } finally {
      setIsSavingDefaults(false);
    }
  };

  const getTypeFormFields = (cat) => {
    if (cat?.formFields) return cat.formFields;
    if (!cat?.detailFields) return [{ field: "name", label: "Name", inputType: "text" }];
    const df = cat.detailFields;
    if (Array.isArray(df)) {
      return df.map(({ field, label, format }) => ({
        field, label,
        inputType: (format === "decimal" || format === "number") ? "number" : "text",
      }));
    }
    if (df.checkboxGrid) {
      return [
        ...(df.textFields ?? []).map(({ field, label }) => ({ field, label, inputType: "text" })),
        ...df.checkboxGrid.flat().map(({ field, label }) => ({ field, label, inputType: "checkbox" })),
      ];
    }
    return [
      ...(df.left ?? []).map(({ field, label, format }) => ({ field, label, inputType: (format === "decimal" || format === "number") ? "number" : "text" })),
      ...(df.right ?? []).map(({ field, label }) => ({ field, label, inputType: "checkbox" })),
      ...(df.bottomLeft ?? []).map(({ field, label }) => ({ field, label, inputType: "checkbox" })),
    ];
  };

  const reloadCat = async (cat) => {
    const key = cat.key;
    setExtraTypes(prev => { const n = { ...prev }; delete n[key]; return n; });
    setCatLoading(true);
    const url = getApiUrl(API_CONFIG.APPLICATION_SETUP.TYPE_LOOKUPS);
    try {
      const res  = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key }) });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      setExtraTypes(prev => ({ ...prev, [key]: data }));
      return data;
    } catch (e) { console.error("TypeLookups reload error:", e); return []; }
    finally { setCatLoading(false); }
  };

  const handleTypeNew = () => {
    const fields = getTypeFormFields(selectedCat);
    const blank = {};
    fields.forEach(({ field, inputType }) => { blank[field] = inputType === "checkbox" ? false : inputType === "number" ? 0 : ""; });
    setTypeFormData(blank);
    setTypeFormMode("new");
    setTypeFormError(null);
  };

  const handleTypeEdit = () => {
    if (!selectedTypeRow) return;
    setTypeFormData({ ...selectedTypeRow });
    setTypeFormMode("edit");
    setTypeFormError(null);
  };

  const handleTypeDelete = async () => {
    if (!selectedTypeRow || !selectedCat) return;
    if (!window.confirm(`Delete this record?`)) return;
    const id = selectedTypeRow.id ?? selectedTypeRow.ID ?? selectedTypeRow.type ?? selectedTypeRow.Type ?? 0;
    const url = getApiUrl(API_CONFIG.APPLICATION_SETUP.TYPE_DELETE);
    try {
      const res  = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: selectedCat.key, id }) });
      const json = await res.json();
      if (json.status !== "Ok") { window.alert(json.message || "Delete failed"); return; }
      const data = await reloadCat(selectedCat);
      setSelectedTypeRow(data[0] ?? null);
    } catch (e) { window.alert("Delete error: " + e.message); }
  };

  const handleTypeSave = async () => {
    if (!selectedCat) return;
    setTypeFormSaving(true); setTypeFormError(null);
    const id = typeFormMode === "edit"
      ? (selectedTypeRow?.id ?? selectedTypeRow?.ID ?? selectedTypeRow?.type ?? selectedTypeRow?.Type ?? 0)
      : 0;
    const url = getApiUrl(API_CONFIG.APPLICATION_SETUP.TYPE_SAVE);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: selectedCat.key, id, data: typeFormData }),
      });
      const json = await res.json();
      if (json.status !== "Ok") { setTypeFormError(json.message || "Save failed"); return; }
      setTypeFormMode(null);
      const data = await reloadCat(selectedCat);
      setSelectedTypeRow(data[0] ?? null);
    } catch (e) { setTypeFormError("Save error: " + e.message); }
    finally { setTypeFormSaving(false); }
  };

  const handleTypeCancel = () => { setTypeFormMode(null); setTypeFormError(null); };

  const tbRefresh = useMemo(()=>({ icon:"refresh", hint:"Refresh", onClick:()=>console.log("Refresh") }),[]);
  const tbSearch  = useMemo(()=>({ icon:"search",  hint:"Search",  onClick:()=>setShowSearchModal(true) }),[]);
  const tbNew     = useMemo(()=>({ icon:"file",    hint:"New",     onClick:()=>{
    if      (activeTabRef.current === 1) { setShowAccountModal(true); }
    else if (activeTabRef.current === 2) { setShowContactModal(true); }
    else { setForm(EMPTY); setIsEditing(true); }
  } }),[]);
  // Use a stable reference for handleSave to avoid closing over old state inside DevExtreme options
  const handleSaveRef = useRef(handleSave);
  useEffect(() => { handleSaveRef.current = handleSave; }, [handleSave]);
  
  const tbCancel  = useMemo(()=>({ icon:"remove",  hint:"Cancel",  disabled:!isEditing,           onClick:()=>{ setForm(EMPTY); setIsEditing(false); } }),[isEditing]);
  const tbPrint   = useMemo(()=>({ icon:"print",   hint:"Print",   onClick:()=>console.log("Print") }),[]);
 

  const F = (name, field, ro=false) => (
    <InLineOrderDetailsFields name={name} value={form[field]} onInput={setF(field)} disabled={ro || !isEditing} />
  );

  return (
    <div className="transactions-container" style={{ padding:"6px 8px" }}>
      

        

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        onSave={(data) => { console.log("Account saved:", data); setShowAccountModal(false); }}
        counterpartyID={form.counterpartyID}
        params={params}
      />

      <ContactModal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSave={() => { setShowContactModal(false); fetchContacts(formRef.current.counterpartyID); }}
        params={params}
        counterpartyID={form.counterpartyID}
      />

      <Tabs onSelect={(i) => { activeTabRef.current = i; }}>
        <TabList>
          <Tab>Types</Tab>
          <Tab>Defaults</Tab>
          <Tab>System Parameters</Tab>
          <Tab>Branches</Tab>
          <Tab>Banks</Tab>
          <Tab>Directors</Tab>
           <Tab>Holidays</Tab>
        </TabList>

        <TabPanel>
          <div style={{ display: "flex", height: "calc(100vh - 120px)", overflow: "hidden" }}>
            {/* Left panel: category list */}
            <div style={{ width: 210, flexShrink: 0, borderRight: "1px solid #d0d4da", overflow: "auto", background: "#f5f6f8" }}>
              {CATEGORIES.map(cat => (
                <div key={cat.key} onClick={async () => {
                  setSelectedCat(cat); setSelectedTypeRow(null); setTypeFormMode(null); setTypeFormError(null);
                  // clientParams category — data already available, pre-select row 0
                  if (!BACKEND_KEYS.has(cat.key)) {
                    const rows = params?.[cat.key] ?? [];
                    setSelectedTypeRow(rows[0] ?? null);
                    return;
                  }
                  // backend category already cached — pre-select row 0 from cache
                  if (extraTypes[cat.key]) {
                    setSelectedTypeRow(extraTypes[cat.key][0] ?? null);
                    return;
                  }
                  // backend category not yet loaded — fetch then pre-select row 0
                  setCatLoading(true);
                  const url = getApiUrl(API_CONFIG.APPLICATION_SETUP.TYPE_LOOKUPS);
                  console.log("📋 [Application] POST TypeLookups →", url, { key: cat.key });
                  try {
                    const res  = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: cat.key }) });
                    const json = await res.json();
                    const data = Array.isArray(json.data) ? json.data : [];
                    console.log("✅ [Application] TypeLookups", cat.key, "rows:", data.length, data);
                    setExtraTypes(prev => ({ ...prev, [cat.key]: data }));
                    setSelectedTypeRow(data[0] ?? null);
                  } catch (e) { console.error("❌ [Application] TypeLookups error:", e); }
                  finally { setCatLoading(false); }
                }}
                  style={{
                    padding: "5px 12px", fontSize: 12, cursor: "pointer",
                    background: selectedCat?.key === cat.key ? "#dbeafe" : "transparent",
                    borderBottom: "1px solid #e5e7eb", color: "#1e293b",
                    fontWeight: selectedCat?.key === cat.key ? 600 : 400,
                  }}>
                  {cat.label}
                </div>
              ))}
            </div>

            {/* Right panel: data grid for selected category */}
            <div style={{ flex: 1, overflow: "hidden" }}>
              {selectedCat ? (
                <Tabs forceRenderTabPanel defaultIndex={0}>
                  <TabList><Tab>{selectedCat.label}</Tab></TabList>
                  <TabPanel>
                    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 175px)" }}>

                      {/* Form panel — shown in new/edit mode */}
                      {typeFormMode && (
                        <div style={{ flexShrink: 0, padding: "10px 16px", borderBottom: "1px solid #e2e8f0", background: "#fff" }}>
                          {typeFormError && (
                            <div style={{ marginBottom: 8, padding: "4px 8px", background: "#fee2e2", color: "#991b1b", borderRadius: 3, fontSize: 12 }}>
                              {typeFormError}
                            </div>
                          )}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                            {getTypeFormFields(selectedCat).map(({ field, label, inputType, optionsSource }) => (
                              <div key={field} style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 140 }}>
                                <label style={{ fontSize: 11, color: "#6b7280" }}>{label}</label>
                                {inputType === "select"
                                  ? <select value={typeFormData[field] ?? ""}
                                      onChange={e => setTypeFormData(d => ({ ...d, [field]: Number(e.target.value) }))}
                                      style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }}>
                                      <option value="">— Select —</option>
                                      {(params?.[optionsSource] ?? []).map(o => (
                                        <option key={o.id ?? o.type} value={o.id ?? o.type}>{o.name}</option>
                                      ))}
                                    </select>
                                  : inputType === "checkbox"
                                  ? <input type="checkbox" checked={!!typeFormData[field]}
                                      onChange={e => setTypeFormData(d => ({ ...d, [field]: e.target.checked }))} />
                                  : inputType === "number"
                                  ? <input type="number" value={typeFormData[field] ?? ""}
                                      onChange={e => setTypeFormData(d => ({ ...d, [field]: e.target.value === "" ? 0 : Number(e.target.value) }))}
                                      style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
                                  : <input type={inputType} value={typeFormData[field] ?? ""}
                                      onChange={e => setTypeFormData(d => ({ ...d, [field]: e.target.value }))}
                                      style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Read-only detail panel — shown when not in form mode */}
                      {!typeFormMode && selectedCat.detailFields && selectedTypeRow && (() => {
                        const df = selectedCat.detailFields;
                        const row = selectedTypeRow;
                        const labelW = 130;
                        const textField = ({ field, label, format }) => (
                          <div key={field} style={{ display: "flex", alignItems: "center", marginBottom: 5, fontSize: 12 }}>
                            <span style={{ width: labelW, color: "#9ca3af", flexShrink: 0 }}>{label}</span>
                            <span style={{ fontWeight: 600, color: "#1e293b" }}>
                              {format === "decimal" || format === "number"
                                ? (Number(row[field]) || 0).toFixed(2)
                                : (row[field] ?? "—")}
                            </span>
                          </div>
                        );
                        const boolField = ({ field, label }) => (
                          <div key={field} style={{ display: "flex", alignItems: "center", marginBottom: 5, fontSize: 12, gap: 8 }}>
                            <input type="checkbox" readOnly checked={!!row[field]} style={{ margin: 0, cursor: "default" }} />
                            <span style={{ color: "#374151" }}>{label}</span>
                          </div>
                        );

                        if (Array.isArray(df)) {
                          return (
                            <div style={{ flexShrink: 0, padding: "10px 16px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc" }}>
                              {df.map(textField)}
                            </div>
                          );
                        }
                        if (df.checkboxGrid) {
                          return (
                            <div style={{ flexShrink: 0, padding: "10px 16px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc" }}>
                              {(df.textFields ?? []).map(textField)}
                              <div style={{ marginTop: 6 }}>
                                {(df.checkboxGrid).map((checkRow, ri) => (
                                  <div key={ri} style={{ display: "flex", gap: 32, marginBottom: 5 }}>
                                    {checkRow.map(({ field, label }) => (
                                      <div key={field} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, minWidth: 140 }}>
                                        <input type="checkbox" readOnly checked={!!row[field]} style={{ margin: 0, cursor: "default" }} />
                                        <span style={{ color: "#374151" }}>{label}</span>
                                      </div>
                                    ))}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return (
                          <div style={{ flexShrink: 0, padding: "10px 16px", borderBottom: "1px solid #e2e8f0", background: "#f8fafc", display: "flex", gap: 48 }}>
                            <div>
                              {(df.left ?? []).map(textField)}
                              {(df.bottomLeft ?? []).map(boolField)}
                            </div>
                            <div>
                              {(df.right ?? []).map(boolField)}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Grid */}
                      <div style={{ flex: 1, padding: 6, overflow: "hidden" }}>
                        <DataGrid
                          dataSource={extraTypes?.[selectedCat.key] ?? params?.[selectedCat.key] ?? []}
                          showBorders
                          allowColumnResizing
                          hoverStateEnabled
                          rowAlternationEnabled
                          height="100%"
                          noDataText={catLoading ? "Loading…" : "No records"}
                          selectedRowKeys={selectedTypeRow ? [selectedTypeRow] : []}
                          onSelectionChanged={e => setSelectedTypeRow(e.selectedRowsData?.[0] ?? null)}
                        >
                          <GridToolbar>
                            <GridItem location="before">
                              <Button
                                className="add-button"
                                icon="add"
                                hint="New"
                                onClick={handleTypeNew}
                              />
                            </GridItem>
                            <GridItem location="before">
                              <Button
                                className="check-button"
                                icon="edit"
                                hint="Edit"
                                disabled={!selectedTypeRow}
                                onClick={handleTypeEdit}
                              />
                            </GridItem>
                            <GridItem location="before">
                              <Button
                                className="revert-button"
                                icon="trash"
                                hint="Delete"
                                disabled={!selectedTypeRow}
                                onClick={handleTypeDelete}
                              />
                            </GridItem>
                            <GridItem location="before">
                              <Button
                                className="check-button"
                                icon="save"
                                hint="Save"
                                disabled={!typeFormMode || typeFormSaving}
                                onClick={handleTypeSave}
                              />
                            </GridItem>
                            <GridItem location="before">
                              <Button
                                className="revert-button"
                                icon="revert"
                                hint="Cancel"
                                disabled={!typeFormMode}
                                onClick={handleTypeCancel}
                              />
                            </GridItem>
                            <GridItem name="searchPanel" location="before" />
                          </GridToolbar>
                          <Selection mode="single" />
                          <FilterRow visible />
                          <SearchPanel visible placeholder="Search…" />
                          <Scrolling mode="virtual" />
                          <Paging enabled={false} />
                          {(selectedCat.columns ?? [{ dataField: "name", caption: "Name", minWidth: 200 }]).map(col => (
                            <Column key={col.dataField} {...col} />
                          ))}
                        </DataGrid>
                      </div>
                    </div>
                  </TabPanel>
                </Tabs>
              ) : (
                <div style={{ padding: 20, color: "#9ca3af", fontSize: 13 }}>
                  Select a category from the list.
                </div>
              )}
            </div>
          </div>
        </TabPanel>

        {/* Defaults */}
        <TabPanel>
          <div style={{ maxWidth: 520, paddingTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            <InLineOrderDetailsDropdown name="Identification Type"                   value={form.identificationType}      options={identificationTypeOptions} onSelect={setD("identificationType")} />
            <InLineOrderDetailsDropdown name="Counterparty Type"                     value={form.defaultCounterpartyType} options={counterpartyTypeOptions}    onSelect={setD("defaultCounterpartyType")} />
            <InLineOrderDetailsDropdown name="City"                                  value={form.defaultCity}             options={allCityOptions}             onSelect={setD("defaultCity")} />
            <InLineOrderDetailsDropdown name="Country"                               value={form.defaultCountry}          options={countryOptions}             onSelect={setD("defaultCountry")} />
            <InLineOrderDetailsDropdown name="Currency"                              value={form.defaultCurrency}         options={currencyOptions}            onSelect={setD("defaultCurrency")} />
            <InLineOrderDetailsDropdown name="Scrip Location"                        value={form.scripLocation}           options={scripLocationOptions}       onSelect={setD("scripLocation")} />
            <InLineOrderDetailsFields   name="Statement Period"                      value={form.statementPeriod}         onInput={setF("statementPeriod")} />
            <InLineOrderDetailsDropdown name="Broker's Note Settlement Payment Type" value={form.brokerNotePaymentType}   options={paymentTypeOptions}         onSelect={setD("brokerNotePaymentType")} />
            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
              <ShadcnButton
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                onClick={handleDefaultsSave}
                disabled={isSavingDefaults}
              >
                <FaSave className="w-4 h-4 mr-2" />
                {isSavingDefaults ? "Saving..." : "Save"}
              </ShadcnButton>
            </div>
          </div>
        </TabPanel>

        {/* System Parameters */}
        <TabPanel>
          <SystemParametersGrid />
        </TabPanel>

        {/* Branches */}
        <TabPanel>
        
          <div className="orders-container">
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid" style={{ background: "#f5f6f8", borderRight: "2px solid #d0d4da", boxShadow: "inset -3px 0 6px rgba(0,0,0,0.06)" }}>
          <BranchAccountListGrid onSelectRow={setSelectedBranch} />
        </div>
        <div style={{ background: "#fff" }}>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Branch Details2</Tab>
             
            </TabList>
            <TabPanel>
              {selectedBranch ? (
                <div style={{ padding: "8px 12px", fontSize: 12, fontFamily: "Segoe UI, Arial, sans-serif" }}>
                  {/* Name */}
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Name</span>
                    <input readOnly value={selectedBranch.name || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                  </div>

                  {/* Addresses */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
                    {/* Physical */}
                    <div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                        <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Physical Address</span>
                        <input readOnly value={selectedBranch.physicalAddress  || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 120 }}>
                        <input readOnly value={selectedBranch.physicalAddress2 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 120 }}>
                        <input readOnly value={selectedBranch.physicalAddress3 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                    </div>
                    {/* Postal */}
                    <div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                        <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Postal Address</span>
                        <input readOnly value={selectedBranch.postalAddress  || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 120 }}>
                        <input readOnly value={selectedBranch.postalAddress2 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                      <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 120 }}>
                        <input readOnly value={selectedBranch.postalAddress3 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                      </div>
                    </div>

                    {/* City row */}
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>City</span>
                      <select disabled value={selectedBranch.physicalCity || 0} style={{ flex: 1, height: 24, border: "1px solid #aaa", fontSize: 12, background: "#fff" }}>
                        <option value={0}></option>
                        {branchPhysicalCityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>City</span>
                      <select disabled value={selectedBranch.postalCity || 0} style={{ flex: 1, height: 24, border: "1px solid #aaa", fontSize: 12, background: "#fff" }}>
                        <option value={0}></option>
                        {branchPostalCityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>

                    {/* Country row */}
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Country</span>
                      <select disabled value={selectedBranch.physicalCountry || 0} style={{ flex: 1, height: 24, border: "1px solid #aaa", fontSize: 12, background: "#fff" }}>
                        <option value={0}></option>
                        {countryOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Country</span>
                      <select disabled value={selectedBranch.postalCountry || 0} style={{ flex: 1, height: 24, border: "1px solid #aaa", fontSize: 12, background: "#fff" }}>
                        <option value={0}></option>
                        {countryOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>

                    {/* Phone row */}
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Phone No.</span>
                      <input readOnly value={selectedBranch.phoneNo  || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Phone No. 2</span>
                      <input readOnly value={selectedBranch.phoneNo2 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                    </div>

                    {/* Email / Fax row */}
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Email Address</span>
                      <input readOnly value={selectedBranch.emailAddress || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                      <span style={{ width: 120, color: "#333", flexShrink: 0 }}>Fax No</span>
                      <input readOnly value={selectedBranch.faxNo || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ padding: 16, fontSize: 12, color: "#999" }}>Select a branch to view details.</div>
              )}
            </TabPanel>
            
          
          </Tabs>
        </div>
      </SplitPane>
    </div>
          
        </TabPanel>

        {/* Bank Accounts */}
        <TabPanel>
       
     
                <div className="orders-container">
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid" style={{ background: "#f5f6f8", borderRight: "2px solid #d0d4da", boxShadow: "inset -3px 0 6px rgba(0,0,0,0.06)" }}>
            <BankAccountListGrid onSelectRow={setSelectedBank} />
        </div>
        <div style={{ background: "#fff" }}>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Bank Details</Tab>

            </TabList>
            <TabPanel>
              {selectedBank ? (() => {
                const BF = (lbl, val) => (
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                    <span style={{ width: 130, color: "#333", flexShrink: 0 }}>{lbl}</span>
                    <input readOnly value={val || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                  </div>
                );
                const BDD = (lbl, val, opts) => (
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                    <span style={{ width: 130, color: "#333", flexShrink: 0 }}>{lbl}</span>
                    <select disabled value={val || 0} style={{ flex: 1, height: 24, border: "1px solid #aaa", fontSize: 12, background: "#fff" }}>
                      <option value={0}></option>
                      {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                );
                return (
                  <div style={{ padding: "8px 12px", fontSize: 12, fontFamily: "Segoe UI, Arial, sans-serif" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" }}>
                      {BF("Name",        selectedBank.name)}
                      {BF("Branch Name", selectedBank.branchName)}
                      {BF("Branch Code", selectedBank.branchCode)}
                      {BF("Sort Code",   selectedBank.sortCode)}
                      {BF("Swift Code",  selectedBank.swiftCode)}
                      <div />

                      {/* Physical Address */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                          <span style={{ width: 130, color: "#333", flexShrink: 0 }}>Physical Address</span>
                          <input readOnly value={selectedBank.physicalAddress  || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 130 }}>
                          <input readOnly value={selectedBank.physicalAddress2 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 130 }}>
                          <input readOnly value={selectedBank.physicalAddress3 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                      </div>

                      {/* Postal Address */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3 }}>
                          <span style={{ width: 130, color: "#333", flexShrink: 0 }}>Postal Address</span>
                          <input readOnly value={selectedBank.postalAddress  || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 130 }}>
                          <input readOnly value={selectedBank.postalAddress2 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", marginBottom: 3, paddingLeft: 130 }}>
                          <input readOnly value={selectedBank.postalAddress3 || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                        </div>
                      </div>

                      {BDD("City",    selectedBank.physicalCityName,  bankPhysicalCityOptions)}
                      {BDD("City",    selectedBank.postalCityName,    bankPostalCityOptions)}
                      {BDD("Country", selectedBank.physicalCountryName, countryOptions)}
                      {BDD("Country", selectedBank.postalCountryName,   countryOptions)}

                      {BF("Phone No.",     selectedBank.phoneNo)}
                      {BF("Phone No. 2",   selectedBank.phoneNo2)}
                      {BF("Email Address", selectedBank.emailAddress)}
                      {BF("Fax No.",       selectedBank.faxNo)}
                    </div>
                  </div>
                );
              })() : (
                <div style={{ padding: 16, fontSize: 12, color: "#999" }}>Select a bank to view details.</div>
              )}
            </TabPanel>
            
          
          </Tabs>
        </div>
      </SplitPane>
    </div>
        </TabPanel>

        {/* Directors */}
        <TabPanel>
          <div className="orders-container">
            <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
              <div className="left-pane-grid" style={{ background: "#f5f6f8", borderRight: "2px solid #d0d4da", boxShadow: "inset -3px 0 6px rgba(0,0,0,0.06)" }}>
                <DirectorsListGrid onSelectRow={setSelectedDirector} />
              </div>
              <div style={{ background: "#fff" }}>
                <Tabs forceRenderTabPanel defaultIndex={0}>
                  <TabList>
                    <Tab>Director Details</Tab>
                  </TabList>
                  <TabPanel>
                    {selectedDirector ? (
                      <div style={{ padding: "8px 12px", fontSize: 12, fontFamily: "Segoe UI, Arial, sans-serif" }}>
                        {[
                          ["Name",         selectedDirector.name],
                          ["Capacity",     selectedDirector.capacity],
                          ["Directorship", selectedDirector.directorship],
                          ["Comment",      selectedDirector.comment],
                        ].map(([lbl, val]) => (
                          <div key={lbl} style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                            <span style={{ width: 130, color: "#333", flexShrink: 0 }}>{lbl}</span>
                            <input readOnly value={val || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ padding: 16, fontSize: 12, color: "#999" }}>Select a director to view details.</div>
                    )}
                  </TabPanel>
                </Tabs>
              </div>
            </SplitPane>
          </div>
        </TabPanel>
        {/* Holidays */}
        <TabPanel>
          <div className="orders-container">
            <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
              <div className="left-pane-grid" style={{ background: "#f5f6f8", borderRight: "2px solid #d0d4da", boxShadow: "inset -3px 0 6px rgba(0,0,0,0.06)" }}>
                <HolidaysListGrid onSelectRow={setSelectedHoliday} />
              </div>
              <div style={{ background: "#fff" }}>
                <Tabs forceRenderTabPanel defaultIndex={0}>
                  <TabList>
                    <Tab>Holiday Details</Tab>
                  </TabList>
                  <TabPanel>
                    {selectedHoliday ? (
                      <div style={{ padding: "8px 12px", fontSize: 12, fontFamily: "Segoe UI, Arial, sans-serif" }}>
                        {/* Text fields */}
                        {[
                          ["Name", selectedHoliday.name],
                          ["Date", selectedHoliday.date],
                        ].map(([lbl, val]) => (
                          <div key={lbl} style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                            <span style={{ width: 130, color: "#333", flexShrink: 0 }}>{lbl}</span>
                            <input readOnly value={val || ""} style={{ flex: 1, height: 22, border: "1px solid #aaa", padding: "1px 4px", fontSize: 12, background: "#fff" }} />
                          </div>
                        ))}
                        {/* Boolean fields */}
                        {[
                          ["Recur",       selectedHoliday.recur],
                          ["Non-Working", selectedHoliday.nonWorking],
                          ["Weekly",      selectedHoliday.weekly],
                          ["Yearly",      selectedHoliday.yearly],
                        ].map(([lbl, val]) => (
                          <div key={lbl} style={{ display: "flex", alignItems: "center", marginBottom: 4 }}>
                            <span style={{ width: 130, color: "#333", flexShrink: 0 }}>{lbl}</span>
                            <input type="checkbox" readOnly checked={!!val}
                              style={{ width: 14, height: 14 }} onChange={() => {}} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ padding: 16, fontSize: 12, color: "#999" }}>Select a holiday to view details.</div>
                    )}
                  </TabPanel>
                </Tabs>
              </div>
            </SplitPane>
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
};

export default Application;
