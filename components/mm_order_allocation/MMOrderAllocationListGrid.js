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
  FaChessQueen,
  FaChessKing,
  FaMoneyCheck,
  FaBan,
  FaSave,
} from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import { IconGitBranch } from "@tabler/icons-react";
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./MMOrderAllocationListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
const exportFormats = ["xlsx", "pdf"];



function DetailSection(props) {
  const order = props.data.data;
  return (
    <div style={{ padding: "5px", margin: "0", backgroundColor: "#f9f9f9" }}>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px" }}
      >
        <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Value Date:</strong> {order.valueDate}
          </p>

          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Tenor:</strong> {order.tenor}
          </p>
         <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Confirmed Amount:</strong>{order.confirmedRequiredAmount} {order.currCode}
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

const secHdr = {
  background: "#d4d0c8", borderTop: "1px solid #808080", borderBottom: "1px solid #808080",
  fontWeight: 700, fontSize: 12, padding: "3px 8px", margin: "4px 0 2px",
};
const row  = { display: "flex", alignItems: "center", padding: "3px 0" };
const lbl  = { width: 110, fontSize: 12, color: "#333", flexShrink: 0 };
const inp  = { flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px", height: 22, background: "#fff", boxSizing: "border-box", outline: "none" };
const navBtn = { height: 22, minWidth: 24, padding: "0 4px", fontSize: 11, border: "2px outset #fff", background: "#e8e8e8", cursor: "pointer", marginLeft: 2, display: "flex", alignItems: "center", justifyContent: "center" };

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const thStyle = { padding: "2px 6px", textAlign: "left", fontWeight: 700, fontSize: 11, borderRight: "1px solid #bbb" };
const tdStyle = { padding: "2px 6px", borderRight: "1px solid #eee", whiteSpace: "nowrap", overflow: "hidden", maxWidth: 140 };

function MMOrderAllocationListGrid(props) {
  const clientparams      = useSelector((state) => state.clientparams);
  const currencyOptions   = clientparams?.data?.Currency     || [];
  const dealTypeOptions   = clientparams?.data?.DealType     || [];
  const paymentTypeOptions= clientparams?.data?.PaymentType  || [];

  const workdate = useSelector((state) => state.workdateparams?.workdate) || todayStr();

  const MODAL_EMPTY = { accountID: 0, currency: "", name: "", valueDate: workdate, maturityDate: workdate, rate: "", tenor: 0, bondID: "", dealType: "" };
  const ACCT_EMPTY  = { accountNo: "", orderLimit: "", securityValue: "", coverValue: "" };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalForm, setModalForm]     = useState(MODAL_EMPTY);
  const [acctInfo, setAcctInfo]       = useState(ACCT_EMPTY);
  const [isSaving, setIsSaving]       = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchIdx, setSearchIdx]         = useState(0);
  const [isSearching, setIsSearching]     = useState(false);
  const mf = (k) => (e) => setModalForm((p) => ({ ...p, [k]: e.target.value }));

  const [assignModalOpen,     setAssignModalOpen]     = useState(false);
  const [assignForm,          setAssignForm]          = useState(MODAL_EMPTY);
  const [assignAcctInfo,      setAssignAcctInfo]      = useState(ACCT_EMPTY);
  const [assignSearchResults, setAssignSearchResults] = useState([]);
  const [assignSearchIdx,     setAssignSearchIdx]     = useState(0);
  const [isAssignSearching,   setIsAssignSearching]   = useState(false);
  const [isSavingAssign,      setIsSavingAssign]      = useState(false);
  const af = (k) => (e) => setAssignForm((p) => ({ ...p, [k]: e.target.value }));

  const parseDateStr = (s) => {
    if (!s) return workdate;
    try { const d = new Date(s); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
    catch { return workdate; }
  };

  const calcTenor = (valueDate, maturityDate) => {
    if (!valueDate || !maturityDate) return 0;
    const [vy, vm, vd] = valueDate.split("-").map(Number);
    const [my, mm, md] = maturityDate.split("-").map(Number);
    const diff = new Date(my, mm - 1, md) - new Date(vy, vm - 1, vd);
    return Math.max(0, Math.round(diff / 86400000));
  };

  const addDays = (dateStr, days) => {
    if (!dateStr || !days) return "";
    const [y, m, d] = dateStr.split("-").map(Number);
    const r = new Date(y, m - 1, d + Number(days));
    return `${r.getFullYear()}-${String(r.getMonth()+1).padStart(2,"0")}-${String(r.getDate()).padStart(2,"0")}`;
  };

  const handleValueDateChange = (e) => {
    const v = e.target.value;
    setModalForm((p) => {
      if (p.tenor > 0) {
        return { ...p, valueDate: v, maturityDate: addDays(v, p.tenor) };
      }
      return { ...p, valueDate: v, tenor: calcTenor(v, p.maturityDate) };
    });
  };

  const handleMaturityDateChange = (e) => {
    const v = e.target.value;
    setModalForm((p) => ({ ...p, maturityDate: v, tenor: calcTenor(p.valueDate, v) }));
  };

  const handleTenorChange = (e) => {
    const v = e.target.value;
    setModalForm((p) => ({ ...p, tenor: v, maturityDate: addDays(p.valueDate, v) }));
  };


  const handleSaveAllocationOrder = async () => {
    if (!modalForm.accountID) return alert("Select an account first.");
    if (!modalForm.valueDate || !modalForm.maturityDate) return alert("Value Date and Maturity Date are required.");
    setIsSaving(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AccountID:    modalForm.accountID,
          ValueDate:    modalForm.valueDate,
          MaturityDate: modalForm.maturityDate,
          Rate:         Number(modalForm.rate) || 0,
          BondID:       Number(modalForm.bondID) || 0,
          DealType:     Number(modalForm.dealType) || 0,
          CurrencyID:   Number(modalForm.currency) || 0,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        handleCloseModal();
      } else {
        alert(json.message || "Save failed.");
      }
    } catch (e) {
      alert("Network error: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenModal  = () => { setModalForm({ ...MODAL_EMPTY, valueDate: workdate, maturityDate: workdate }); setIsModalOpen(true); };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalForm(MODAL_EMPTY);
    setAcctInfo(ACCT_EMPTY);
    setSearchResults([]);
    setSearchIdx(0);
  };

  const loadAccountDetails = async (accountID) => {
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_CREATE_ACCOUNT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AccountID: accountID }),
      });
      const json = await res.json();
      const d    = json?.data?.[0] ?? json?.data ?? {};
      setAcctInfo({
        accountNo:     d.accountNo     ?? "",
        orderLimit:    d.creditLimit   != null ? Number(d.creditLimit).toFixed(2)   : "0.00",
        securityValue: d.securityValue != null ? Number(d.securityValue).toFixed(2) : "0.00",
        coverValue:    d.coverValue    != null ? Number(d.coverValue).toFixed(2)    : "0.00",
      });
      setModalForm((p) => ({
        ...p,
        accountID: accountID,
        ...(d.currencyID ? { currency: String(d.currencyID) } : {}),
      }));
    } catch (e) {
      console.error("OrderCreateAccount error:", e);
    }
  };

  const handleAccountSearch = async () => {
    if (!modalForm.name.trim()) return;
    setIsSearching(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          SearchString:     modalForm.name,
          ValueDate:        modalForm.valueDate,
          MMAllowPlacement: true,
          CurrencyID:       Number(modalForm.currency) || 0,
        }),
      });
      const json = await res.json();
      const list = json?.data || [];
      setSearchResults(list);
      setSearchIdx(0);
      if (list.length > 0) {
        setModalForm((p) => ({ ...p, name: list[0].name || list[0].Name || "" }));
        const id = list[0].iD ?? list[0].ID ?? list[0].id;
        if (id) await loadAccountDetails(id);
      }
    } catch (e) {
      console.error("AccountSearch error:", e);
    } finally {
      setIsSearching(false);
    }
  };

  const selectSearchResult = async (item, idx) => {
    setSearchIdx(idx ?? 0);
    setModalForm((p) => ({ ...p, name: item.name || item.Name || "" }));
    setSearchResults([]);
    const id = item.iD ?? item.ID ?? item.id;
    if (id) await loadAccountDetails(id);
  };

  const handleOpenAssignModal = useCallback(async (rowData) => {
    setAssignForm({
      accountID:    rowData.accountID  || 0,
      currency:     String(rowData.currencyID || ""),
      name:         rowData.counterpartyName  || "",
      valueDate:    parseDateStr(rowData.valueDate),
      maturityDate: parseDateStr(rowData.maturityDate),
      rate:         rowData.rate   ?? "",
      tenor:        rowData.tenor  ?? 0,
      bondID:       rowData.bondID ?? "",
      dealType:     rowData.dealType ?? "",
    });
    setAssignAcctInfo({
      accountNo:     rowData.accountNo     || "",
      orderLimit:    rowData.creditLimit   != null ? Number(rowData.creditLimit).toFixed(2)   : "0.00",
      securityValue: rowData.securityValue != null ? Number(rowData.securityValue).toFixed(2) : "0.00",
      coverValue:    rowData.coverValue    != null ? Number(rowData.coverValue).toFixed(2)    : "0.00",
    });
    setAssignSearchResults([]);
    setAssignModalOpen(true);
  }, [workdate]);

  const handleAssignAccountSearch = async () => {
    if (!assignForm.name.trim()) return;
    setIsAssignSearching(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ SearchString: assignForm.name, ValueDate: assignForm.valueDate, MMAllowPlacement: true, CurrencyID: Number(assignForm.currency) || 0 }),
      });
      const json = await res.json();
      const list = json?.data || [];
      setAssignSearchResults(list);
      setAssignSearchIdx(0);
      if (list.length > 0) {
        setAssignForm((p) => ({ ...p, name: list[0].name || list[0].Name || "" }));
        const id = list[0].iD ?? list[0].ID ?? list[0].id;
        if (id) {
          const r2   = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_CREATE_ACCOUNT), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ AccountID: id }) });
          const j2   = await r2.json();
          const d    = j2?.data?.[0] ?? j2?.data ?? {};
          setAssignAcctInfo({ accountNo: d.accountNo ?? "", orderLimit: d.creditLimit != null ? Number(d.creditLimit).toFixed(2) : "0.00", securityValue: d.securityValue != null ? Number(d.securityValue).toFixed(2) : "0.00", coverValue: d.coverValue != null ? Number(d.coverValue).toFixed(2) : "0.00" });
          setAssignForm((p) => ({ ...p, accountID: id, ...(d.currencyID ? { currency: String(d.currencyID) } : {}) }));
        }
      }
    } catch (e) { console.error("Assign AccountSearch:", e); }
    finally { setIsAssignSearching(false); }
  };

  const selectAssignSearchResult = async (item, idx) => {
    setAssignSearchIdx(idx ?? 0);
    setAssignForm((p) => ({ ...p, name: item.name || item.Name || "" }));
    setAssignSearchResults([]);
    const id = item.iD ?? item.ID ?? item.id;
    if (id) {
      const r2 = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_CREATE_ACCOUNT), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ AccountID: id }) });
      const j2 = await r2.json();
      const d  = j2?.data?.[0] ?? j2?.data ?? {};
      setAssignAcctInfo({ accountNo: d.accountNo ?? "", orderLimit: d.creditLimit != null ? Number(d.creditLimit).toFixed(2) : "0.00", securityValue: d.securityValue != null ? Number(d.securityValue).toFixed(2) : "0.00", coverValue: d.coverValue != null ? Number(d.coverValue).toFixed(2) : "0.00" });
      setAssignForm((p) => ({ ...p, accountID: id, ...(d.currencyID ? { currency: String(d.currencyID) } : {}) }));
    }
  };

  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server
  const [refreshKey, setRefreshKey] = useState(0);

  const PLACE_EMPTY = { faceValue: "", marketValue: "", cFee: "", stampDuty: "", handlingFee: "", handlingFeeRate: "", luseCharge: "", counterpart: "", paymentType: "", balancingAC: "", requiresScrip: true, ignoreSubscriptionCheck: false };
  const [placeModalOpen,  setPlaceModalOpen]  = useState(false);
  const [placeOrderData,  setPlaceOrderData]  = useState(null);
  const [placeForm,       setPlaceForm]       = useState(PLACE_EMPTY);
  const [isPlacing,       setIsPlacing]       = useState(false);
  const pf = (k) => (e) => setPlaceForm((p) => ({ ...p, [k]: e.target.value }));
  const pfCb = (k) => (e) => setPlaceForm((p) => ({ ...p, [k]: e.target.checked }));

  const dataGridRef = useRef(null);

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, [props.onSelectOrder]);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

  const handlePlaceOrder = useCallback(async (rowData) => {
    setPlaceOrderData(null);
    setPlaceForm(PLACE_EMPTY);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allocationOrderID: rowData.id }),
      });
      const json = await res.json();
      const d    = json?.data?.[0] ?? null;
      setPlaceOrderData(d);
    } catch (e) { console.error("AllocationOrderView (Place):", e); }
    setPlaceModalOpen(true);
  }, []);

  const handleConfirm = useCallback(async (rowData) => {
    try {
      const res = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_CONFIRM), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allocationOrderID: rowData.id, status: true }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setRefreshKey((k) => k + 1);
      } else {
        alert(json.message || "Confirm failed.");
      }
    } catch (e) {
      console.error("AllocationOrderConfirm error:", e);
      alert("Network error: " + e.message);
    }
  }, []);

  const handleUnConfirm = useCallback(async(rowData) => {
    try {
      const res = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_CONFIRM), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allocationOrderID: rowData.id, status: false }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setRefreshKey((k) => k + 1);
      } else {
        alert(json.message || "Confirm failed.");
      }
    } catch (e) {
      console.error("AllocationOrderConfirm error:", e);
      alert("Network error: " + e.message);
    }
  }, []);

  const handleReject = useCallback(async (rowData) => {
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_REJECT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AllocationOrderID: rowData.id, Status: true }),
      });
      const json = await res.json();
      if (json.status === "Ok") setRefreshKey((k) => k + 1);
      else alert(`Reject failed: ${json.message}`);
    } catch (e) { alert("Network error: " + e.message); }
  }, []);

  const handleUnReject = useCallback(async (rowData) => {
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_REJECT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AllocationOrderID: rowData.id, Status: false }),
      });
      const json = await res.json();
      if (json.status === "Ok") setRefreshKey((k) => k + 1);
      else alert(`Un-reject failed: ${json.message}`);
    } catch (e) { alert("Network error: " + e.message); }
  }, []);

  const handleSaveAssign = useCallback(async () => {
    if (!assignForm.accountID) { alert("Please select an account first."); return; }
    setIsSavingAssign(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_UPDATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AllocationOrderID: selectedRow?.id ?? 0,
          AccountID:         assignForm.accountID,
          ValueDate:         assignForm.valueDate,
          MaturityDate:      assignForm.maturityDate,
          Rate:              Number(assignForm.rate) || 0,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        setAssignModalOpen(false);
        setRefreshKey((k) => k + 1);
      } else {
        alert(`Save failed: ${json.message}`);
      }
    } catch (e) { alert("Network error: " + e.message); }
    finally { setIsSavingAssign(false); }
  }, [assignForm, selectedRow]);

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
    // Handle right-click for context menu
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
      // Handle regular left-click and MasterDetail expansion
      console.log("✅ Row clicked:", e.data);
      setSelectedRow(e.data);
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
      }
    }
  }, [props.onSelectOrder]);
