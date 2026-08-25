import React, { useState, useEffect, useRef, useMemo } from "react";
import "./JournalsAdd.css";
import SplitPane from "react-split-pane";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";


import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Label as ShadcnLabel } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useSelector } from "react-redux";
import { FaTimes, FaSearch } from "react-icons/fa";
import { Button } from "devextreme-react/button";
import Modal from "react-modal";
import CounterSearchGrid from "./CounterSearchGrid";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
const ClientsAdd = ({
  editingClient,
  setShowClientEdit,
  setEditingClient,
  setShowClientsMain,
  onClose,
}) => {
  // Log props when component mounts
  useEffect(() => {
    console.log("ðŸ“ ClientsAdd component mounted");
    console.log("âœ… Received props:", {
      setShowClientEdit: typeof setShowClientEdit,
      setEditingClient: typeof setEditingClient,
      setShowClientsMain: typeof setShowClientsMain,
    });
  }, []);
  const [formData, setFormData] = useState({
    clientNo: "",
    name: "",
    name2: "",
    name3: "",
    identificationNo: "",
    identificationType: "",
    salutationType: "",
    dateOfBirth: "",
    inceptionDate: "",
    custodialGroupName: "",
    vatRegistrationNo: "",
    bpNumber: "",
    specialInstructions: "",
    phoneNo: "",
    phoneNo2: "",
    phoneNo3: "",
    faxNo: "",
    emailAddress: "",
    emailAddress2: "",
    emailAddress3: "",
    emailAddress4: "",
    physicalAddress: "",
    physicalAddress2: "",
    physicalAddress3: "",
    postalAddress: "",
    postalAddress2: "",
    postalAddress3: "",
    // Dimensions
    dimension: "",
    dimension2: "",
    dimension3: "",
    dimension4: "",
    dimension5: "",
    dimension6: "", // Not in JSON, but exists in panel
  });

  const [dates, setDates] = useState({
    dateBirth: null,
    inceptionDate: null,
  });

  // Checkbox states
  const [isActiveChecked, setIsActiveChecked] = useState(true);
  const [isUpfrontFeeChecked, setIsUpfrontFeeChecked] = useState(true);
  // Renamed to match JSON and field name
  const [isTaxStatusChecked, setIsTaxStatusChecked] = useState(true); // Used for VAT (Tax Status)
  const [isWTaxChecked, setIsWTaxChecked] = useState(true); // Withholding Tax Status
  const [isResSHChecked, setIsResSHChecked] = useState(false); // Resident Shareholders Tax Status
  const [isManagedChecked, setIsManagedChecked] = useState(false); // Managed client
  const [isLedgerFeesChecked, setIsLedgerFeesChecked] = useState(true); // Ledger Fee
  const [isSendSmsChecked, setIsSendSmsChecked] = useState(false);
  const [isHoldStatementChecked, setIsHoldStatementChecked] = useState(false);
  const [isEmailStatementChecked, setIsEmailStatementChecked] = useState(false);

  const [isTransactionsChecked, setIsTransactionsChecked] = useState(false);
  const [isPortfolioChecked, setIsPortfolioChecked] = useState(false);

  const [isEditing, setIsEditing] = useState(true); // default true — new client mode

  const clientParamsState   = useSelector((state) => state.clientparams);
  const accountDetails      = useSelector((state) => state.accountdetails);
  const accountData         = accountDetails?.data;

  const [showAccountSearch, setShowAccountSearch] = useState(false);
  const [searchInput,       setSearchInput]        = useState("");
  const [activeSearch,      setActiveSearch]        = useState("");
  const [showCustodialMismatch, setShowCustodialMismatch] = useState(false);
  const [showCommentRequired,   setShowCommentRequired]   = useState(false);

  const [selectedOption, setSelectedOption] = useState("option2");

  // Transaction Details fields
  const [txValueDate,        setTxValueDate]        = useState(new Date());
  const [txTransactionType,  setTxTransactionType]  = useState("");
  const [txAmount,           setTxAmount]           = useState("");
  const [txPaymentType,      setTxPaymentType]      = useState("");
  const [txComment,          setTxComment]          = useState("");

  // Cash book data
  const [cashBookRawData, setCashBookRawData] = useState([]);
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.TOOLS.BASIC_BANK_ACCOUNT_DETAILS), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ module: 1 }),
    })
      .then((r) => r.json())
      .then((json) => { if (Array.isArray(json?.data)) setCashBookRawData(json.data); })
      .catch((err) => console.error("❌ BasicBankAccountDetails:", err));
  }, []);
  const cashBookOptions = useMemo(
    () => cashBookRawData.map((b) => ({ label: b.longAccountNo, value: String(b.id) })),
    [cashBookRawData]
  );

  // Broker account data
  const [brokerRawData, setBrokerRawData] = useState([]);
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.TOOLS.BASIC_BROKER_ACCOUNT_DETAILS), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => { if (Array.isArray(json?.data)) setBrokerRawData(json.data); })
      .catch((err) => console.error("❌ BasicBrokerAccountDetails:", err));
  }, []);
  const brokerOptions = useMemo(
    () => brokerRawData.map((b) => ({ label: b.stockBroker, value: String(b.brokerID) })),
    [brokerRawData]
  );

  // Control account data
  const [controlAccountRawData, setControlAccountRawData] = useState([]);
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.TOOLS.BASIC_CONTROL_ACCOUNT_DETAILS), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => { if (Array.isArray(json?.data)) { setControlAccountRawData(json.data); console.log("controlAccountRawData:", json.data); } })
      .catch((err) => console.error("❌ BasicControlAccountDetails:", err));
  }, []);
  const controlAccountOptions = useMemo(
    () => controlAccountRawData.map((a) => ({ label: a.accountNo, value: String(a.id) })),
    [controlAccountRawData]
  );

  // Account tab states — 4 tabs each for source (src) and destination (dst)
  const [acctSearchTarget, setAcctSearchTarget] = useState(null); // { pane: "src"|"dst", idx: 0 }

  const [srcTabIdx, setSrcTabIdx] = useState(0);
  const [dstTabIdx, setDstTabIdx] = useState(0);

  const initAcct = () => ({ id: 0, cashBook: "", brokerName: "", accountNo: "", accountName: "", accountType: "", clientType: "", accountBalance: "", actualBalance: "", availableBalance: "", custodialGroup: 0 });
  const [srcAccounts, setSrcAccounts] = useState(() => Array.from({ length: 4 }, initAcct));
  const [dstAccounts, setDstAccounts] = useState(() => Array.from({ length: 4 }, initAcct));

  const updateSrcAcct = (idx, field, val) =>
    setSrcAccounts(prev => prev.map((a, i) => i === idx ? { ...a, [field]: val } : a));
  const updateDstAcct = (idx, field, val) =>
    setDstAccounts(prev => prev.map((a, i) => i === idx ? { ...a, [field]: val } : a));

  const renderClientAccountPanel = (acct, pane, idx) => (
    <div style={{ padding: "8px 12px", fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>
      {/* Account Name row with search icon */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account Name</span>
        <input readOnly value={acct.accountName}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5" }} />
        <button
          onClick={() => { setSearchInput(""); setActiveSearch(""); setAcctSearchTarget({ pane, idx }); setShowAccountSearch(true); }}
          style={{ height: 22, width: 26, border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
          title="Search account"
        >
          <FaSearch size={11} />
        </button>
      </div>
      {/* Account No + Actual Balance */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 80, flexShrink: 0, color: "#333" }}>Account No.</span>
          <input readOnly value={acct.accountNo}
            style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ whiteSpace: "nowrap", color: "#333" }}>Actual Balance</span>
          <input readOnly value={acct.actualBalance}
            style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right", background: "#f5f5f5" }} />
        </div>
      </div>
      {/* Client Type + Available Balance */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 80, flexShrink: 0, color: "#333" }}>Client Type</span>
          <input readOnly value={acct.clientType}
            style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ whiteSpace: "nowrap", color: "#333" }}>Available Balance</span>
          <input readOnly value={acct.availableBalance}
            style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right", background: "#f5f5f5" }} />
        </div>
      </div>
    </div>
  );

  const renderCashBookPanel = (acct, onCashBookChange) => (
    <div style={{ padding: "8px 12px", fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Cash Book</span>
        <select
          value={acct.cashBook}
          onChange={e => onCashBookChange(e.target.value)}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
        >
          <option value=""></option>
          {cashBookOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account No</span>
        <input readOnly value={acct.accountNo}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account Balance</span>
        <input readOnly value={acct.accountBalance}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right", background: "#f5f5f5" }} />
      </div>
    </div>
  );

  const renderBrokerPanel = (acct, onBrokerChange) => (
    <div style={{ padding: "8px 12px", fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Broker name</span>
        <select
          value={acct.brokerName}
          onChange={e => onBrokerChange(e.target.value)}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
        >
          <option value=""></option>
          {brokerOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account No</span>
        <input readOnly value={acct.accountNo}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account Balance</span>
        <input readOnly value={acct.accountBalance}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right", background: "#f5f5f5" }} />
      </div>
    </div>
  );

  const renderAccountPanel = (acct, onAccountNoChange, options = []) => (
    <div style={{ padding: "8px 12px", fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account No</span>
        <select
          value={acct.accountNo}
          onChange={e => onAccountNoChange(e.target.value)}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
        >
          <option value=""></option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account Type</span>
        <input readOnly value={acct.accountType}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", background: "#fff" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Account Balance</span>
        <input readOnly value={acct.accountBalance}
          style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right", background: "#fff" }} />
      </div>
    </div>
  );

  //===================Custodial Group Drop Down======================
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(1);
  const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);
  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchCustodialGroups = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.EQUITIES.EQCUSTODIAL_GROUP),
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("===================");
        console.log(response.body);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("ðŸ“¥ API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setCustodialGroupRawData(assetTypeArray);
        console.log("âœ… Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        // setError(err.message || "Unknown error occurred");
        console.error("âŒ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
      } finally {
      }
    };

    fetchCustodialGroups();
  }, []);

  // Formating options for dropdown using useMemo
  const custodialGroupOptions = useMemo(() => {
    if (
      !Array.isArray(custodialGroupRawData) ||
      custodialGroupRawData.length === 0
    ) {
      console.log("âš ï¸ No data available for dropdown");
      return [];
    }

    const formatted = custodialGroupRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("âœ… Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);

  //  dropdown selection
  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("ðŸŽ¯ Selected Custodial Group ID:", numericValue);
  };

  //===================Custodial Group Drop Down ENDS!======================

  //================Control Client Type Field States Begin===============================
  const clientTypeState = useSelector(
    (state) => state.clientcreationtypeparams
  );
  const clientTypeRawData = clientTypeState?.data;
  //=================Control Client Type Field States End================================

  useEffect(() => {
    if (!editingClient || Object.keys(editingClient || {}).length === 0) {
      setIsEditing(true);
    } else {
      setIsEditing(false); // existing client starts in view mode; requires Edit button
    }
  }, [editingClient]);

  const identificationTypeRawData =
    clientParamsState?.data?.IdentificationType || [];

  const identificationTypeRawData2 = identificationTypeRawData.filter(
    (item) => item.corporate === clientTypeRawData
  );

  const physicalCountryRawData = clientParamsState?.data?.Country || [];
  const physicalCityRawData = clientParamsState?.data?.City || [];

  const postalCountryRawData = clientParamsState?.data?.Country || [];
  const postalCityRawData = clientParamsState?.data?.City || [];
  const postalEmployerCountryRawData = clientParamsState?.data?.Country || [];

  //=====================Salutation Type=============================
  const [selectedSalutationType, setSelectedSalutationType] = useState(1);
  const salutationTypeRawData = clientParamsState?.data?.SalutationType || [];

  const salutationTypeOptions = React.useMemo(() => {
    console.log("Mapping SalutationType for Dropdown:", salutationTypeRawData);
    const formatted = salutationTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("âœ… Formatted SalutationType Options:", formatted);
    return formatted;
  }, [salutationTypeRawData]);

  const handleSalutationTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedSalutationType(numericValue);
    // Sync with formData
    setFormData((prev) => ({
      ...prev,
      salutationType: String(numericValue),
    }));
    console.log("ðŸŽ¯ Selected Salutation Type ID:", numericValue);
  };
  //=====================Salutation Type End=========================

  // Selection state
  const [selectedPhysicalCity, setSelectedPhysicalCity] = useState(1);
  const [selectedPostalCity, setSelectedPostalCity] = useState(1);

  const [selectedPhysicalCountry, setSelectedPhysicalCountry] = useState(1);
  const [selectedPostalCountry, setSelectedPostalCountry] = useState(1);

  const [selectedEmployerPhysicalCity, setSelectedEmployerPhysicalCity] =
    useState(1);
  const [selectedEmployerPostalCity, setSelectedEmployerPostalCity] =
    useState(1);

  const [selectedEmployerPhysicalCountry, setSelectedEmployerPhysicalCountry] =
    useState(1);
  const [selectedEmployerPostalCountry, setSelectedEmployerPostalCountry] =
    useState(1);

  const [selectedIdentificationType, setSelectedIdentificationType] =
    useState(1);

  const identificationTypeOptions = React.useMemo(() => {
    console.log(
      "Mapping IdentificationType for Dropdown:",
      identificationTypeRawData2
    );
    const formatted = identificationTypeRawData2.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("âœ… Formatted IdentificationType Options:", formatted);
    return formatted;
  }, [identificationTypeRawData2]);

  //  dropdown selection
  const handleIdentificationTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedIdentificationType(numericValue);
    // Sync with formData
    setFormData((prev) => ({
      ...prev,
      identificationType: String(numericValue),
    }));
    console.log("ðŸŽ¯ Selected Identification Type ID:", numericValue);
  };

  //=====================Asset Manager Drop Down======================
  const [selectedAssetManager, setSelectedAssetManager] = useState(0);

  const assetManagerOptions = useMemo(() => {
    const raw = clientParamsState?.data?.CounterpartyType || [];
    return raw.map((item) => ({ label: item.name, value: item.type ?? item.id }));
  }, [clientParamsState?.data?.CounterpartyType]);

  const journalTransactionTypeOptions = useMemo(
    () => (clientParamsState?.data?.JournalTransactionTypes || []).map((item) => ({ label: item.name, value: item.type })),
    [clientParamsState?.data?.JournalTransactionTypes]
  );

  const journalPaymentTypeOptions = useMemo(
    () => (clientParamsState?.data?.JournalPaymentTypes || []).map((item) => ({ label: item.name, value: item.type })),
    [clientParamsState?.data?.JournalPaymentTypes]
  );

  useEffect(() => {
    if (assetManagerOptions.length > 0 && selectedAssetManager === 0) {
      setSelectedAssetManager(assetManagerOptions[0].value);
    }
  }, [assetManagerOptions]);

  const handleAssetManagerSelect = (newValue) => {
    setSelectedAssetManager(Number(newValue));
  };
  //=====================Asset Manager Drop Down End==================

  // Format dropdown options
  const physicalCityOptions = React.useMemo(() => {
    console.log("Mapping PhysicalCity for Dropdown:", physicalCityRawData);
    const formatted = physicalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Formatted PhysicalCity Options:", formatted);
    return formatted;
  }, [physicalCityRawData]);

  const handlePhysicalCitySelect = (newValue) => {
    setSelectedPhysicalCity(Number(newValue));
    console.log("Selected Physical City ID:", newValue);
  };

  const handlePostalCitySelect = (newValue) => {
    setSelectedPostalCity(Number(newValue));
    console.log("Selected Postal City ID:", newValue);
  };
  const handlePostalCountrySelect = (newValue) => {
    setSelectedPostalCountry(Number(newValue));
    console.log("Selected Postal Country ID:", newValue);
  };

  const handlePhysicalCountrySelect = (newValue) => {
    setSelectedPhysicalCountry(Number(newValue));
    console.log("Selected Physical Country ID:", newValue);
  };

  //==================Employer Handlers===============================
  const handleEmployerPhysicalCitySelect = (newValue) => {
    setSelectedEmployerPhysicalCity(Number(newValue));
    console.log("Selected Employer Physical City ID:", newValue);
  };

  const handleEmployerPostalCitySelect = (newValue) => {
    setSelectedEmployerPostalCity(Number(newValue));
    console.log("Selected Employer Postal City ID:", newValue);
  };
  const handleEmployerPostalCountrySelect = (newValue) => {
    setSelectedEmployerPostalCountry(Number(newValue));
    console.log("Selected Employer Postal Country ID:", newValue);
  };

  const handleEmployerPhysicalCountrySelect = (newValue) => {
    setSelectedEmployerPhysicalCountry(Number(newValue));
    console.log("Selected Employer Physical Country ID:", newValue);
  };

  const postalCityOptions = React.useMemo(() => {
    console.log("Mapping PostalCity for Dropdown:", postalCityRawData);
    const formatted = postalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Formatted PostalCity Options:", formatted);
    return formatted;
  }, [postalCityRawData]);

  const physicalCountryOptions = React.useMemo(() => {
    console.log(
      "Mapping PhysicalCountry for Dropdown:",
      physicalCountryRawData
    );
    const formatted = physicalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Formatted PhysicalCountry Options:", formatted);
    return formatted;
  }, [physicalCountryRawData]);

  const postalCountryOptions = React.useMemo(() => {
    console.log("Mapping PostalCountry for Dropdown:", postalCountryRawData);
    const formatted = postalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Formatted PostalCountry Options:", formatted);
    return formatted;
  }, [postalCountryRawData]);

  //=====================Employer Options===============================
  const physicalEmployerCityOptions = React.useMemo(() => {
    console.log(
      "Mapping Employer PhysicalCity for Dropdown:",
      physicalCityRawData
    );
    const formatted = physicalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Employer Physical City Options:", formatted);
    return formatted;
  }, [physicalCityRawData]);

  const postalEmployerCityOptions = React.useMemo(() => {
    console.log("Employer PostalCity for Dropdown:", postalCityRawData);
    const formatted = postalCityRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Employer Postal City Options:", formatted);
    return formatted;
  }, [postalCityRawData]);

  const physicalEmployerCountryOptions = React.useMemo(() => {
    console.log(
      " Employer PhysicalCountry for Dropdown:",
      physicalCountryRawData
    );
    const formatted = physicalCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Employer Physical Country Options:", formatted);
    return formatted;
  }, [physicalCountryRawData]);

  const postalEmployerCountryOptions = React.useMemo(() => {
    console.log(
      "Employer PostalCountry for Dropdown:",
      postalEmployerCountryRawData
    );
    const formatted = postalEmployerCountryRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("âœ… Employer Postal Country Options:", formatted);
    return formatted;
  }, [postalEmployerCountryRawData]);
  //===================================================

  const canEdit = isEditing || !editingClient || Object.keys(editingClient || {}).length === 0;

  const handleEditClick = () => {
    setIsEditing(true);
    console.log("ClientEdit: Entering Edit Mode.");
  };

  const handleNewClientMode = () => {
    setIsEditing(true);
    if (setEditingClient) setEditingClient(null);

    setFormData({
      clientNo: "", name: "", name2: "", identificationNo: "",
      identificationType: "", salutationType: "", dateOfBirth: "",
      inceptionDate: "", custodialGroupName: "", vatRegistrationNo: "",
      bpNumber: "", specialInstructions: "", phoneNo: "", phoneNo2: "", phoneNo3: "",
      faxNo: "", emailAddress: "", emailAddress2: "", emailAddress3: "",
      emailAddress4: "", physicalAddress: "", physicalAddress2: "",
      physicalAddress3: "", postalAddress: "", postalAddress2: "",
      postalAddress3: "", dimension: "", dimension2: "", dimension3: "",
      dimension4: "", dimension5: "", dimension6: "",
    });
    setDates({ dateBirth: null, inceptionDate: null });
    setIsActiveChecked(true);
    setIsAutoGenerateChecked(true);
    setIsUpfrontFeeChecked(true);
    setIsTaxStatusChecked(true);
    setIsWTaxChecked(true);
    setIsResSHChecked(false);
    setIsManagedChecked(false);
    setIsLedgerFeesChecked(true);
    setIsSendSmsChecked(false);
    setIsHoldStatementChecked(false);
    setIsEmailStatementChecked(false);
  };

  // Utility to parse date string to Date object (or null)
  const parseDate = (dateString) => {
    if (dateString) {
      const date = new Date(dateString);
      // Reject invalid dates and sentinel "year 1" values the API uses for empty dates
      if (!isNaN(date) && date.getFullYear() > 1) {
        return date;
      }
    }
    return null;
  };

  // When parent passes editingClient, populate local form state
  useEffect(() => {
    if (editingClient && Object.keys(editingClient).length > 0) {
      console.log("xxxeditingClient received in ClientEdit:", editingClient);
      setFormData({
        clientNo: editingClient.clientNo || "",
        name: editingClient.name || "",
        name2: editingClient.name2 || "",
        identificationNo: editingClient.identificationNo || "",
        inceptionDate: editingClient.inceptionDate || "",
        dateOfBirth: editingClient.dateOfBirth || "",
        // Use the friendly name if available, otherwise fallback to the ID
        identificationType:
          editingClient.identificationTypeName ||
          String(editingClient.identificationType) ||
          "",
        custodialGroupName: editingClient.custodialGroupName || "",
        vatRegistrationNo: editingClient.vatRegistrationNo || "",
        bpNumber: editingClient.bpNumber || "",
        specialInstructions: editingClient.specialInstructions || "",
        // Contact Info
        phoneNo: editingClient.phoneNo || "",
        phoneNo2: editingClient.phoneNo2 || "",
        phoneNo3: editingClient.phoneNo3 || "",
        faxNo: editingClient.faxNo || "",
        emailAddress: editingClient.emailAddress || "",
        emailAddress2: editingClient.emailAddress2 || "",
        emailAddress3: editingClient.emailAddress3 || "",
        emailAddress4: editingClient.emailAddress4 || "",
        // Address Info
        physicalAddress: [
          editingClient.physicalAddress,
          editingClient.physicalAddress2,
          editingClient.physicalAddress3,
        ]
          .filter(Boolean)
          .join(", "),
        postalAddress: [
          editingClient.postalAddress,
          editingClient.postalAddress2,
          editingClient.postalAddress3,
        ]
          .filter(Boolean)
          .join(", "),
        // Dimensions
        dimension:
          editingClient.dimensionName || String(editingClient.dimension) || "",
        dimension2:
          editingClient.dimension2Name ||
          String(editingClient.dimension2) ||
          "",
        dimension3:
          editingClient.dimension3Name ||
          String(editingClient.dimension3) ||
          "",
        dimension4:
          editingClient.dimension4Name ||
          String(editingClient.dimension4) ||
          "",
        dimension5:
          editingClient.dimension5Name ||
          String(editingClient.dimension5) ||
          "",
        dimension6: "", // No direct map in JSON
      });

      // Set Dates
      setDates({
        dateBirth: parseDate(editingClient.dateOfBirth),
        inceptionDate: parseDate(editingClient.inceptionDate),
      });

      // Set Checkboxes based on boolean values
      setIsActiveChecked(editingClient.active ?? false);
      setIsUpfrontFeeChecked(editingClient.upfrontFee ?? false);
      setIsTaxStatusChecked(editingClient.taxStatus ?? false); // Mapped to VAT field
      setIsWTaxChecked(editingClient.withholdingTaxStatus ?? false);
      setIsResSHChecked(editingClient.residentShareholdersTaxStatus ?? false);
      setIsManagedChecked(editingClient.managed ?? false);
      setIsLedgerFeesChecked(editingClient.ledgerFee ?? false);
      setIsSendSmsChecked(editingClient.sendSMS ?? false);
      setIsHoldStatementChecked(editingClient.holdStatement ?? false);
      setIsEmailStatementChecked(editingClient.emailStatement ?? false);

      // Initialize identification type dropdown
      const idTypeValue = editingClient.identificationType || 1;
      setSelectedIdentificationType(Number(idTypeValue));

      const salutationTypeValue = editingClient.salutationType || 1;
      setSelectedSalutationType(Number(salutationTypeValue));

      const custodialGroupValue = editingClient.custodialGroup || 1;
      setSelectedCustodialGroup(Number(custodialGroupValue));
    } else {
      // Clear form when editingClient is null or empty
      setFormData({
        clientNo: "",
        name: "",
        name2: "",
        identificationNo: "",
        inceptionDate: "",
        dateOfBirth: "",
        identificationType: "",
        custodialGroupName: "",
        vatRegistrationNo: "",
        bpNumber: "",
        specialInstructions: "",
        phoneNo: "",
        phoneNo2: "",
        phoneNo3: "",
        faxNo: "",
        emailAddress: "",
        emailAddress2: "",
        emailAddress3: "",
        emailAddress4: "",
        physicalAddress: "",
        postalAddress: "",
        dimension: "",
        dimension2: "",
        dimension3: "",
        dimension4: "",
        dimension5: "",
        dimension6: "",
      });

      // Reset Dates
      setDates({
        dateBirth: null,
        inceptionDate: null,
      });

      // Reset Checkboxes
      setIsActiveChecked(false);
      setIsUpfrontFeeChecked(false);
      setIsTaxStatusChecked(false);
      setIsWTaxChecked(false);
      setIsResSHChecked(false);
      setIsManagedChecked(false);
      setIsLedgerFeesChecked(false);
      setIsSendSmsChecked(false);
      setIsHoldStatementChecked(false);
      setIsEmailStatementChecked(false);

      // Reset dropdown selection states to default (1)
      setSelectedCustodialGroup(1);
      setSelectedSalutationType(1);
      setSelectedPhysicalCity(1);
      setSelectedPostalCity(1);
      setSelectedPhysicalCountry(1);
      setSelectedPostalCountry(1);
      setSelectedEmployerPhysicalCity(1);
      setSelectedEmployerPostalCity(1);
      setSelectedEmployerPhysicalCountry(1);
      setSelectedEmployerPostalCountry(1);
      setSelectedIdentificationType(1);
    }
  }, [editingClient]);

  // Utility to map salutationType to a Title string
  const getTitleDisplay = (salutationType) => {
    switch (salutationType) {
      case 1:
        return "MR"; // Assuming 1 maps to MR
      default:
        return "";
    }
  };

  // Reusable input handler
  const handleInput = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
    // Keep formData in sync so date pickers that read formData don't clear on tab switch
    if (field === "dateBirth") {
      setFormData((prev) => ({ ...prev, dateOfBirth: date ? date.toISOString() : "" }));
    } else if (field === "inceptionDate") {
      setFormData((prev) => ({ ...prev, inceptionDate: date ? date.toISOString() : "" }));
    }
  };

  const tabsRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const check = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setAtStart(scrollLeft <= 5);
      setAtEnd(scrollLeft + clientWidth >= scrollWidth - 5);
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const scrollBy = (dir = 1) => {
    const el = tabsRef.current;
    if (!el) return;
    const step = Math.max(120, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  // Add this function to your ClientsAdd component
  const handleSaveClient = async () => {
    try {
      // Prepare the data according to your JSON structure
      const clientData = {
        // Basic Info
        clientNo: formData.clientNo,
        name: formData.name,
        name2: formData.name2,
        name3: formData.name3 || "",
        corporate: false, // Set based on your needs
        salutationType: 0, // Map from your title field
        dateOfBirth: dates.dateBirth ? dates.dateBirth.toISOString() : null,
        industryType: 0,
        registrationOffice: "",
        vatRegistrationNo: formData.vatRegistrationNo,
        bpNumber: formData.bpNumber,

        // Tax Status
        taxStatus: isTaxStatusChecked,
        withholdingTaxStatus: isWTaxChecked,
        residentShareholdersTaxStatus: isResSHChecked,

        // Identification
        identificationType: parseInt(formData.identificationType) || 0,
        identificationNo: formData.identificationNo,
        agentID: 0,
        custodialID: 0,
        counterpartyType: 0,
        custodialGroup: 0,

        // Dates
        inceptionDate: dates.inceptionDate
          ? dates.inceptionDate.toISOString()
          : null,
        specialInstructions: formData.specialInstructions,

        // Bank Info (you'll need to add these fields to your form)
        bankID: 0,
        branchID: 0,
        bankAccountType: 0,
        bankAccountNo: "",
        bankAccountName: "",

        // Physical Address
        physicalAddress: formData.physicalAddress,
        physicalAddress2: formData.physicalAddress2 || "",
        physicalAddress3: formData.physicalAddress3 || "",
        physicalCity: 0,
        physicalCountry: 0,

        // Postal Address
        postalAddress: formData.postalAddress,
        postalAddress2: formData.postalAddress2 || "",
        postalAddress3: formData.postalAddress3 || "",
        postalCity: 0,
        postalCountry: 0,

        // Contact Info
        phoneNo: formData.phoneNo,
        phoneNo2: formData.phoneNo2,
        phoneNo3: "",
        faxNo: formData.faxNo,

        // Employer Info (you'll need to add these fields)
        employerName: "",
        employerPhysicalAddress: "",
        employerPhysicalAddress2: "",
        employerPhysicalAddress3: "",
        employerPhysicalCity: 0,
        employerPhysicalCountry: 0,
        employerPostalAddress: "",
        employerPostalAddress2: "",
        employerPostalAddress3: "",
        employerPostalCity: 0,
        employerPostalCountry: 0,
        employerPhoneNo: "",
        employerPhoneNo2: "",
        employerFaxNo: "",

        // Email Info
        emailAddress: formData.emailAddress,
        emailAddress2: formData.emailAddress2,
        emailAddress3: formData.emailAddress3,
        emailAddress4: formData.emailAddress4,
        emailStatement: isEmailStatementChecked,
        holdStatement: isHoldStatementChecked,

        // Dimensions
        dimension: formData.dimension,
        dimension2: formData.dimension2,
        dimension3: formData.dimension3,
        dimension4: formData.dimension4,
        dimension5: formData.dimension5,

        // Limits
        creditLimit: 0,
        debitLimit: 0,
        settlementLimit: 0,

        // Status Flags
        active: isActiveChecked,
        clientID: editingClient?.clientID || 0,
        update: !!editingClient, // true if editing, false if new
        delete: false,
        upfrontFee: isUpfrontFeeChecked,
        gratuityEmployerID: 0,
        incomeTaxNo: "",
        managedClient: isManagedChecked,
        ledgerFee: isLedgerFeesChecked,
        fundAdmin: 0,
        clientGroup: 0,
        isFundAdmin: false,
        sendSMS: isSendSmsChecked,
      };

      console.log("Saving client data:", clientData);

      const response = await fetch(
         getApiUrl(API_CONFIG.CLIENT.CreateUpdate),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(clientData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Client saved successfully:", result);

      // Show success message or redirect
      alert("Client saved successfully!");

      // Reset form or navigate away
      if (setShowClientEdit) {
        setShowClientEdit(false);
      }
      if (setEditingClient) {
        setEditingClient(null);
      }

      return result;
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Error saving client: " + error.message);
    }
  };

  // Handle client data received from search
  const handleClientDataReceived = (clientData) => {
    console.log("ðŸ“¥ ClientsAdd received client data from search:", clientData);
    setEditingClient(clientData);
    setShowClientEdit(true);
    setShowClientsMain(false);
  };

  const getAcctId = (accounts, tabIdx) => {
    const a = accounts[tabIdx];
    if (tabIdx === 0) return Number(a.id)       || 0;
    if (tabIdx === 1) return parseInt(a.accountNo) || 0;
    if (tabIdx === 2) return parseInt(a.cashBook)  || 0;
    if (tabIdx === 3) return parseInt(a.brokerName) || 0;
    return 0;
  };

  const handleSaveJournal = async () => {
    const srcClient = srcAccounts[0];
    const dstClient = dstAccounts[0];
    if (
      srcClient.id && dstClient.id &&
      srcClient.custodialGroup && dstClient.custodialGroup &&
      srcClient.custodialGroup !== dstClient.custodialGroup
    ) {
      setShowCustodialMismatch(true);
      return;
    }

    if (!txComment.trim()) {
      setShowCommentRequired(true);
      return;
    }

    const valueDate = txValueDate
      ? (txValueDate instanceof Date
          ? txValueDate.toISOString()
          : new Date(txValueDate).toISOString())
      : new Date().toISOString();

    const payload = {
      dealID:                 0,
      dealType:               0,
      dealEvent:              0,
      accountID:              getAcctId(srcAccounts, srcTabIdx),
      transactionType:        parseInt(txTransactionType)  || 0,
      creditAmount:           parseFloat(txAmount)         || 0,
      debitAmount:            parseFloat(txAmount)         || 0,
      balancingAccountID:     getAcctId(dstAccounts, dstTabIdx),
      valueDate,
      paymentType:            parseInt(txPaymentType)      || 0,
      instruction:            txComment,
      autoConfirm:            true,
      equities:               true,
      unitTrust:              false,
      referenceTransactionID: 0,
      tenor:                  0,
      currencyID:             0,
      conversionRate:         0,
      property:               false,
    };

    try {
      const response = await fetch(getApiUrl(API_CONFIG.EQTRANSACTION.CREATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result?.status === "Ok") {
        alert("Journal saved successfully.");
      } else {
        alert(result?.message || "Save failed.");
      }
    } catch (err) {
      console.error("❌ Save journal error:", err);
      alert("An error occurred while saving.");
    }
  };

  return (
    <div className="transactions-container">
      <div style={{ display: "flex", gap: 2, padding: "4px 6px", background: "#f0f0f0", borderBottom: "1px solid #ccc" }}>
        <Button icon="back"    hint="Back"    onClick={() => onClose && onClose()} />
        <Button icon="refresh" hint="Refresh" />
        <Button className="add-button"    icon="save"  hint="Save" onClick={handleSaveJournal} />
      
      </div>
       <div className="card-divider">Enter Transaction Details</div>
         <div style={{ padding: "8px 12px", fontSize: 12, display: "flex", flexDirection: "column", gap: 6, maxWidth: 400 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Value date</span>
            <input
              type="date"
              value={txValueDate instanceof Date
                ? `${txValueDate.getFullYear()}-${String(txValueDate.getMonth()+1).padStart(2,"0")}-${String(txValueDate.getDate()).padStart(2,"0")}`
                : txValueDate}
              onChange={(e) => setTxValueDate(e.target.value)}
              style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Transaction Type</span>
            <select
              value={txTransactionType}
              onChange={(e) => setTxTransactionType(e.target.value)}
              style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
            >
              <option value=""></option>
              {journalTransactionTypeOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Amount</span>
            <input
              type="number"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", textAlign: "right" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Payment Type</span>
            <select
              value={txPaymentType}
              onChange={(e) => setTxPaymentType(e.target.value)}
              style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
            >
              <option value=""></option>
              {journalPaymentTypeOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 110, flexShrink: 0, color: "#333" }}>Comment</span>
            <input
              type="text"
              value={txComment}
              onChange={(e) => setTxComment(e.target.value)}
              style={{ flex: 1, height: 22, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
            />
          </div>
        </div>


      <div className="journals-split-wrapper">
       <SplitPane className="journals-split" split="vertical" defaultSize="50%" allowResize={false}>
        <div className="">
           <div className="card-divider">Select Source Account</div>
         <div className="tabs-wrapper">
         
        {/*<button
          className="tab-scroll-btn left"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          disabled={atStart}
        >
          â€¹
        </button>*/}

        <Tabs onSelect={i => setSrcTabIdx(i)}>
          <TabList>
            <div ref={tabsRef} className="tabstrip" role="tablist">
              <Tab>Client Account</Tab>
              <Tab>Control Account</Tab>
             
              <Tab>Cash Book</Tab>
              <Tab>Broker Account</Tab>
             
            </div>
          </TabList>

          <TabPanel>{renderClientAccountPanel(srcAccounts[0], "src", 0)}</TabPanel>
          <TabPanel>{renderAccountPanel(srcAccounts[1], v => {
            const item = controlAccountRawData.find(x => String(x.id) === v);
            updateSrcAcct(1, "accountNo", v);
            updateSrcAcct(1, "accountType", item?.accountType ?? "");
            updateSrcAcct(1, "accountBalance", item?.accountBalance ?? "");
          }, controlAccountOptions)}</TabPanel>
          <TabPanel>{renderCashBookPanel(srcAccounts[2], v => {
            const item = cashBookRawData.find(x => String(x.id) === v);
            updateSrcAcct(2, "cashBook", v);
            updateSrcAcct(2, "accountNo", item?.accountNo ?? "");
            updateSrcAcct(2, "accountBalance", item?.accountBalance ?? "");
          })}</TabPanel>
          <TabPanel>{renderBrokerPanel(srcAccounts[3], v => {
            const item = brokerRawData.find(x => String(x.brokerID) === v);
            updateSrcAcct(3, "brokerName", v);
            updateSrcAcct(3, "accountNo", item?.accAccNo ?? "");
            updateSrcAcct(3, "accountBalance", item?.actualBalance ?? "");
          })}</TabPanel>
        </Tabs>

      {/*  <button
          className="tab-scroll-btn right"
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          disabled={atEnd}
        >
          â€º
        </button>*/}
      </div>
        </div>
        <div>
         <div className="tabs-wrapper">
        {/*<button
          className="tab-scroll-btn left"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          disabled={atStart}
        >
          â€¹
        </button>*/}
        
        
       
      
        <Tabs onSelect={i => setDstTabIdx(i)}>
          <div className="card-divider">Select Destination Account</div>
          <TabList>
            <div ref={tabsRef} className="tabstrip" role="tablist">
              <Tab>Client Account</Tab>
              <Tab>Control Account</Tab>

              <Tab>Cash Book</Tab>
              <Tab>Broker Account</Tab>

            </div>
          </TabList>

          <TabPanel>{renderClientAccountPanel(dstAccounts[0], "dst", 0)}</TabPanel>
          <TabPanel>{renderAccountPanel(dstAccounts[1], v => {
            const item = controlAccountRawData.find(x => String(x.id) === v);
            updateDstAcct(1, "accountNo", v);
            updateDstAcct(1, "accountType", item?.accountType ?? "");
            updateDstAcct(1, "accountBalance", item?.accountBalance ?? "");
          }, controlAccountOptions)}</TabPanel>
          <TabPanel>{renderCashBookPanel(dstAccounts[2], v => {
            const item = cashBookRawData.find(x => String(x.id) === v);
            updateDstAcct(2, "cashBook", v);
            updateDstAcct(2, "accountNo", item?.accountNo ?? "");
            updateDstAcct(2, "accountBalance", item?.accountBalance ?? "");
          })}</TabPanel>
          <TabPanel>{renderBrokerPanel(dstAccounts[3], v => {
            const item = brokerRawData.find(x => String(x.brokerID) === v);
            updateDstAcct(3, "brokerName", v);
            updateDstAcct(3, "accountNo", item?.accAccNo ?? "");
            updateDstAcct(3, "accountBalance", item?.actualBalance ?? "");
          })}</TabPanel>
        </Tabs>

      {/*  <button
          className="tab-scroll-btn right"
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          disabled={atEnd}
        >
          â€º
        </button>*/}
      </div>
        </div>
      </SplitPane>
      </div>

      {/* Account Search Modal */}
      <Modal
        isOpen={showAccountSearch}
        onRequestClose={() => setShowAccountSearch(false)}
        style={{ content: { top: "10%", left: "10%", right: "10%", bottom: "10%", padding: 0, border: "none", borderRadius: 6, overflow: "hidden" }, overlay: { zIndex: 1000, backgroundColor: "rgba(0,0,0,0.45)" } }}
      >
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: "1px solid #e5e7eb", background: "#f9fafb" }}>
            <input
              autoFocus
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") setActiveSearch(searchInput); }}
              placeholder="Search account…"
              style={{ flex: 1, height: 28, fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4, padding: "0 8px" }}
            />
            <button
              onClick={() => setActiveSearch(searchInput)}
              style={{ height: 28, padding: "0 12px", fontSize: 12, background: "#4f46e5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
            >Search</button>
            <button
              onClick={() => setShowAccountSearch(false)}
              style={{ height: 28, padding: "0 10px", fontSize: 12, background: "#e5e7eb", border: "none", borderRadius: 4, cursor: "pointer" }}
            ><FaTimes /></button>
          </div>
          <div style={{ flex: 1, overflow: "auto" }}>
            <CounterSearchGrid
              inputed={activeSearch}
              onSelectAccount={(account) => {
                if (!acctSearchTarget) return;
                const update = acctSearchTarget.pane === "src" ? updateSrcAcct : updateDstAcct;
                const i = acctSearchTarget.idx;
                console.log(`[ClientAccount] ${acctSearchTarget.pane.toUpperCase()} selected:`, account);
                update(i, "id",              account.id               ?? 0);
                update(i, "accountName",      account.name             ?? "");
                update(i, "accountNo",        account.accountNo        ?? "");
                update(i, "clientType",       account.accountTypeName  ?? "");
                update(i, "actualBalance",    account.actualBalance    ?? "");
                update(i, "availableBalance", account.availableBalance ?? "");
                update(i, "custodialGroup",   account.custodialGroup   ?? 0);
                if (i === 0) {
                  const incomingCG = account.custodialGroup ?? 0;
                  const otherCG = acctSearchTarget.pane === "src"
                    ? dstAccounts[0].custodialGroup
                    : srcAccounts[0].custodialGroup;
                  if (incomingCG && otherCG && incomingCG !== otherCG) {
                    setShowCustodialMismatch(true);
                  }
                }
                setShowAccountSearch(false);
                setAcctSearchTarget(null);
              }}
            />
          </div>
        </div>
      </Modal>

      {/* Custodial Group Mismatch Warning */}
      <Modal
        isOpen={showCustodialMismatch}
        onRequestClose={() => setShowCustodialMismatch(false)}
        style={{ content: { top: "35%", left: "50%", transform: "translate(-50%, -50%)", right: "auto", bottom: "auto", width: 380, padding: 0, border: "none", borderRadius: 6 }, overlay: { zIndex: 1100, backgroundColor: "rgba(0,0,0,0.45)" } }}
      >
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20, color: "#ef4444" }}>&#9888;</span>
            <span style={{ fontWeight: 600, fontSize: 14, color: "#111" }}>Custodial Group Mismatch</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#444" }}>
            Source account custodial group is different from destination account custodial group.
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={() => setShowCustodialMismatch(false)}
              style={{ height: 30, padding: "0 16px", fontSize: 13, background: "#4f46e5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
            >OK</button>
          </div>
        </div>
      </Modal>

      {/* Comment Required Warning */}
      <Modal
        isOpen={showCommentRequired}
        onRequestClose={() => setShowCommentRequired(false)}
        style={{ content: { top: "35%", left: "50%", transform: "translate(-50%, -50%)", right: "auto", bottom: "auto", width: 380, padding: 0, border: "none", borderRadius: 6 }, overlay: { zIndex: 1100, backgroundColor: "rgba(0,0,0,0.45)" } }}
      >
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20, color: "#ef4444" }}>&#9888;</span>
            <span style={{ fontWeight: 600, fontSize: 14, color: "#111" }}>Comment Required</span>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: "#444" }}>
            Comment is compulsory for a journal.
          </p>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={() => setShowCommentRequired(false)}
              style={{ height: 30, padding: "0 16px", fontSize: 13, background: "#4f46e5", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}
            >OK</button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default ClientsAdd;
