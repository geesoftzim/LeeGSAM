import React, { useCallback, useEffect, useState, useRef, useMemo } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
import { customizeAmount, customizePrice } from "@/components/utils/formatters";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  GroupPanel,
  Selection,
  Summary,
  GroupItem,
  Editing,
  Grouping,
  Toolbar,
  Item,
  MasterDetail,
  Export,
} from "devextreme-react/data-grid";
import {
  Badge,
  BriefcaseBusiness,
  ChessQueen,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
} from "lucide-react";
import {
  FaSyncAlt,
  FaEdit,
  FaTimes,
  FaCheck,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
  FaChessQueen,
  FaChessKing,
  FaMoneyCheck,
} from "react-icons/fa";
import { IconGitBranch } from "@tabler/icons-react";
import { Button as ShadcnButton } from "@/components/ui/button";
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./EquitiesBrokersListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import GenericTabs from "./GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";
import { da } from "zod/v4/locales";
import InLineOrderDetailsDropdown from "@/components/orders/InLineOrderDetailsDropdown";
import InLineOrderDetailsFields from "@/components/orders/InLineOrderDetailsFields";
import OrderDetailsTexts from "@/components/orders/OrderDetailsTexts";
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";

function SelectedEmployee(props) {
  if (props.employee) {
    return (
      <p id="selected-employee"></p>
    );
  }
  return null;
}

function DetailSection(props) {
  const order = props.data.data;
  const { onDetailContextMenu } = props;

  const handleContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDetailContextMenu) {
      onDetailContextMenu(order, e);
    }
  };

  return (
    <div
      style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9", cursor: "context-menu" }}
      onContextMenu={handleContextMenu}
    >
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
      >
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong> {order.brokerName}</strong>
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong> {order.counter},{order.sharesRemaining}</strong>
          </p>

          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.confirmed == true ? "Confirmed" : "Not Confirmed"}, {order.settled == true ? "Settled" : "Not Settled"}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