const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    e.items.push({
      text: "New Order",
      icon: "file",
    });

    if (e.row && e.row.rowType === "data") {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isRejected  = data.rejected  === true;

      setSelectedRow(data);
      e.items.push(
        { text: "Assign Order Counterparty", icon: "user",   disabled: isConfirmed || isRejected, onClick: () => handleOpenAssignModal(data) },
        { text: "Go To Bond",                icon: "link",   disabled: false,                     onClick: () => handleGoToPlacement(data) },
        { text: "Confirm Order",             icon: "check",  disabled: isConfirmed || isRejected, onClick: () => handleConfirm(data) },
        { text: "Place Order",               icon: "upload", disabled: isRejected,                onClick: () => handlePlaceOrder(data) },
        { text: "UnConfirm Order",           icon: "revert", disabled: !isConfirmed || isRejected,onClick: () => handleUnConfirm(data) },
        { text: "Reject Order",              icon: "remove", disabled: isRejected,                onClick: () => handleReject(data) },
        { text: "UnReject Order",            icon: "undo",   disabled: !isRejected,               onClick: () => handleUnReject(data) },
        { text: "Export to Excel",           icon: "export",                                      onClick: () => handleExportToExcel(data) }
      );
    }
  },
  [handleNewOrder, handleGoToPlacement, handleConfirm, handleUnConfirm, handleReject, handleUnReject, handleExportToExcel]
);


  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text;
      switch (itemText) {
        case "New Order":                  handleOpenModal();                                         break;
        case "Assign Order Counterparty":  if (selectedRow) console.log("Assign counterparty", selectedRow); break;
        case "Go To Bond":                 if (selectedRow) handleGoToPlacement(selectedRow);          break;
        case "Confirm Order":              if (selectedRow) handleConfirm(selectedRow);                break;
        case "Place Order":                if (selectedRow) handlePlaceOrder(selectedRow);              break;
        case "UnConfirm Order":            if (selectedRow) handleUnConfirm(selectedRow);              break;
        case "Reject Order":               if (selectedRow) handleReject(selectedRow);                 break;
        case "UnReject Order":             if (selectedRow) handleUnReject(selectedRow);               break;
        case "Export to Excel":            if (selectedRow) handleExportToExcel(selectedRow);          break;
        default: break;
      }
    },
    [selectedRow, handleOpenModal, handleGoToPlacement, handlePlaceOrder, handleConfirm, handleUnConfirm, handleReject, handleUnReject, handleExportToExcel]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          bondOrder:false,
          filter: props.filters.showFilters,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATION_LIST),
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
  }, [props.filters.showFilters, refreshKey]);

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
              onClick={() => setRefreshKey((k) => k + 1)}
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

   

      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 500, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Allocation Order</span>
          <button className="modal-close-btn" onClick={handleCloseModal}><FaTimes /></button>
        </div>

        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* ── Allocation Account Details ───────────────────────── */}
          <div style={secHdr}>Allocation Account Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>

            {/* Currency */}
            <div style={row}>
              <span style={lbl}>Currency</span>
              <select style={inp} value={modalForm.currency} onChange={mf("currency")}>
                <option value="">— Select —</option>
                {currencyOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.reason}</option>
                ))}
              </select>
            </div>

            {/* Name + search */}
            <div style={row}>
              <span style={lbl}>Name</span>
              <input
                style={{ ...inp, flex: 1 }}
                value={modalForm.name}
                onChange={mf("name")}
                onKeyDown={(e) => { if (e.key === "Enter") handleAccountSearch(); }}
              />
              <button style={navBtn} title="Search" onClick={handleAccountSearch} disabled={isSearching}>
                {isSearching ? "…" : <FaSearch style={{ fontSize: 10 }} />}
              </button>
            </div>

            {/* Search results grid */}
            {searchResults.length > 0 && (
              <div style={{ border: "1px solid #aaa", marginTop: 2, marginBottom: 4, maxHeight: 160, overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: "#d4d0c8", position: "sticky", top: 0 }}>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Account No.</th>
                      <th style={thStyle}>Currency</th>
                      <th style={thStyle}>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((r, i) => (
                      <tr
                        key={i}
                        onClick={() => selectSearchResult(r, i)}
                        style={{ cursor: "pointer", background: searchIdx === i ? "#cce5ff" : i % 2 === 0 ? "#fff" : "#f5f5f5" }}
                        onMouseEnter={(e) => { if (searchIdx !== i) e.currentTarget.style.background = "#e8f0fe"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = searchIdx === i ? "#cce5ff" : i % 2 === 0 ? "#fff" : "#f5f5f5"; }}
                      >
                        <td style={tdStyle}>{r.name || r.Name || ""}</td>
                        <td style={tdStyle}>{r.accountNo || r.AccountNo || ""}</td>
                        <td style={tdStyle}>{r.currCode || r.CurrCode || ""}</td>
                        <td style={tdStyle}>{r.accountTypeName || r.AccountTypeName || ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Account No. | Order Limit */}
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Account No.</span>
                <span>{acctInfo.accountNo}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Order Limit</span>
                <span>{acctInfo.orderLimit}</span>
              </div>
            </div>

            {/* Security Value | Cover Value */}
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Security Value</span>
                <span>{acctInfo.securityValue}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Cover Value</span>
                <span>{acctInfo.coverValue}</span>
              </div>
            </div>
          </div>

          {/* ── Allocation Details ───────────────────────────────── */}
          <div style={secHdr}>Allocation Detailsy</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>

            {/* Value Date | Rate */}
            <div style={{ display: "flex", gap: 16, padding: "3px 0", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Value Date</span>
                <input type="date" style={inp} value={modalForm.valueDate} onChange={handleValueDateChange} />
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 50, fontSize: 12, flexShrink: 0 }}>Rate</span>
                <input style={inp} value={modalForm.rate} onChange={mf("rate")} />
              </div>
            </div>

            {/* Maturity Date | Tenor */}
            <div style={{ display: "flex", gap: 16, padding: "3px 0", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Maturity Date</span>
                <input type="date" style={inp} value={modalForm.maturityDate} onChange={handleMaturityDateChange} />
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 50, fontSize: 12, flexShrink: 0 }}>Tenor</span>
                <input type="number" style={inp} value={modalForm.tenor} onChange={handleTenorChange} />
              </div>
            </div>

        
          </div>

          {/* ── Buttons ─────────────────────────────────────────── */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
            <button
              onClick={handleCloseModal}
              style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: "pointer", minWidth: 70 }}
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAllocationOrder}
              disabled={isSaving}
              style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: "pointer", minWidth: 70, opacity: isSaving ? 0.6 : 1 }}
            >
              {isSaving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Place Order Modal ───────────────────────────────────────── */}
      <Modal
        isOpen={placeModalOpen}
        onRequestClose={() => setPlaceModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 520, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Place Order</span>
          <button className="modal-close-btn" onClick={() => setPlaceModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Counterparty Details */}
          <div style={secHdr}>Counterparty Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>
            <div style={row}>
              <span style={lbl}>Name</span>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{placeOrderData?.counterpartyName || "-"}</span>
            </div>
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Account No.</span>
                <span>{placeOrderData?.accountNo || "-"}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Order Limit</span>
                <span>{placeOrderData?.creditLimit != null ? Number(placeOrderData.creditLimit).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}</span>
              </div>
            </div>
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Security Value</span>
                <span>{placeOrderData?.securityValue != null ? Number(placeOrderData.securityValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Cover Value</span>
                <span>{placeOrderData?.coverValue != null ? Number(placeOrderData.coverValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}</span>
              </div>
            </div>
          </div>

          {/* Bond Details */}
          <div style={secHdr}>Bond Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>
            <div style={row}>
              <span style={lbl}>Bond</span>
              <span style={{ fontSize: 12 }}>{placeOrderData?.bondID || "-"}</span>
            </div>
            <div style={{ display: "flex", gap: 16, padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Value Date</span>
                <span>{placeOrderData?.valueDate ? new Date(placeOrderData.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 80, flexShrink: 0 }}>Deal Type</span>
                <select style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={placeOrderData?.dealType ?? ""} disabled>
                  <option value="">— Select —</option>
                  {dealTypeOptions.map((d) => <option key={d.id ?? d.type} value={d.id ?? d.type}>{d.name ?? d.reason}</option>)}
                </select>
              </div>
            </div>
            <div style={row}>
              <span style={lbl}>Yield Rate</span>
              <span style={{ fontSize: 12 }}>{placeOrderData?.rate != null ? Number(placeOrderData.rate).toFixed(2) : "-"}</span>
            </div>
          </div>

          {/* Confirmation Details */}
          <div style={secHdr}>Confirmation Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>
            <div style={row}>
              <span style={lbl}>Face Value</span>
              <input style={{ ...inp, width: 140, flex: "none" }} value={placeForm.faceValue} onChange={pf("faceValue")} autoFocus />
              <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, marginLeft: 12 }}>
                <input type="checkbox" checked={placeForm.ignoreSubscriptionCheck} onChange={pfCb("ignoreSubscriptionCheck")} /> Ignore Subscription Check
              </label>
            </div>
            <div style={row}>
              <span style={lbl}>Market Value</span>
              <input style={{ ...inp, width: 140, flex: "none" }} value={placeForm.marketValue} onChange={pf("marketValue")} />
            </div>
            <div style={row}>
              <span style={lbl}>C/Fee</span>
              <input style={{ ...inp, width: 140, flex: "none" }} value={placeForm.cFee} onChange={pf("cFee")} />
            </div>
            <div style={row}>
              <span style={lbl}>Stamp Duty</span>
              <input style={{ ...inp, width: 140, flex: "none" }} value={placeForm.stampDuty} onChange={pf("stampDuty")} />
            </div>
            <div style={row}>
              <span style={lbl}>Handling Fee</span>
              <input style={{ ...inp, width: 100, flex: "none" }} value={placeForm.handlingFee} onChange={pf("handlingFee")} />
              <span style={{ fontSize: 12, margin: "0 6px" }}>=</span>
              <input style={{ ...inp, width: 60, flex: "none" }} value={placeForm.handlingFeeRate} onChange={pf("handlingFeeRate")} />
              <span style={{ fontSize: 12, marginLeft: 4 }}>%</span>
            </div>
            <div style={row}>
              <span style={lbl}>LUSE Charge</span>
              <input style={{ ...inp, width: 140, flex: "none" }} value={placeForm.luseCharge} onChange={pf("luseCharge")} />
            </div>
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <span style={lbl}>Total Price</span>
              <span style={{ fontWeight: 600 }}>
                {(() => {
                  const vals = [placeForm.faceValue, placeForm.marketValue, placeForm.cFee, placeForm.stampDuty, placeForm.handlingFee, placeForm.luseCharge].map((v) => Number(v) || 0);
                  return vals.reduce((a, b) => a + b, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                })()}
              </span>
            </div>
            <div style={row}>
              <span style={lbl}>Counterpart</span>
              <input style={inp} value={placeForm.counterpart} onChange={pf("counterpart")} />
            </div>
            <div style={row}>
              <span style={lbl}>Payment Type</span>
              <select style={inp} value={placeForm.paymentType} onChange={pf("paymentType")}>
                <option value="">— Select —</option>
                {paymentTypeOptions.map((p) => <option key={p.id ?? p.type} value={p.id ?? p.type}>{p.name ?? p.reason}</option>)}
              </select>
            </div>
            <div style={row}>
              <span style={lbl}>Balancing A/C.</span>
              <select style={inp} value={placeForm.balancingAC} onChange={pf("balancingAC")}>
                <option value="">— Select —</option>
              </select>
            </div>
            <div style={{ padding: "4px 0" }}>
              <label style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
                <input type="checkbox" checked={placeForm.requiresScrip} onChange={pfCb("requiresScrip")} /> Requires Scrip
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={() => setPlaceModalOpen(false)}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isPlacing} onClick={() => alert("Place Order Save — endpoint TBD")}>
              <FaSave className="w-4 h-4 mr-2" /> {isPlacing ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Assign Order Counterparty Modal ─────────────────────────── */}
      <Modal
        isOpen={assignModalOpen}
        onRequestClose={() => setAssignModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 500, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Assign Order Counterparty</span>
          <button className="modal-close-btn" onClick={() => setAssignModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Allocation Account Details */}
          <div style={secHdr}>Allocation Account Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>
            <div style={row}>
              <span style={lbl}>Currency</span>
              <select style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={assignForm.currency} disabled>
                <option value="">— Select —</option>
                {currencyOptions.map((c) => <option key={c.id} value={c.id}>{c.reason}</option>)}
              </select>
            </div>
            <div style={row}>
              <span style={lbl}>Name</span>
              <input style={{ ...inp, flex: 1 }} value={assignForm.name} onChange={af("name")} onKeyDown={(e) => { if (e.key === "Enter") handleAssignAccountSearch(); }} />
              <button style={navBtn} title="Search" onClick={handleAssignAccountSearch} disabled={isAssignSearching}>
                {isAssignSearching ? "…" : <FaSearch style={{ fontSize: 10 }} />}
              </button>
              <button style={navBtn} title="Prev" onClick={() => { if (assignSearchIdx > 0) selectAssignSearchResult(assignSearchResults[assignSearchIdx - 1], assignSearchIdx - 1); }}>&lt;</button>
              <button style={navBtn} title="Next" onClick={() => { if (assignSearchIdx < assignSearchResults.length - 1) selectAssignSearchResult(assignSearchResults[assignSearchIdx + 1], assignSearchIdx + 1); }}>&gt;</button>
            </div>
            {assignSearchResults.length > 0 && (
              <div style={{ border: "1px solid #aaa", marginTop: 2, marginBottom: 4, maxHeight: 140, overflowY: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                  <thead><tr style={{ background: "#d4d0c8", position: "sticky", top: 0 }}>
                    <th style={thStyle}>Name</th><th style={thStyle}>Account No.</th><th style={thStyle}>Currency</th><th style={thStyle}>Type</th>
                  </tr></thead>
                  <tbody>
                    {assignSearchResults.map((r, i) => (
                      <tr key={i} onClick={() => selectAssignSearchResult(r, i)}
                        style={{ cursor: "pointer", background: assignSearchIdx === i ? "#cce5ff" : i % 2 === 0 ? "#fff" : "#f5f5f5" }}>
                        <td style={tdStyle}>{r.name || r.Name || ""}</td>
                        <td style={tdStyle}>{r.accountNo || r.AccountNo || ""}</td>
                        <td style={tdStyle}>{r.currCode || r.CurrCode || ""}</td>
                        <td style={tdStyle}>{r.accountTypeName || r.AccountTypeName || ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Account No.</span><span>{assignAcctInfo.accountNo}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Order Limit</span><span>{assignAcctInfo.orderLimit}</span>
              </div>
            </div>
            <div style={{ display: "flex", padding: "3px 0", fontSize: 12 }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Security Value</span><span>{assignAcctInfo.securityValue}</span>
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 90, flexShrink: 0 }}>Cover Value</span><span>{assignAcctInfo.coverValue}</span>
              </div>
            </div>
          </div>

          {/* Allocation Details */}
          <div style={secHdr}>Allocation Details</div>
          <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 6px", marginBottom: 2 }}>
            <div style={{ display: "flex", gap: 16, padding: "3px 0", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Value Date</span>
                <input type="date" style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={assignForm.valueDate} disabled />
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 50, fontSize: 12, flexShrink: 0 }}>Rate</span>
                <input style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={assignForm.rate} disabled />
              </div>
            </div>
            <div style={{ display: "flex", gap: 16, padding: "3px 0", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={lbl}>Maturity Date</span>
                <input type="date" style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={assignForm.maturityDate} disabled />
              </div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
                <span style={{ width: 50, fontSize: 12, flexShrink: 0 }}>Tenor</span>
                <input type="number" style={{ ...inp, background: "#e8e8e8", color: "#888", cursor: "not-allowed" }} value={assignForm.tenor} disabled />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={() => setAssignModalOpen(false)}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isSavingAssign} onClick={handleSaveAssign}>
              <FaSave className="w-4 h-4 mr-2" /> {isSavingAssign ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMOrderAllocationListGrid;
