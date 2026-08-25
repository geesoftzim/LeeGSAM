import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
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
  BarChartHorizontalBigIcon,
  BriefcaseBusiness,
  BriefcaseConveyorBeltIcon,
  ChessQueen,
  Coins,
  CoinsIcon,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
  TriangleAlert,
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
import "./MMPlacementListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../buttons/IconRow";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import GenericTabs from "./GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../searchbox/CounterSearchGrid";
import { da } from "zod/v4/locales";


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
  return (
    <div style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9" }}>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
      >
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Instrument Type:</strong> {order.instrumentTypeName}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Tenor:</strong> {order.tenor}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatusCell(props) {
  const data = props.data;
 
  //For Unconfirmed

   if (
    !data.confirmed &&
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
        <TriangleAlert size={20} color="yellow" />
      </div>
    );
  }
//For Confirmed
  if (
    data.status==1&&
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
    data.status==3 &&
    data.confirmed &&
    data.settled &&
    data.settlementConfirmed &&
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
        <BriefcaseConveyorBeltIcon size={20} color="blue" />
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

  if (
    data.status == 2 &&
    data.confirmed &&
    !data.rejected &&
    !data.matured &&
    !data.maturitySettled &&
    data.settled &&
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
        <CoinsIcon size={20} color="yellow" />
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

const secHdr = { background:"#d4d0c8", borderTop:"1px solid #808080", borderBottom:"1px solid #808080", fontWeight:700, fontSize:12, padding:"3px 8px", margin:"4px 0 2px" };
const row    = { display:"flex", alignItems:"center", padding:"3px 0" };
const lbl    = { width:130, fontSize:12, color:"#333", flexShrink:0 };
const inp    = { flex:1, fontSize:12, border:"1px solid #aaa", padding:"2px 5px", height:22, background:"#fff", boxSizing:"border-box", outline:"none" };

const parseDateStr = (s) => {
  if (!s) return "";
  try { const d = new Date(s); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
  catch { return ""; }
};
const addDays = (dateStr, days) => {
  if (!dateStr || !days) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const r = new Date(y, m - 1, d + Number(days));
  return `${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`;
};
const fmtDate = (s) => s ? new Date(s).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "-";
const fmtNum  = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) : "-";

const TERM_EMPTY = { penaltyRate: 0, tenor: 0, maturityDate: "", comment: "" };
const SETTLE_FORM_EMPTY = { counterpart: "", paymentReferenceNo: "", settlementDate: "", paymentType: "", balancingAccountID: 0, confirmSettlement: false, secured: false };

function MMPlacementListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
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

  const dataGridRef = useRef(null);
  const genericTabsRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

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
        getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_LIST),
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

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

  const handleConfirm = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to confirm this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: true, ignoreAllocations: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Confirm failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleConfirmWithSignature = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to confirm this placement with signature?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: true, ignoreAllocations: true, withSignature: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Confirm with signature failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleUnConfirm = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to un-confirm this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: false, ignoreAllocations: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Un-confirm failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const workdateState = useSelector((state) => state.workdateparams);
  const workdate = workdateState?.workdate || " ";
  const clientparams = useSelector((state) => state.clientparams);
  const paymentTypeOptions = clientparams?.data?.PaymentType || [];

  const handleSettle = useCallback(async (rowData) => {
    setSettleDealData(null);
    setSettleForm({ ...SETTLE_FORM_EMPTY });
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealID: rowData.id, valueDate: workdate }),
      });
      const json = await res.json();
      const d    = json?.data?.[0] ?? null;
      if (d) {
        setSettleDealData(d);
        setSettleForm({
          counterpart:        d.tradingCounterpart   ?? "",
          paymentReferenceNo: d.paymentReferenceNo   ?? "",
          settlementDate:     parseDateStr(d.maturityDate),
          paymentType:        d.paymentType          ?? "",
          balancingAccountID: d.balancingAccountID   ?? "",
          confirmSettlement:  false,
          secured:            d.secured              ?? false,
        });
        try {
          const baRes  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.BANK_ACCOUNT_LIST), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currencyID: d.currencyID ?? 1 }),
          });
          const baJson = await baRes.json();
          setBankAccountList(baJson?.data ?? []);
        } catch (baErr) { console.error("BankAccountList error:", baErr); }
      }
    } catch (e) { console.error("DealView error:", e); }
    setSettleModalOpen(true);
  }, [workdate]);

  const handleSaveSettle = async () => {
    setIsSettling(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealID:             settleDealData.id,
          status:             true,
          paymentType:        Number(settleForm.paymentType) || 0,
          settlementDate:     settleForm.settlementDate ? new Date(settleForm.settlementDate).toISOString() : null,
          paymentReferenceNo: settleForm.paymentReferenceNo,
          counterpart:        settleForm.counterpart,
          secured:            settleForm.secured,
          balancingAccountID: Number(settleForm.balancingAccountID) || 0,
        }),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        if (settleForm.confirmSettlement) {
          await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLEMENT_CONFIRM), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ dealID: settleDealData.id, status: true, sendSMS: true }),
          });
        }
        setSettleModalOpen(false);
        await refetchGridData();
      } else {
        alert(result.message || "Settle failed.");
      }
    } catch (e) { alert(`Error: ${e.message}`); }
    finally { setIsSettling(false); }
  };

  const handleUnSettle = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to un-settle this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLE), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: false, paymentType: 0, settlementDate: null, paymentReferenceNo: "", counterpart: "", secured: false, balancingAccountID: 0 }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Un-settle failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleConfirmSettlement = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to confirm the settlement for this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLEMENT_CONFIRM), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: true, sendSMS: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Confirm settlement failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleUnConfirmSettlement = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to un-confirm the settlement for this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLEMENT_CONFIRM), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: false, sendSMS: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Un-confirm settlement failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleMature = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to mature this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_MATURE), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Mature failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleUnMature = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to un-mature this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_MATURE), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealID: rowData.id, status: false }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Un-mature failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleReject = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to reject this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATIONITEMLIST_REJECT), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rowData.id, status: true }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Reject failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

  const handleUnReject = useCallback(async (rowData) => {
    if (!window.confirm("Are you sure you want to un-reject this placement?")) return;
    try {
      const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATIONITEMLIST_REJECT), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rowData.id, status: false }),
      });
      const result = await response.json();
      if (result.status === "Ok") { await refetchGridData(); }
      else { alert(result.message || "Un-reject failed."); }
    } catch (e) { alert(`Error: ${e.message}`); }
  }, [refetchGridData]);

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
    }
  }, []);

  const [termModalOpen,  setTermModalOpen]  = useState(false);

  const [settleModalOpen,  setSettleModalOpen]  = useState(false);
  const [settleDealData,   setSettleDealData]   = useState(null);
  const [settleForm,       setSettleForm]       = useState({ ...SETTLE_FORM_EMPTY });
  const [isSettling,       setIsSettling]       = useState(false);
  const [bankAccountList,  setBankAccountList]  = useState([]);
  const sf = (k) => (e) => setSettleForm((p) => ({ ...p, [k]: e.target.value }));
  const sc = (k) => (e) => setSettleForm((p) => ({ ...p, [k]: e.target.checked }));
  const [termDealData,   setTermDealData]   = useState(null);
  const [termForm,       setTermForm]       = useState(TERM_EMPTY);
  const [isTerminating,  setIsTerminating]  = useState(false);
  const tf = (k) => (e) => setTermForm((p) => ({ ...p, [k]: e.target.value }));

  const handleTerminatePlacement = useCallback(async (rowData) => {
    setTermDealData(null);
    setTermForm(TERM_EMPTY);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealID: rowData.id, valueDate: workdate }),
      });
      const json = await res.json();
      const d    = json?.data?.[0] ?? null;
      if (d) {
        console.log("JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ");
        console.log(workdate);
        console.log("JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ");
        setTermDealData(d);
        const tenor   = d.daysRun ?? 0;
        const matDate = addDays(parseDateStr(d.valueDate), tenor);
        setTermForm({ penaltyRate: d.terminationPenaltyPercentage ?? 0, tenor, maturityDate: matDate, comment: d.terminationComment || "" });
      }
    } catch (e) { console.error("DealView error:", e); }
    setTermModalOpen(true);
  }, [workdate]);

  const handleTermTenorChange = (e) => {
    const v = e.target.value;
    const matDate = addDays(parseDateStr(termDealData?.valueDate), Number(v));
    setTermForm((p) => ({ ...p, tenor: v, maturityDate: matDate }));
  };

  const handleTermMaturityDateChange = (e) => {
    const v = e.target.value;
    if (termDealData?.valueDate && v) {
      const vd = parseDateStr(termDealData.valueDate);
      const [vy, vm, vd2] = vd.split("-").map(Number);
      const [my, mm, md]  = v.split("-").map(Number);
      const diff = Math.max(0, Math.round((new Date(my, mm - 1, md) - new Date(vy, vm - 1, vd2)) / 86400000));
      setTermForm((p) => ({ ...p, maturityDate: v, tenor: diff }));
    } else {
      setTermForm((p) => ({ ...p, maturityDate: v }));
    }
  };

  const handleSaveTerminate = async () => {
    setIsTerminating(true);
    try {
      const res    = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_TERMINATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealID:           termDealData.id,
          maturityDate:     termForm.maturityDate ? new Date(termForm.maturityDate).toISOString() : null,
          amount:           termDealData.amount ?? termDealData.nominal ?? 0,
          penaltyRate:      Number(termForm.penaltyRate) || 0,
          manualTermination: true,
          comment:          termForm.comment,
        }),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        setTermModalOpen(false);
        await refetchGridData();
      } else {
        alert(result.message || "Termination failed.");
      }
    } catch (e) { alert("Error: " + e.message); }
    finally { setIsTerminating(false); }
  };