function StatusCell(props) {
  const data = props.data;

  if (
    data.confirmed &&
    !data.matured &&
    !data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CheckCircle2 size={20} color="green" />
      </div>
    );
  }

  if (data.rejected) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <XCircle size={20} color="red" />
      </div>
    );
  }

  if (
    data.status == 6 &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <FaChessKing size={20} color="yellow" />
      </div>
    );
  }
  if (
    data.confirmed &&
    data.matured &&
    data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CreditCard size={20} color="green" />
      </div>
    );
  }

  if (
    data.confirmed &&
    data.matured &&
    !data.maturitySettled &&
    !data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BriefcaseBusiness size={20} color="brown" />
      </div>
    );
  }

  if (
    data.status == 7 &&
    data.confirmed &&
    !data.rejected &&
    data.matured &&
    data.maturitySettled &&
    data.maturitySettlementConfirmed
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <RefreshCcw size={20} color="blue" />
      </div>
    );
  }
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span style={{ fontSize: "12px", color: "#999" }}>-</span>
    </div>
  );
}

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");
    exportDataGrid({
      worksheet: worksheet,
      component: e.component,
    }).then(function () {
      workbook.xlsx.writeBuffer().then(function (buffer) {
        saveAs(
          new Blob([buffer], { type: "application/octet-stream" }),
          "DataGrid.xlsx"
        );
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({
      jsPDFDocument: doc,
      component: e.component,
    }).then(() => {
      doc.save("DataGrid.pdf");
    });
  }
}

function EquitiesBrokersListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => {
    setNoteQuantity("");
    setNotePrice("");
    setBrokersCommission("");
    setBrokersNoteNo("");
    setNoteOtherFees("");
    setBookOver(false);
    setRequiresScrip(false);
    setBrokersFees(true);
    setTaxCharge(false);
    setStampDuty(true);
    setCalculationData(null);
    setCalcTrigger((t) => t + 1);
    if (selectedEmployee?.brokerID) {
      setSelectedBroker(Number(selectedEmployee.brokerID));
    } else {
      setSelectedBroker(null);
    }
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
    setCalculationData(null);
  };
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    if (isSearchActive) setIsSearchActive(false);
  };

  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server
  const [selectedOtherAssetType, setSelectedOtherAssetType] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState(null);
  const [selectedBroker, setSelectedBroker] = useState(null);
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(null);
  const [selectedExternalOrderType, setSelectedExternalOrderType] = useState(null);
  const [otherAssetTypeRawData, setOtherAssetTypeRawData] = useState([]);

  // Order Item Details fields
  const [orderQuantity, setOrderQuantity] = useState("");
  const [priceLimit, setPriceLimit] = useState("");

  // Broker's Note Details fields
  const [valueDate, setValueDate] = useState(new Date());
  const [brokersCommission, setBrokersCommission] = useState("");
  const [brokersNoteNo, setBrokersNoteNo] = useState("");
  const [noteQuantity, setNoteQuantity] = useState("");
  const [notePrice, setNotePrice] = useState("");
  const [noteOtherFees, setNoteOtherFees] = useState("");
  const [bookOver, setBookOver] = useState(false);
  const [requiresScrip, setRequiresScrip] = useState(false);

  // Optional Charges
  const [brokersFees, setBrokersFees] = useState(true);
  const [taxCharge, setTaxCharge] = useState(false);
  const [stampDuty, setStampDuty] = useState(true);

  const dataGridRef = useRef(null);
  const genericTabsRef = useRef(null);
  const [calcTrigger, setCalcTrigger] = useState(0);

  useEffect(() => {
    if (!isModalOpen) return;
    const qty = parseFloat(noteQuantity);
    const price = parseFloat(notePrice);
    if (!qty || !price || isNaN(qty) || isNaN(price)) return;

    const timer = setTimeout(async () => {
      setIsCalculating(true);
      try {
        const payload = {
          brokerID: Number(selectedBroker) || 0,
          itemType: Number(selectedExternalOrderType) || 0,
          subTotal: 0,
          quantity: qty,
          price: price,
          brokerCommission: parseFloat(brokersCommission) || 0,
          bookOver: bookOver,
          noTax: !taxCharge,
          noBrokerFees: !brokersFees,
          noStampDuty: !stampDuty,
          noCharge: false,
          otherFees: parseFloat(noteOtherFees) || 0,
          applyAsDealTotal: false,
          currencyID: Number(selectedCurrency) || 0,
        };
        console.log("🧮 [BatchCalculate] payload:", payload);
        const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQBatchCalculate), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json();
        console.log("🧮 [BatchCalculate] response:", result);
        if (result.status === "Ok" && result.data?.[0]) {
          setCalculationData(result.data[0]);
        }
      } catch (err) {
        console.error("❌ BatchCalculate error:", err);
      } finally {
        setIsCalculating(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [isModalOpen, noteQuantity, notePrice, brokersCommission, bookOver, taxCharge, brokersFees, stampDuty, noteOtherFees, selectedBroker, selectedExternalOrderType, selectedCurrency, calcTrigger]);

  const clientParamsState = useSelector((state) => state.clientparams);

  const currencyRawData = clientParamsState?.data?.Currency || [];
  const custodialGroupRawData = clientParamsState?.data?.CustodialGroup || [];
  const externalOrderTypeRawData = clientParamsState?.data?.ExternalOrderType || [];

   const PaymentTypeRawData = clientParamsState?.data?.PaymentType || [];



  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    if (!e.currentSelectedRowKeys?.length) return;
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      if (!employee) return;
      setSelectedEmployee(employee);
      setSelectedRow(employee);
      setgridRowClicked(false);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, [props.onSelectOrder]);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isCreateSaving, setIsCreateSaving] = useState(false);

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

  // Callback to receive calculation data from GenericTabs
  const handleInterestMaturityChange = (data) => {
    console.log("📥 Received calculation data in OrderListGrid:", data);
    setCalculationData(data);
  };

  const [brokersRawData, setBrokersRawData] = useState([]);
  const [stockbrokerRawData, setStockbrokerRawData] = useState([]);
  useEffect(() => {
    if (!isModalOpen) return;
    const currencyID = Number(selectedCurrency) || 0;
    const custodialGroup = Number(selectedCustodialGroup) || 0;
    const payload = { currencyID, custodialGroup };
    const postJson = (url) =>
      fetch(getApiUrl(url), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then((r) => r.json());

    Promise.all([
      postJson(API_CONFIG.EQUITIES_BROKER.EQ_BROKER_ACCOUNT_LIST),
      postJson(API_CONFIG.EQUITIES_BROKER.STOCKBROKER),
    ])
      .then(([accountData, stockData]) => {
        setBrokersRawData(Array.isArray(accountData) ? accountData : accountData?.data || []);
        setStockbrokerRawData(Array.isArray(stockData) ? stockData : stockData?.data || []);
      })
      .catch((err) => {
        console.error("❌ Error fetching broker data:", err);
        setBrokersRawData([]);
        setStockbrokerRawData([]);
      });
  }, [isModalOpen, selectedCurrency, selectedCustodialGroup]);

  const fetchCountersByCurrency = useCallback(async (currencyID) => {
    try {
      const response = await fetch(
        getApiUrl(API_CONFIG.EQUITIES_BROKER.COUNTER_BY_CURRENCY),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currencyID: Number(currencyID) || 0 }),
        }
      );
      if (!response.ok) throw new Error(`Failed to fetch counters: ${response.status}`);
      const data = await response.json();
      setOtherAssetTypeRawData(Array.isArray(data) ? data : data?.data || []);
    } catch (err) {
      console.error("❌ Error fetching counters by currency:", err);
      setOtherAssetTypeRawData([]);
    }
  }, []);

  // Fetch counters on modal open (with current currency or 0)
  useEffect(() => {
    if (!isModalOpen) return;
    fetchCountersByCurrency(selectedCurrency);
  }, [isModalOpen]);
  const currencyOptions = React.useMemo(() => {
    const formatted = currencyRawData.map((item) => ({
      label: item.reason,
      value: item.id,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [currencyRawData]);

  const custodialGroupOptions = React.useMemo(() => {
    const formatted = custodialGroupRawData.map((item) => ({
      label: item.name,
      value: item.id,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);

  const externalOrderTypeOptions = React.useMemo(() => {
    const formatted = externalOrderTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [externalOrderTypeRawData]);

  const paymentTypeOptions = React.useMemo(() => {
    return PaymentTypeRawData.map((item) => ({
      label: item.reason || item.name || `Type ${item.id}`,
      value: item.type,
    }));
  }, [PaymentTypeRawData]);



  const otherAssetTypeOptions = useMemo(() => {
    if (
      !Array.isArray(otherAssetTypeRawData) ||
      otherAssetTypeRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = otherAssetTypeRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted OtherAssetType Options:", formatted);
    return formatted;
  }, [otherAssetTypeRawData]);

  const brokersOptions = useMemo(() => {
    if (
      !Array.isArray(brokersRawData) ||
      brokersRawData.length === 0
    ) {
      console.log("⚠️ No broker data available for dropdown");
      return [];
    }

    const formatted = brokersRawData.map((item) => ({
      label: item.name || `Broker ${item.accountID}`,
      value: String(item.accountID),
    }));
    return formatted;
  }, [brokersRawData]);

  const handleOtherAssetTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedOtherAssetType(numericValue);
    console.log("🎯 Selected Other Asset Type ID:", numericValue);
  };

  const handleCurrencySelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCurrency(numericValue);
    setSelectedCustodialGroup(null);
    setSelectedBroker(null);
    setBrokersCommission("");
    fetchCountersByCurrency(numericValue);
  };

  const handleBrokerSelect = async (newValue) => {
    const numericValue = Number(newValue);
    setSelectedBroker(numericValue);

    // accountID (dropdown value) → id → commission from Stockbroker list
    const accountEntry = brokersRawData.find((x) => x.accountID === numericValue) ?? null;
    const stockEntry   = accountEntry
      ? stockbrokerRawData.find((x) => x.id === accountEntry.id) ?? null
      : null;
    const c = stockEntry?.commission ?? stockEntry?.commissionRate ?? null;

    if (c !== null && c !== "") {
      setBrokersCommission(c.toString());
      return;
    }

    // Commission is null — fall back to setup default
    const currencyReason = currencyRawData.find((x) => x.id === Number(selectedCurrency))?.reason ?? "";
    const isUSD          = /usd/i.test(currencyReason);
    const paramName      = isUSD ? "Stockbrokers commission US$" : "Stockbrokers commission";
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.PARAMETERS_DEFAULTING), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name: paramName }),
      });
      const json = await res.json();
      const defaultCommission = json?.data?.numericValue ?? json?.data?.[0]?.numericValue ?? "";
      setBrokersCommission(defaultCommission !== "" ? String(defaultCommission) : "");
    } catch (e) {
      console.error("ParametersDefaulting fetch error:", e);
      setBrokersCommission("");
    }
  };

  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("🎯 Selected Custodial Group ID:", numericValue);
  };

  const handleExternalOrderTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedExternalOrderType(numericValue);
    console.log("🎯 Selected External Order Type ID:", numericValue);
  };

  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        filter: props.filters?.showFilters,
      };

      console.log(
        "📋 PLACEMENT LIST PAYLOAD:",
        JSON.stringify(orderListPayload, null, 2)
      );

      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES_BROKER.BROKERS_LIST),
        orderListPayload
      );

      console.log("📥 Refetch response:", response);

      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
        console.log("✅ Placement List Data:", response.data.data);
      } else {
        console.warn("No data found in response");
        setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error fetching placement list:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.filters?.showFilters]);

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [settleRow, setSettleRow] = useState(null);
  const [batchDetails, setBatchDetails] = useState(null);
  const [batchDetailsLoading, setBatchDetailsLoading] = useState(false);
  const [settleSaving, setSettleSaving] = useState(false);
  const [balancingAccountOptions, setBalancingAccountOptions] = useState([]);
  const [settleReferenceNo, setSettleReferenceNo] = useState("");
  const [settleDateSettled, setSettleDateSettled] = useState(new Date());
  const [settlePaymentType, setSettlePaymentType] = useState("");
  const [settleBalancingAccount, setSettleBalancingAccount] = useState("");

  const [isUndoConfirmOpen, setIsUndoConfirmOpen] = useState(false);
  const [undoRow, setUndoRow] = useState(null);
  const [undoSaving, setUndoSaving] = useState(false);

  const [isRejectConfirmOpen, setIsRejectConfirmOpen] = useState(false);
  const [rejectRow, setRejectRow] = useState(null);

  const [isRejectReasonModalOpen, setIsRejectReasonModalOpen] = useState(false);
  const [rejectReasonSelected, setRejectReasonSelected] = useState("");
  const [rejectReasonText, setRejectReasonText] = useState("");
  const [rejectReasonSaving, setRejectReasonSaving] = useState(false);

  const rejectionReasonOptions = clientParamsState?.data?.RejectionReasonType || [];

  const handleCreateSave = useCallback(async () => {
    if (!calculationData) return;
   /* if (!selectedBroker || Number(selectedBroker) === 0) {
      alert("Please select a Broker before saving.");
      return;
    }
    if (!selectedEmployee?.accountID) {
      alert("No account selected. Please select an order from the grid first.");
      return;
    }*/
    setIsCreateSaving(true);
    try {
      const payload = {
        orderItemID: 0,//Number(selectedEmployee?.orderItemID) || 0,
        batchType: Number(selectedExternalOrderType) || 0,
        brokerID: Number(selectedBroker) || 0,
        accountID: Number(selectedBroker) || 0,// Number(selectedEmployee?.accountID) || 0,
        batchNo: brokersNoteNo || "",
        valueDate: valueDate instanceof Date ? valueDate.toISOString() : new Date(valueDate).toISOString(),
        counterID: Number(selectedOtherAssetType) || 0,
        quantity: parseFloat(noteQuantity) || 0,
        price: parseFloat(notePrice) || 0,
        tax: calculationData.tax || 0,
        vat: calculationData.vat || 0,
        tranCharge: calculationData.tranCharge || 0,
        brokersFee: calculationData.brokersFees || 0,
        nmi: calculationData.nmi || 0,
        requiresScrip: requiresScrip,
        category: Number(selectedCustodialGroup) || 0,
        otherFees: calculationData.otherFees || 0,
        stampDuty: calculationData.stampDuty || 0,
        securityLevy: calculationData.securitiesCommisionLevy || 0,
        investorLevy: calculationData.investorProtectionLevy || 0,
        zseLevy: calculationData.zseLevy || 0,
        csdLevy: calculationData.csdLevy || 0,
        stockExchangeCommission: calculationData.stockExchangeCommission || 0,
        securitiesExchangeCommission: calculationData.securitiesExchangeCommission || 0,
        currencyID: Number(selectedCurrency) || 0,
      };
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.BROKERS_NOTES_BATCH_CREATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        handleCloseModal();
        refetchGridData();
      } else {
        alert(result.message || "Failed to create broker's note.");
      }
    } catch (err) {
      console.error("❌ BatchCreate error:", err);
      alert("An error occurred while creating the broker's note.");
    } finally {
      setIsCreateSaving(false);
    }
  }, [
    calculationData, selectedEmployee, selectedExternalOrderType, selectedOtherAssetType,
    selectedCustodialGroup, selectedCurrency, brokersNoteNo, valueDate,
    noteQuantity, notePrice, requiresScrip, handleCloseModal, refetchGridData,
  ]);

  const handleSettleSave = useCallback(async () => {
    const batchID = settleRow?.batchID;
    if (!batchID) return;
    setSettleSaving(true);
    try {
      const payload = {
        batchID: Number(batchID),
        settledDate: settleDateSettled instanceof Date
          ? settleDateSettled.toISOString()
          : new Date(settleDateSettled).toISOString(),
        refNo: settleReferenceNo || "",
        balancingAccountID: Number(settleBalancingAccount) || 0,
        paymentType: Number(settlePaymentType) || 0,
      };
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SETTLE_BATCH), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        await Promise.all([
          fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SET_BATCH_SETTLED_STATUS), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ batchID: Number(batchID), statusValue: true }),
          }),
          fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SETTLE_SHARE_DEAL), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              batchID: Number(batchID),
              settled: true,
              paymentType: Number(settlePaymentType) || 0,
              valueDate: payload.settledDate,
            }),
          }),
        ]);
        setIsSettleModalOpen(false);
        refetchGridData();
      } else {
        alert(result.message || "Failed to settle broker's note.");
      }
    } catch (err) {
      console.error("❌ Error settling batch:", err);
      alert("An error occurred while settling the broker's note.");
    } finally {
      setSettleSaving(false);
    }
  }, [settleRow, settleDateSettled, settleReferenceNo, settleBalancingAccount, settlePaymentType, refetchGridData]);

  const handleSettleBrokersNote = useCallback(async (rowData) => {
    console.log("✅ Settle Brokers Note clicked for:", rowData);
    setSettleRow(rowData);
    setBatchDetails(null);
    setBalancingAccountOptions([]);
    setSettleReferenceNo("");
    setSettleDateSettled(new Date());
    setSettlePaymentType("");
    setSettleBalancingAccount("");
    setIsSettleModalOpen(true);

    const batchID = rowData?.batchID;
    if (!batchID) return;
    setBatchDetailsLoading(true);
    try {
      // Fetch batch details
      const detailRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.BATCH_DETAILS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID }),
      });
      const detailResult = await detailRes.json();
      if (detailResult.status === "Ok" && detailResult.data?.length > 0) {
        const detail = detailResult.data[0];
        setBatchDetails(detail);

        // Fetch balancing accounts using currencyID from batch details
        const currencyID = detail.currencyID;
        console.log("🎯 Batch Currency IDYYYYY:", currencyID);
        if (currencyID) {
          const acctRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.FILTERED_BANK_ACCOUNTS), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currencyID }),
          });
          console.log("📥 Balancing accounts response:", acctRes);
          const acctResult = await acctRes.json();
          if (acctResult.status === "Ok" && acctResult.data) {
            setBalancingAccountOptions(
              acctResult.data.map((a) => ({
                label: a.longAccountNo || a.accountNo,
                value: a.id,
              }))
            );
          }
        }
      }
    } catch (err) {
      console.error("❌ Error fetching settle modal data:", err);
    } finally {
      setBatchDetailsLoading(false);
    }
  }, []);

  const handleUndoSettlement = useCallback((rowData) => {
    setUndoRow(rowData);
    setIsUndoConfirmOpen(true);
  }, []);

  const handleUndoConfirmYes = useCallback(async () => {
    const batchID = undoRow?.batchID;
    if (!batchID) return;
    setUndoSaving(true);
    try {
      await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SET_BATCH_SETTLED_STATUS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID: Number(batchID), statusValue: false }),
      });
      setIsUndoConfirmOpen(false);
      refetchGridData();
    } catch (err) {
      console.error("❌ Error undoing settlement:", err);
      alert("An error occurred while undoing the settlement.");
    } finally {
      setUndoSaving(false);
    }
  }, [undoRow, refetchGridData]);

  const handleReverseBatchRejection = useCallback(async () => {
    if (!rejectRow) return;
    try {
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_BATCH_REJECT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID: rejectRow.batchID }),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        setRejectRow(null);
        refetchGridData();
        if (props.onConfirmed) props.onConfirmed();
      } else {
        alert(result.message || "Failed to reverse batch rejection.");
      }
    } catch (err) {
      console.error("❌ Reverse batch rejection error:", err);
      alert("An error occurred while reversing the rejection.");
    }
  }, [rejectRow, refetchGridData, props.onConfirmed]);

  const handleRejectReasonSave = useCallback(async () => {
    if (!rejectRow) return;
    const reason = rejectReasonSelected || rejectReasonText;
    if (!reason.trim()) {
      alert("Please select or enter a rejection reason.");
      return;
    }
    setRejectReasonSaving(true);
    try {
      // 1. Save rejection reason on the batch
      const reasonRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SET_REJECTION_REASON), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rejectRow.batchID,
          rejectionReason: reason,
          transaction: false,
          batch: true,
          allocation: false,
          allocations: false,
          unitDeal: false,
          unitTransfer: false,
          propertyDeal: null,
          propertyUnitDeal: null,
        }),
      });
      const reasonResult = await reasonRes.json();
      if (reasonResult.status !== "Ok") {
        alert(reasonResult.message || "Failed to save rejection reason.");
        return;
      }

      // 2. Toggle batch rejected status
      const rejectRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_BATCH_REJECT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID: rejectRow.batchID }),
      });
      const rejectResult = await rejectRes.json();
      if (rejectResult.status === "Ok") {
        setIsRejectReasonModalOpen(false);
        setRejectRow(null);
        refetchGridData();
        if (props.onConfirmed) props.onConfirmed();
      } else {
        alert(rejectResult.message || "Failed to reject broker's note.");
      }
    } catch (err) {
      console.error("❌ Reject broker's note error:", err);
      alert("An error occurred while rejecting the broker's note.");
    } finally {
      setRejectReasonSaving(false);
    }
  }, [rejectRow, rejectReasonSelected, rejectReasonText, refetchGridData]);

  const handleConfirmBrokersNote = useCallback(async (rowData) => {
    try {
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_BATCH_CONFIRM), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID: rowData.batchID, confirm: true }),
      });
      const result = await res.json();
      if (result.status === "Error") {
        alert("Error: " + result.message);
        return;
      }
      refetchGridData();
      if (props.onConfirmed) props.onConfirmed();
    } catch (err) {
      alert("Failed to confirm brokers note: " + err.message);
    }
  }, [refetchGridData, props.onConfirmed]);

  const handleConfirmSettlement = useCallback(async (rowData) => {
    if (!rowData.settled || rowData.settlementConfirmed) return;
    try {
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_CONFIRM_BATCH_SETTLEMENT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchID: rowData.batchID, sendSMS: false }),
      });
      const result = await res.json();
      if (result.status === "Error") {
        alert("Error: " + result.message);
        return;
      }
      refetchGridData();
    } catch (err) {
      alert("Failed to confirm settlement: " + err.message);
    }
  }, [refetchGridData]);

  const handleUnConfirmBrokersNote = useCallback((rowData) => {
    setRejectRow(rowData);
    setIsRejectConfirmOpen(true);
  }, []);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

  const doEditSelected = useCallback(() => {
    if (selectedRow) {
      console.log("Editing:", selectedRow);
      // TODO: Implement edit logic
      return;
    }
    if (selectedEmployee) {
      console.log("Editing:", selectedEmployee);
      // TODO: Implement edit logic
      return;
    }
    alert("Please select a row before clicking Edit.");
  }, [selectedRow, selectedEmployee]);

  const onRowClick = useCallback((e) => {
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        console.log("✅ Right-click detected on row:", e.data);
        setSelectedRow(e.data);
        const gridInstance = dataGridRef.current?.instance;
        if (gridInstance) {
          gridInstance.selectRowsByIndexes([e.rowIndex]);
        }
        const contextMenuInstance = contextMenuRef.current?.instance;
        if (contextMenuInstance) {
          console.log(
            "📍 Showing context menu at:",
            e.event.pageX,
            e.event.pageY
          );
          contextMenuInstance.show({
            x: e.event.pageX,
            y: e.event.pageY,
          });
        } else {
          console.error("❌ Context menu instance not found");
        }
      }
    } else if (e.data) {
      setSelectedRow(e.data);
    }
  }, []);

  const handleAddToPending = useCallback(async (rowData) => {
    try {
      const payload = {
        batchID: rowData.batchID || 0,
        requiresScrip: true,
      };
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_UPDATE_REQUIRES_SCRIP), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        refetchGridData();
      } else {
        alert(result.message || "Failed to add to pending.");
      }
    } catch (err) {
      console.error("Error adding to pending:", err);
      alert("An error occurred while adding to pending.");
    }
  }, [refetchGridData]);

  const handleRemoveFromPending = useCallback(async (rowData) => {
    try {
      const payload = {
        batchID: rowData.batchID || 0,
        requiresScrip: false,
      };
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_UPDATE_REQUIRES_SCRIP), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        refetchGridData();
      } else {
        alert(result.message || "Failed to remove from pending.");
      }
    } catch (err) {
      console.error("Error removing from pending:", err);
      alert("An error occurred while removing from pending.");
    }
  }, [refetchGridData]);

  const handlePrintLetterToBroker = useCallback(async (rowData) => {
    try {
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.LETTER_TO_BROKER), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify({ dealId: rowData.batchID }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const pdfBlob = await response.blob();

      if (pdfBlob.type !== "application/pdf") {
        const text = await pdfBlob.text();
        console.warn("Response is not a PDF:", text.substring(0, 200));
        throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
      }

      const blobUrl = URL.createObjectURL(pdfBlob);
      const newTab = window.open(blobUrl, "_blank");
      if (newTab) {
        newTab.onload = () => setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      } else {
        alert("Popup blocked! Please allow popups for this site.");
        URL.revokeObjectURL(blobUrl);
      }
    } catch (error) {
      console.error("Error fetching letter to broker PDF:", error);
      alert("Failed to load PDF: " + error.message);
    }
  }, []);

  const workdateState = useSelector((state) => state.workdateparams)
  const workdate = workdateState?.workdate || " "
  const buildContextMenuItems = useCallback((data) => {
    const isConfirmed = data.confirmed === true;
    const isRejected = data.rejected === true;
    const isSettled = data.settled === true;
    const isSettlementConfirmed = data.settlementConfirmed === true;
    const isMatured = data.matured === true;
    const isMaturitySettled = data.maturitySettled === true;
    const isMaturitySettlementConfirmed = data.maturitySettlementConfirmed === true;
    const status = data.status;
    const allocatedShares = data.allocatedShares;

    return [
      {
        text: "Settle Brokers Note",
        icon: "plus",
        disabled: !(isConfirmed && !isSettled),
        onClick: () => handleSettleBrokersNote(data),
      },
      {
        text: "Undo Settlement",
        icon: "forward",
        disabled: !(status === 6 || status === 7),
        onClick: () => handleUndoSettlement(data),
      },
      {
        text: "Confirm Brokers Note",
        onClick: () => handleConfirmBrokersNote(data),
      },
      {
        text: "Confirm Settlement",
        disabled: !(data.unallocatedShares === 0 && status === 6),
        onClick: () => handleConfirmSettlement(data),
      },
      {
        text: "Reject",
        onClick: () => handleUnConfirmBrokersNote(data),
      },
      {
        text: "Print Letter to Broker",
        icon: "print",
        onClick: () => handlePrintLetterToBroker(data),
      },
      {
        text: "Add To Pending",
        icon: "plus",
        disabled: data.requiresScrip === true,
        onClick: () => handleAddToPending(data),
      },
      {
        text: "Remove From Pending",
        icon: "minus",
        disabled: (data.requiresScrip === true && data.unscripped > 0),
        onClick: () => handleRemoveFromPending(data),
      },
      {
        text: "Export to Excel",
        icon: "export",
        onClick: () => handleExportToExcel(data),
      }
    ];
  }, [handleSettleBrokersNote, handleUndoSettlement, handleConfirmBrokersNote, handleConfirmSettlement, handleUnConfirmBrokersNote, handleExportToExcel, handlePrintLetterToBroker, handleAddToPending, handleRemoveFromPending]);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      if (e.row && e.row.rowType === "data") {
        const items = buildContextMenuItems(e.row.data);
        e.items.push(...items);
        setSelectedRow(e.row.data);
      }
    },
    [
      buildContextMenuItems,
      handleNewOrder,
      handleSettleBrokersNote,
      handleUndoSettlement,
      handleConfirmBrokersNote,
      handleConfirmSettlement,
      handleUnConfirmBrokersNote,
      handleExportToExcel,
    ]
  );

  const handleDetailContextMenu = useCallback(
    (rowData, e) => {
      console.log("✅ Right-click on DetailSection for:", rowData);
      setSelectedRow(rowData);

      const items = buildContextMenuItems(rowData);
      setContextMenuItems(items);

      const contextMenuInstance = contextMenuRef.current?.instance;
      if (contextMenuInstance) {
        contextMenuInstance.option("items", items);
        console.log("📍 Showing context menu at:", e.pageX, e.pageY);
        contextMenuInstance.show({ x: e.pageX, y: e.pageY });
      } else {
        console.error("❌ Context menu instance not found");
      }
    },
    [buildContextMenuItems]
  );


  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleNewOrder(selectedRow);
            break;
          case "Settle Brokers Note":
            handleSettleBrokersNote(selectedRow);
            break;
          case "Undo Settlement":
            handleUndoSettlement(selectedRow);
            break;
          case "Confirm Brokers Note":
            handleConfirmBrokersNote(selectedRow);
            break;
          case "Confirm Settlement":
            handleConfirmSettlement(selectedRow);
            break;
          case "Un Confirm Brokers Note":
            handleUnConfirmBrokersNote(selectedRow);
            break;
          case "Export to Excel":
            handleExportToExcel(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [
      selectedRow,
      handleNewOrder,
      handleSettleBrokersNote,
      handleUndoSettlement,
      handleConfirmBrokersNote,
      handleConfirmSettlement,
      handleUnConfirmBrokersNote,
      handleExportToExcel,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: props.filters.showFilters,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(

          getApiUrl(API_CONFIG.EQUITIES_BROKER.BROKERS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ Order List Data:", response.data.data);
        } else {
          console.warn("No data found in response");
          setRawData([]);
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [props.filters.showFilters]);

  // ✅ Filter effect - shows filtering indicator
  useEffect(() => {
    if (rawData.length === 0) return;

    const applyFilters = () => {
      // ✅ Only show filtering indicator if filters are actually being applied
      const hasActiveFilters =
        props.filters &&
        (props.filters.showConfirmed ||
          props.filters.showRejected ||
          props.filters.showRejectedAllocation ||
          props.filters.showMatured ||
          props.filters.showMaturedAllocation ||
          props.filters.showTerminated ||
          props.filters.fromDate ||
          props.filters.toDate);

      if (hasActiveFilters) {
        setIsFiltering(true);
      }

      setTimeout(
        () => {
          let filteredData = rawData;

          if (hasActiveFilters) {
            filteredData = rawData.filter((order) => {
              let passesFilter = false;

              const hasStatusFilter =
                props.filters.showConfirmed ||
                props.filters.showRejected ||
                props.filters.showMatured ||
                props.filters.showMaturedAllocation ||
                props.filters.showRejectedAllocation ||
                props.filters.showTerminated;

              if (hasStatusFilter) {
                if (props.filters.showConfirmed && order.confirmed === true) {
                  passesFilter = true;
                }
                if (props.filters.showRejected && order.rejected === true) {
                  passesFilter = true;
                }
                if (props.filters.showMatured && order.matured === true) {
                  passesFilter = true;
                }
                if (props.filters.showTerminated && order.terminated === true) {
                  passesFilter = true;
                }
              } else {
                passesFilter = true;
              }

              if (
                passesFilter &&
                (props.filters.fromDate || props.filters.toDate)
              ) {
                const orderDate = new Date(order.creationDate);

                if (props.filters.fromDate) {
                  const fromDate = new Date(props.filters.fromDate);
                  fromDate.setHours(0, 0, 0, 0);
                  if (orderDate < fromDate) {
                    passesFilter = false;
                  }
                }

                if (props.filters.toDate && passesFilter) {
                  const toDate = new Date(props.filters.toDate);
                  toDate.setHours(23, 59, 59, 999);
                  if (orderDate > toDate) {
                    passesFilter = false;
                  }
                }
              }

              return passesFilter;
            });
          }

          setApiData(filteredData);
          console.log("✅ Filtered Data:", filteredData.length, "records");
          setIsFiltering(false);
        },
        hasActiveFilters ? 100 : 0
      ); // ✅ No delay if no filters
    };

    applyFilters();
  }, [props.filters, rawData]);

  const contextMenuRef = useRef(null);
  const [contextMenuItems, setContextMenuItems] = useState([]);

  return (
    <div className="App" style={{ position: "relative" }}>
      {/* ✅ Loading Panel - for initial data fetch */}
      <LoadPanel
        visible={isLoading}
        message="Loading ..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.5)"
      />

      {/* ✅ Filtering Panel - for client-side filtering */}
      <LoadPanel
        visible={isFiltering}
        message="Applying filters..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(33,150,243,0.2)"
        height={80}
      />

      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="batchID"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)" // Grid Fixed Height
      >
        <ColumnChooser enabled={true} mode="select" />
        <Column
          dataField="confirmed"
          caption="Status"
          width={40}
          allowHiding={true}
          visible={true}
          cellRender={StatusCell}
          allowSorting={false}
        ></Column>

        <Column dataField="batchID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="batchNo"
          caption="Note No"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="creationDate"
          caption="Creation Date"
          allowHiding={true}
          visible={true}
          width={120}
        ></Column>
        <Column
          dataField="valueDate"
          caption="Value Date"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settled"
          caption="Settled"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="confirmedDate"
          caption="Confirmed Date"
          allowHiding={true}
          visible={true}
          width={120}
        ></Column>
        <Column dataField="userID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="userName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="instrumentID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="rate" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="nominal"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="price" allowHiding={true} visible={true} width={120} customizeText={customizePrice}>
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityValue"
          allowHiding={true}
          visible={true}
          width={120}
          customizeText={customizeAmount}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="netMaturityValue"
          allowHiding={true}
          visible={true}
          width={120}
          customizeText={customizeAmount}
        >
          <RequiredRule />
        </Column>
        <Column dataField="tax" allowHiding={true} visible={true} width={100}>
          <RequiredRule />
        </Column>
        <Column
          dataField="exposureName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="interest"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="rejected"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="matured"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="secured"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="prescribed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rollover"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentReferenceNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="tradingCounterpart"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settled"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settlementConfirmed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="settlementDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityCounterpart"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettlementDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentReferenceNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentType"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettled"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturitySettlementConfirmed"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="yieldRate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discountRate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="isDiscountToYield"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="profit"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="amount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="commissionPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="commission"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminated"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminationSourceDealID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rolloverSourceDealID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="isPriceToValue"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceOrderID"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceAllocationOrderID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="sourceAllocationOrderItemID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="daysToRun"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="yieldToMaturity"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="currencyID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="custodialGroup" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="currCode"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column dataField="annum" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="securityValue"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTypeName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentLimit"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedAreaPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedVolumePercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentActualLimit"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="instrumentTradedPercentage"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="rateTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="discountTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityPaymentTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="tenor" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="summary"
          allowHiding={true}
          visible={true}
          width={200}
        >
          <RequiredRule />
        </Column>
        <Column dataField="status" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="orderNo"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="arrangementFee"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="arrangementFeeRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="managementFee"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="managementFeeRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="takeOn" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="differentialInterest"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="differentialInterestRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="terminationComment"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <MasterDetail
          enabled={true}
          render={(detailData) => (
            <DetailSection
              data={detailData}
              onDetailContextMenu={handleDetailContextMenu}
            />
          )}
          defaultExpandedRows={[]}
          autoExpandAll={true}
        />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />

        <Selection mode="single" />

        <Toolbar>
          <Item name="groupPanel" />

          <Item location="before">
            <Button
              className="refresh-button"
              icon="refresh"
              hint="Refresh"
              onClick={() => {
                console.log("Refresh clicked");
                refetchGridData();
              }}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="unselectall"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>
         


          <Item location="before">
            <Button
              className="check-button"
              icon="check"
              hint="CONFIRM"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
            />
          </Item>
          <Item location="before">
            <Button
              className="revert-button"
              icon="revert"
              hint="Reject"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
            />
          </Item>

          <Item name="addRowButton" showText="always" location="before" />
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        items={contextMenuItems}
        onItemClick={onContextMenuItemClick}
      />

      <SelectedEmployee employee={selectedEmployee} />

      {/* Premium Enterprise Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Create Brokers Note
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">

          {/* ── Order Item Details ─────────────────────────────────── */}
          <div className="card-divider2">Order Item Details</div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-6">
            {/* Currency | Internal Order */}
            <div>
              <InLineOrderDetailsDropdown name="Currency" value={selectedCurrency || ""} options={currencyOptions} onSelect={handleCurrencySelect} />
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600 cursor-pointer hover:underline">Internal Order</span>
            </div>

            {/* Counter | Commission */}
            <div>
              <InLineOrderDetailsDropdown name="Counter" value={selectedOtherAssetType || ""} options={otherAssetTypeOptions} onSelect={handleOtherAssetTypeSelect} />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Commission</span>
              <span className="font-medium text-blue-600">
                {brokersCommission !== "" ? brokersCommission : "—"}
              </span>
            </div>

            {/* Custodial Group */}
            <div className="col-span-2">
              <InLineOrderDetailsDropdown name="Custodial Group" value={selectedCustodialGroup || ""} options={custodialGroupOptions} onSelect={handleCustodialGroupSelect} />
            </div>

            {/* Broker */}
            <div className="col-span-2">
              <InLineOrderDetailsDropdown name="Broker" value={selectedBroker || ""} options={brokersOptions} onSelect={handleBrokerSelect} />
            </div>

            {/* Order Type */}
            <div className="col-span-2">
              <InLineOrderDetailsDropdown name="Order Type" value={selectedExternalOrderType || ""} options={externalOrderTypeOptions} onSelect={handleExternalOrderTypeSelect} />
            </div>

            {/* Quantity | Value */}
            {/*<div>
              <InLineOrderDetailsFields name="Quantity" value={orderQuantity} onInput={(e) => setOrderQuantity(e.target.value)} placeholder="" />
            </div>*/}
             <div className="flex items-center">
              <span className="text-xs text-blue-600">Qantity</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Value</span>
            </div>

            {/* Shares Actioned | Outstanding */}
            <div className="flex items-center gap-3 text-xs">
              <span className="w-32 text-right text-slate-500">Shares Actioned</span>
              <span className="text-slate-700">{selectedRow?.actionedQuantity ?? "—"}</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Outstanding: {selectedRow?.outstandingQuantity ?? "—"}</span>
            </div>

            {/* Amount Actioned | Outstanding */}
            <div className="flex items-center gap-3 text-xs">
              <span className="w-32 text-right text-slate-500">Amount Actioned</span>
              <span className="text-slate-700">{selectedRow?.actionedAmount ?? "—"}</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Outstanding: {selectedRow?.outstandingAmount ?? "—"}</span>
            </div>

            {/* Price Limit 
            <div className="col-span-2 mb-6">
              <InLineOrderDetailsFields name="Price Limit" value={priceLimit} onInput={(e) => setPriceLimit(e.target.value)} placeholder="" />
            </div>*/}
            <div className="flex items-center gap-3 text-xs">
              <span className="w-32 text-right text-slate-500">Price Limit</span>
              <span className="text-slate-700">{selectedRow?.priceLimit ?? "—"}</span>
            </div>
          </div>

          {/* ── Broker's Note Details ──────────────────────────────── */}
          <div className="card-divider2 mt-3">Broker's Note Details</div>

          <div className="flex gap-4">
            {/* Left: inputs + checkboxes */}
            <div className="flex-1 min-w-0 space-y-1.5">
              <InLineDatePickerFields name="Value Date" value={valueDate} onDateChange={setValueDate} />
              <InLineOrderDetailsFields name="Broker's Commission" value={brokersCommission} onInput={(e) => setBrokersCommission(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Broker's Note No." value={brokersNoteNo} onInput={(e) => setBrokersNoteNo(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Quantity" value={noteQuantity} onInput={(e) => setNoteQuantity(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Price" value={notePrice} onInput={(e) => setNotePrice(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Other Fees" value={noteOtherFees} onInput={(e) => setNoteOtherFees(e.target.value)} placeholder="" />

              {/* Book Over / Requires Scrip */}
              <div className="flex items-center gap-2 pl-[136px] pt-1">
                <input type="checkbox" id="bookOver" checked={bookOver} onChange={(e) => setBookOver(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                <label htmlFor="bookOver" className="text-xs cursor-pointer">Book Over</label>
              </div>
              <div className="flex items-center gap-2 pl-[136px]">
                <input type="checkbox" id="requiresScrip" checked={requiresScrip} onChange={(e) => setRequiresScrip(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                <label htmlFor="requiresScrip" className="text-xs cursor-pointer">Requires Scrip</label>
              </div>

              {/* Optional Charges */}
              <div className="pl-[136px] pt-1">
                <div className="text-xs font-semibold text-slate-600 mb-1">Optional Charges</div>
                {[
                  ["brokersFees",  "Broker's Fees", brokersFees, setBrokersFees],
                  ["taxCharge",    "Tax",            taxCharge,   setTaxCharge],
                  ["stampDuty",    "Stamp Duty",     stampDuty,   setStampDuty],
                ].map(([id, label, val, setter]) => (
                  <div key={id} className="flex items-center gap-2 mb-0.5">
                    <input type="checkbox" id={id} checked={val} onChange={(e) => setter(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                    <label htmlFor={id} className="text-xs cursor-pointer">{label}</label>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: scrollable calculated values */}
            <div className="w-56 border border-slate-200 rounded overflow-y-auto" style={{ maxHeight: 420 }}>
              {isCalculating && (
                <div className="text-xs text-slate-500 text-center py-2">Calculating...</div>
              )}
              {[
                ["Subtotal",                      calculationData?.subtotal],
                ["Quantity",                       calculationData?.quantity],
                ["Broker Commission",              calculationData?.brokerCommission],
                ["Brokers Fees",                   calculationData?.brokersFees],
                ["Tax",                            calculationData?.tax],
                ["VAT",                            calculationData?.vat],
                ["Transaction Charge",             calculationData?.tranCharge],
                ["Stamp Duty",                     calculationData?.stampDuty],
                ["Securities Commission Levy",     calculationData?.securitiesCommisionLevy],
                ["Investor Protection Levy",       calculationData?.investorProtectionLevy],
                ["ZSE Levy",                       calculationData?.zseLevy],
                ["CSD Levy",                       calculationData?.csdLevy],
                ["Other Fees",                     calculationData?.otherFees],
                ["Stock Exchange Commission",      calculationData?.stockExchangeCommission],
                ["Securities Exchange Commission", calculationData?.securitiesExchangeCommission],
                ["Deal Amount",                    calculationData?.netAmount],
                ["NMI",                            calculationData?.nmi],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center px-2 py-0.5 border-b border-slate-100 text-xs">
                  <span className="text-slate-600">{label}</span>
                  <span className="text-slate-800 font-medium ml-2 min-w-[60px] text-right">
                    {val !== undefined && val !== null ? formatCurrency(val) : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Action Buttons ─────────────────────────────────────── */}
          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isCreateSaving || !calculationData}
              onClick={handleCreateSave}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {isCreateSaving ? "Saving..." : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Settle Broker's Note Modal ───────────────────────────── */}
      <Modal
        isOpen={isSettleModalOpen}
        onRequestClose={() => setIsSettleModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Settle Broker's Note
          </h2>
          <button className="modal-close-btn" onClick={() => setIsSettleModalOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Broker's Note Details — read-only summary from API */}
          <div className="card-divider2">Broker's Note Details</div>
          {batchDetailsLoading ? (
            <div className="flex items-center justify-center py-4 text-xs text-slate-500">Loading...</div>
          ) : (
            <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-xs px-2 py-2 mb-10">
              <div className="flex gap-2">
                <span className="text-slate-500">Note No.</span>
                <span className="font-semibold text-slate-800">{batchDetails?.batchNo || "—"}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Value Date</span>
                <span className="font-medium text-blue-600">{batchDetails?.valueDate ? new Date(batchDetails.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Counter</span>
                <span className="font-semibold text-slate-800">{batchDetails?.name || "—"}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Broker</span>
                <span className="font-semibold text-blue-600">{batchDetails?.bRokerName || "—"}</span>
              </div>
              <div />
              <div className="flex gap-2">
                <span className="text-slate-500">Category</span>
                <span className="font-semibold text-slate-800">{batchDetails?.scripCategoryName || "—"}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Type</span>
                <span className="font-medium text-blue-600">{batchDetails?.batchTypeName || "—"}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Quantity</span>
                <span className="font-medium text-blue-600">
                  {batchDetails?.purchaseQuantity != null ? Number(batchDetails.purchaseQuantity).toLocaleString() : "—"}
                </span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500">Unallocated</span>
                <span className="font-medium text-slate-800">{batchDetails?.unallocatedShares ?? 0}</span>
              </div>
            </div>
          )}

          {/* Settlement Details — editable */}
          <div className="card-divider2 mt-4">Settlement Details</div>
          <div className="space-y-2 mt-2">
            <div className="flex items-center gap-3 text-xs px-2">
              <span className="w-32 text-right text-slate-500">Settlement Date</span>
              <span className="font-medium text-slate-800">
                {batchDetails?.settlementDate ? new Date(batchDetails.settlementDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
              </span>
            </div>
            <InLineOrderDetailsFields
              name="Reference No."
              value={settleReferenceNo}
              onInput={(e) => setSettleReferenceNo(e.target.value)}
              placeholder=""
            />
            <InLineDatePickerFields
              name="Date Settled"
              value={settleDateSettled}
              onDateChange={setSettleDateSettled}
            />
            <InLineOrderDetailsDropdown
              name="Payment Type"
              value={settlePaymentType}
              options={paymentTypeOptions}
              onSelect={setSettlePaymentType}
            />
            <InLineOrderDetailsDropdown
              name="Balancing Account"
              value={settleBalancingAccount}
              options={balancingAccountOptions}
              onSelect={setSettleBalancingAccount}
            />
          </div>

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={settleSaving}
              onClick={handleSettleSave}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {settleSaving ? "Saving..." : "Save"}
            </ShadcnButton>
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              disabled={settleSaving}
              onClick={() => setIsSettleModalOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Reject Confirmation ──────────────────────────────────── */}
      <Modal
        isOpen={isRejectConfirmOpen}
        onRequestClose={() => setIsRejectConfirmOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaTimes /> {rejectRow?.rejected ? "Reverse Confirmation" : "Reject Broker's Note"}
          </h2>
          <button className="modal-close-btn" onClick={() => setIsRejectConfirmOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div className="flex items-center gap-4 mb-6">
            <span style={{ fontSize: 36, color: "#f5a623" }}>⚠</span>
            <span className="text-sm">
              {rejectRow?.rejected
                ? "Are you sure you want to reverse confirmation of this broker's note?"
                : "Are you sure you want to reject this broker's note?"}
            </span>
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setIsRejectConfirmOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> No
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                setIsRejectConfirmOpen(false);
                if (rejectRow?.rejected) {
                  handleReverseBatchRejection();
                } else {
                  setRejectReasonSelected("");
                  setRejectReasonText("");
                  setIsRejectReasonModalOpen(true);
                }
              }}
            >
              <FaCheck className="w-4 h-4 mr-2" />
              {rejectRow?.rejected ? "Yes, Reverse" : "Yes, Reject"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Undo Settlement Confirmation ─────────────────────────── */}
      <Modal
        isOpen={isUndoConfirmOpen}
        onRequestClose={() => setIsUndoConfirmOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaTimes /> Undo Settlement
          </h2>
          <button className="modal-close-btn" onClick={() => setIsUndoConfirmOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div className="flex items-center gap-4 mb-6">
            <span style={{ fontSize: 36, color: "#f5a623" }}>⚠</span>
            <span className="text-sm">Are you sure you want to undo this batch's settlement?</span>
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={undoSaving}
              onClick={() => setIsUndoConfirmOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> No
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={undoSaving}
              onClick={handleUndoConfirmYes}
            >
              <FaCheck className="w-4 h-4 mr-2" />
              {undoSaving ? "Processing..." : "Yes, Undo"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Rejection Reason Modal ────────────────────────────────── */}
      <Modal
        isOpen={isRejectReasonModalOpen}
        onRequestClose={() => setIsRejectReasonModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaTimes /> Rejection Reason
          </h2>
          <button className="modal-close-btn" onClick={() => setIsRejectReasonModalOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 340 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 140, textAlign: "right", fontSize: 12, color: "#555", flexShrink: 0 }}>
                Select rejection reason
              </span>
              <select
                value={rejectReasonSelected}
                onChange={(e) => {
                  setRejectReasonSelected(e.target.value);
                  if (e.target.value) setRejectReasonText("");
                }}
                style={{ flex: 1, height: 24, fontSize: 12, border: "1px solid #aaa", padding: "0 4px" }}
              >
                <option value=""></option>
                {rejectionReasonOptions.map((r) => (
                  <option key={r.type} value={r.reason}>{r.reason}</option>
                ))}
              </select>
            </div>

            <div style={{ textAlign: "center", fontSize: 12, color: "#888" }}>or</div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ width: 140, textAlign: "right", fontSize: 12, color: "#555", flexShrink: 0, paddingTop: 4 }}>
                Enter rejection reason
              </span>
              <textarea
                value={rejectReasonText}
                onChange={(e) => {
                  setRejectReasonText(e.target.value);
                  if (e.target.value) setRejectReasonSelected("");
                }}
                rows={4}
                style={{ flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "4px", resize: "vertical" }}
              />
            </div>
          </div>

          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={rejectReasonSaving}
              onClick={() => setIsRejectReasonModalOpen(false)}
            >
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={rejectReasonSaving}
              onClick={handleRejectReasonSave}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {rejectReasonSaving ? "Saving..." : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EquitiesBrokersListGrid;