const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    if (e.row && e.row.rowType === "data") {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isRejected = data.rejected === true;
      const isSettled = data.settled === true;
      const isSettlementConfirmed = data.settlementConfirmed === true;
      const isMatured = data.matured === true;
      const isMaturitySettled = data.maturitySettled === true;
      const isMaturitySettlementConfirmed = data.maturitySettlementConfirmed === true;

      e.items.push(
        {
          text: "Confirm Placement",
          icon: "check",
          disabled: !(!(isConfirmed || isRejected)),
          onClick: () => handleConfirm(data),
        },
        {
          text: "Confirm Placement with Signature",
          icon: "check",
          disabled: !(!(isConfirmed || isRejected)),
          onClick: () => handleConfirmWithSignature(data),
        },
        {
          text: "Settle Placement",
          icon: "money",
          disabled: !(isConfirmed && !isSettled),
          onClick: () => handleSettle(data),
        },
        {
          text: "Confirm Placement Settlement",
          icon: "check",
          disabled: !(data.settled && !data.settlementConfirmed),
          onClick: () => handleConfirmSettlement(data),
        },
        {
          text: "Mature Placement",
          icon: "event",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured),
          onClick: () => handleMature(data),
        },
        {
          text: "Settle Placement Maturity",
          icon: "money",
          disabled: !(data.matured && !data.maturitySettled),
          onClick: () => console.log("Settle Placement Maturity TBD", data),
        },
        {
          text: "Rollover Placement",
          disabled: !(!isMatured || isRejected),
          onClick: () => console.log("Rollover Placement TBD", data),
        },
        {
          text: "Confirm Maturity Settlement",
          icon: "check",
          disabled: !(data.confirmed && data.settled && data.matured && data.maturitySettled && !isMaturitySettlementConfirmed),
          onClick: () => console.log("Confirm Maturity Settlement TBD", data),
        },
        { beginGroup: true },
        {
          text: "Un-confirm Maturity Settlement",
          icon: "revert",
          disabled: !(data.settled && data.matured && data.maturitySettled && isMaturitySettlementConfirmed),
          onClick: () => console.log("Un-confirm Maturity Settlement TBD", data),
        },
        {
          text: "Un-settle Placement Maturity",
          icon: "revert",
          disabled: !(data.maturitySettled && !data.maturitySettlementConfirmed),
          onClick: () => console.log("Un-settle Placement Maturity TBD", data),
        },
        {
          text: "Un-mature Placement",
          icon: "revert",
          disabled: !(data.matured && !data.maturitySettled),
          onClick: () => handleUnMature(data),
        },
        {
          text: "Un-confirm Placement Settlement",
          icon: "revert",
          disabled: !(data.confirmed && data.settled && data.settlementConfirmed && !data.matured),
          onClick: () => handleUnConfirmSettlement(data),
        },
        {
          text: "Un-settle Placement",
          icon: "revert",
          disabled: !(data.settled && !data.settlementConfirmed),
          onClick: () => handleUnSettle(data),
        },
        {
          text: "Un-confirm Placement",
          icon: "revert",
          disabled: !(data.confirmed && !data.settled),
          onClick: () => handleUnConfirm(data),
        },
        { beginGroup: true },
        {
          text: "Reject",
          icon: "close",
          disabled: !(!(data.confirmed || data.rejected)),
          onClick: () => handleReject(data),
        },
        {
          text: "Un-reject Placement",
          icon: "undo",
          disabled: !(data.rejected && !data.terminated),
          onClick: () => handleUnReject(data),
        },
        {
          text: "Terminate Placement",
          icon: "remove",
          disabled: !(!(data.rejected || data.matured)),
          onClick: () => handleTerminatePlacement(data),
        },
        { beginGroup: true },
        {
          text: "Export to Excel",
          icon: "export",
          onClick: () => handleExportToExcel(e.row.data),
        }
      );

      setSelectedRow(e.row.data);
    }
  },
  [
    handleNewOrder,
    handleGoToPlacement,
    handleConfirm,
    handleConfirmWithSignature,
    handleUnConfirm,
    handleSettle,
    handleUnSettle,
    handleConfirmSettlement,
    handleUnConfirmSettlement,
    handleMature,
    handleUnMature,
    handleReject,
    handleUnReject,
    handleExportToExcel,
    handleTerminatePlacement,
  ]
);


  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "Confirm Placement":            handleConfirm(selectedRow); break;
          case "Confirm Placement with Signature": handleConfirmWithSignature(selectedRow); break;
          case "Un-confirm Placement":         handleUnConfirm(selectedRow); break;
          case "Settle Placement":             handleSettle(selectedRow); break;
          case "Un-settle Placement":          handleUnSettle(selectedRow); break;
          case "Confirm Placement Settlement": handleConfirmSettlement(selectedRow); break;
          case "Un-confirm Placement Settlement": handleUnConfirmSettlement(selectedRow); break;
          case "Mature Placement":             handleMature(selectedRow); break;
          case "Un-mature Placement":          handleUnMature(selectedRow); break;
          case "Reject":                       handleReject(selectedRow); break;
          case "Un-reject Placement":          handleUnReject(selectedRow); break;
          case "Export to Excel":              handleExportToExcel(selectedRow); break;
          default: break;
        }
      }
    },
    [
      selectedRow,
      handleNewOrder,
      handleGoToPlacement,
      handleConfirm,
      handleConfirmWithSignature,
      handleUnConfirm,
      handleSettle,
      handleUnSettle,
      handleConfirmSettlement,
      handleUnConfirmSettlement,
      handleMature,
      handleUnMature,
      handleReject,
      handleUnReject,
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
          getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_LIST),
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
        keyExpr="id"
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

        <Column dataField="id" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="dealNo"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column dataField="accountID" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column
          dataField="accountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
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
        <Column dataField="price" allowHiding={true} visible={true} width={120}>
          <RequiredRule />
        </Column>
        <Column
          dataField="maturityValue"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="netMaturityValue"
          allowHiding={true}
          visible={true}
          width={120}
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
          component={DetailSection}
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
              icon="file"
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
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Order Details
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* Search Section */}
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-input-group">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search account or deal..."
                value={inputValue}
                onChange={handleInputChange}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                Search
              </button>
            </div>
          </form>

          {isSearchActive && <CounterSearchGrid inputed={inputValue} />}

          {/* Account Summary Grid */}
          <div className="details-grid">
            <OrderDetailsTexts2
              name="Account No."
              value={accountData?.[0]?.accountNo || "—"}
              name2="Order Limit"
              value2={
                accountDetails?.data?.[0]?.creditLimit?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Security Value"
              value={
                accountDetails?.data?.[0]?.securityValue?.toFixed(2) || "0.00"
              }
              name2="Cover Value"
              value2={
                accountDetails?.data?.[0]?.coverValue?.toFixed(2) || "0.00"
              }
            />
            <OrderDetailsTexts2
              name="Currency"
              value={count.currCode || "—"}
              name2="Book Size Limit"
              value2={
                accountDetails?.data?.[0]?.actualCredit?.toFixed(2) || "0.00"
              }
            />
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <GenericTabs
              ref={genericTabsRef}
              handleInterestMaturityChange={handleInterestMaturityChange}
              onCalculationDataChange={handleInterestMaturityChange}
              onOrderSaved={refetchGridData}
              onOrderSaveComplete={handleCloseModal}
            />
          </div>

          {/* Calculation Summary */}
          <div className="calculation-summary">
            <h3>
              <FaCalculator /> Calculation Summary
            </h3>
            {calculationData ? (
              <OrderDetailsTexts2
                name="Interest"
                value={formatCurrency(calculationData.interest)}
                name2="Maturity Value"
                value2={formatCurrency(calculationData.maturityValue)}
              />
            ) : (
              <p style={{ color: "#999", fontSize: "14px" }}>
                Enter parameters and calculate to see results
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>

            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => genericTabsRef.current?.orderListModalSave?.()}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
      {/* ── Terminate Placement Modal ─────────────────────────────── */}
      <Modal
        isOpen={termModalOpen}
        onRequestClose={() => setTermModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 480, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Terminate Placement</span>
          <button className="modal-close-btn" onClick={() => setTermModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Counterparty Details */}
          <div style={secHdr}>Counterparty Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Name</span>
              <span style={{ fontSize:12 }}>{termDealData?.counterpartyName || "-"}</span>
            </div>
            <div style={row}>
              <span style={lbl}>Account No.</span>
              <span style={{ fontSize:12 }}>{termDealData?.accountNo || "-"}</span>
            </div>
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Actual Balance</span>
                <span>{fmtNum(termDealData?.actualBalance)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:120, flexShrink:0 }}>Available Balance</span>
                <span>{fmtNum(termDealData?.availableBalance)}</span>
              </div>
            </div>
          </div>

          {/* Deal Details */}
          <div style={secHdr}>Deal Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Deal No.</span>
              <span style={{ fontSize:12 }}>{termDealData?.dealNo || "-"}</span>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Value Date</span>
                <span style={{ fontSize:12 }}>{fmtDate(termDealData?.valueDate)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Rate</span>
                <span style={{ fontSize:12 }}>{termDealData?.rate != null ? Number(termDealData.rate).toFixed(2) : "-"}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Maturity Date</span>
                <span style={{ fontSize:12 }}>{fmtDate(termDealData?.maturityDate)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Nominal</span>
                <span style={{ fontSize:12 }}>{fmtNum(termDealData?.nominal)}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Tenor</span>
                <span style={{ fontSize:12 }}>{termDealData?.tenor ?? "-"}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Maturity Value</span>
                <span style={{ fontSize:12 }}>{fmtNum(termDealData?.maturityValue)}</span>
              </div>
            </div>
            <div style={row}>
              <span style={lbl}>Days Run</span>
              <span style={{ fontSize:12 }}>{termDealData?.daysRun ?? "-"}</span>
            </div>
          </div>

          {/* Termination Details */}
          <div style={secHdr}>Termination Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Nominal</span>
                <span style={{ fontSize:12 }}>{fmtNum(termDealData?.nominal)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Penalty Rate</span>
                <input style={inp} value={termForm.penaltyRate} onChange={tf("penaltyRate")} />
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>New Rate</span>
                <span style={{ fontSize:12 }}>{termDealData?.rate != null ? Number(termDealData.rate).toFixed(2) : "-"}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Tenor</span>
                <input style={inp} type="number" value={termForm.tenor} onChange={handleTermTenorChange} />
              </div>
            </div>
            <div style={row}>
              <span style={lbl}>Maturity Date</span>
              <input type="date" style={inp} value={termForm.maturityDate} onChange={handleTermMaturityDateChange} />
            </div>
            <div style={row}>
              <span style={lbl}>Comment</span>
              <input style={inp} value={termForm.comment} onChange={tf("comment")} />
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={() => setTermModalOpen(false)}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSaveTerminate} disabled={isTerminating}>
              <FaSave className="w-4 h-4 mr-2" /> {isTerminating ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Settle Placement Modal ─────────────────────────────── */}
      <Modal
        isOpen={settleModalOpen}
        onRequestClose={() => setSettleModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 480, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Settle Placement</span>
          <button className="modal-close-btn" onClick={() => setSettleModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Counterparty Details */}
          <div style={secHdr}>Counterparty Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Name</span>
              <span style={{ fontSize:12 }}>{settleDealData?.counterpartyName || "-"}</span>
            </div>
            <div style={row}>
              <span style={lbl}>Account No.</span>
              <span style={{ fontSize:12 }}>{settleDealData?.accountNo || "-"}</span>
            </div>
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Actual Balance</span>
                <span>{fmtNum(settleDealData?.actualBalance)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:120, flexShrink:0 }}>Available Balance</span>
                <span>{fmtNum(settleDealData?.availableBalance)}</span>
              </div>
            </div>
          </div>

          {/* Deal Details */}
          <div style={secHdr}>Deal Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Deal No.</span>
              <span style={{ fontSize:12 }}>{settleDealData?.dealNo || "-"}</span>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Value Date</span>
                <span style={{ fontSize:12 }}>{fmtDate(settleDealData?.valueDate)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Rate</span>
                <span style={{ fontSize:12 }}>{settleDealData?.rate != null ? Number(settleDealData.rate).toFixed(2) : "-"}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Maturity Date</span>
                <span style={{ fontSize:12 }}>{fmtDate(settleDealData?.maturityDate)}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Nominal</span>
                <span style={{ fontSize:12 }}>{fmtNum(settleDealData?.nominal)}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Tenor</span>
                <span style={{ fontSize:12 }}>{settleDealData?.tenor ?? "-"}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Maturity Value</span>
                <span style={{ fontSize:12 }}>{fmtNum(settleDealData?.maturityValue)}</span>
              </div>
            </div>
          </div>

          {/* Settlement Details */}
          <div style={secHdr}>Settlement Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Counterpart</span>
              <input type="text" style={inp} value={settleForm.counterpart} onChange={sf("counterpart")} />
            </div>
            <div style={row}>
              <span style={lbl}>Reference No.</span>
              <input type="text" style={inp} value={settleForm.paymentReferenceNo} onChange={sf("paymentReferenceNo")} />
            </div>
            <div style={row}>
              <span style={lbl}>Date Settled</span>
              <input type="date" style={inp} value={settleForm.settlementDate} onChange={sf("settlementDate")} />
            </div>
            <div style={row}>
              <span style={lbl}>Payment Type</span>
              <select style={inp} value={settleForm.paymentType} onChange={sf("paymentType")}>
                <option value="">-- Select --</option>
                {paymentTypeOptions.map((pt) => (
                  <option key={pt.id ?? pt.type ?? pt.value} value={pt.id ?? pt.type ?? pt.value}>
                    {pt.name ?? pt.description ?? pt.label ?? String(pt.id)}
                  </option>
                ))}
              </select>
            </div>
            <div style={row}>
              <span style={lbl}>Balancing A/C.</span>
              <select style={inp} value={settleForm.balancingAccountID} onChange={sf("balancingAccountID")}>
                <option value="">-- Select --</option>
                {bankAccountList.map((ba) => (
                  <option key={ba.id} value={ba.id}>{ba.longAccountNo}</option>
                ))}
              </select>
            </div>
            <div style={{ padding:"3px 0" }}>
              <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
                <input type="checkbox" checked={settleForm.confirmSettlement} onChange={sc("confirmSettlement")} />
                Confirm Settlement
              </label>
            </div>
            <div style={{ padding:"3px 0" }}>
              <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:6, cursor:"pointer" }}>
                <input type="checkbox" checked={settleForm.secured} onChange={sc("secured")} />
                Requires Security
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={() => setSettleModalOpen(false)}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSaveSettle} disabled={isSettling}>
              <FaSave className="w-4 h-4 mr-2" /> {isSettling ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMPlacementListGrid;
