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
  BriefcaseConveyorBeltIcon,
  ChessQueen,
  CoinsIcon,
  CreditCard,
  Image,
  Landmark,
  RefreshCcw,
  TriangleAlert,
} from "lucide-react";
import {
  FaTimes,
  FaSearch,
  FaBan,
  FaSave,
  FaChessKing,
} from "react-icons/fa";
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

import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import MMPlacementCounterSearchGrid from './MMPlacementCounterSearchGrid';
const exportFormats = ["xlsx", "pdf"];

function SelectedEmployee(props) {
  if (props.employee) {
    return (
      <p id="selected-employee">Selected employee: {props.employee.FullName}</p>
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
  const ic = { display: "flex", alignItems: "center", justifyContent: "center" };

  // Unconfirmed
  if (!data.confirmed && !data.matured && !data.maturitySettled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><TriangleAlert size={20} color="yellow" /></div>;
  }

  // Confirmed, active (status 1)
  if (data.status == 1 && data.confirmed && !data.matured && !data.maturitySettled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><CheckCircle2 size={20} color="green" /></div>;
  }

  // Rejected
  if (data.rejected) {
    return <div style={ic}><XCircle size={20} color="red" /></div>;
  }

  // Fully complete (status 6) — matured, settled, confirmed
  if (data.status == 6 && data.matured && data.maturitySettled && data.maturitySettlementConfirmed) {
    return <div style={ic}><FaChessKing size={20} color="yellow" /></div>;
  }

  // Maturity settled but not yet confirmed
  if (data.confirmed && data.matured && data.maturitySettled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><CreditCard size={20} color="green" /></div>;
  }

  // Matured but not yet settled
  if (data.confirmed && data.matured && !data.maturitySettled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><BriefcaseBusiness size={20} color="brown" /></div>;
  }

  // Settlement confirmed (status 3), not yet matured
  if (data.status == 3 && data.confirmed && data.settled && data.settlementConfirmed && !data.matured && !data.maturitySettled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><BriefcaseConveyorBeltIcon size={20} color="blue" /></div>;
  }

  // Rollover (status 7)
  if (data.status == 7 && data.confirmed && !data.rejected && data.matured && data.maturitySettled && data.maturitySettlementConfirmed) {
    return <div style={ic}><RefreshCcw size={20} color="blue" /></div>;
  }

  // Settled (status 2), not matured
  if (data.status == 2 && data.confirmed && !data.rejected && !data.matured && !data.maturitySettled && data.settled && !data.maturitySettlementConfirmed) {
    return <div style={ic}><CoinsIcon size={20} color="yellow" /></div>;
  }

  return <div style={ic}><span style={{ fontSize: "12px", color: "#999" }}>-</span></div>;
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
const navBtn = { height:22, minWidth:24, padding:"0 4px", fontSize:11, border:"2px outset #fff", background:"#e8e8e8", cursor:"pointer", marginLeft:2, display:"flex", alignItems:"center", justifyContent:"center" };
const thStyle = { padding:"2px 6px", textAlign:"left", fontWeight:700, fontSize:11, borderRight:"1px solid #bbb" };
const tdStyle = { padding:"2px 6px", borderRight:"1px solid #eee", whiteSpace:"nowrap", overflow:"hidden", maxWidth:160 };
const todayLocalStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const fmtDate = (ds) => {
  if (!ds) return "—";
  const d = new Date(ds);
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" });
};
const fmtNum = (v, dp = 2) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits:dp, maximumFractionDigits:dp }) : "—";
const ITEM_MODAL_EMPTY = { name:"", valueDate:todayLocalStr(), maturityDate:"", amount:"", rate:"", tenor:"", accrInterest:0, accountID:0, managementFee:0, commissionRate:0, vat:false, withholdingTax:false, residentShareholdersTax:false, takeOn:false, managed:false };

const ITEM_ACCT_EMPTY  = { accountNo:"", allocationLimit:"", actualBalance:"", availableBalance:"" };

function MMPlacementAllocationItemListGrid(props) {
  const workdate = useSelector((state) => state.workdateparams?.workdate) || todayLocalStr();

  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [itemForm, setItemForm]         = useState(() => ({ ...ITEM_MODAL_EMPTY, valueDate: workdate }));

const [itemAcct, setItemAcct]         = useState(ITEM_ACCT_EMPTY);
  const [inputValue,     setInputValue]     = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [placementDeal,    setPlacementDeal]    = useState(null);
  const [loadingPlacement, setLoadingPlacement] = useState(false);
  const [isSavingItem, setIsSavingItem]   = useState(false);
  const imf = (k) => (e) => setItemForm((p) => ({ ...p, [k]: e.target.value }));
  const imc = (k) => (e) => setItemForm((p) => ({ ...p, [k]: e.target.checked }));

  const loadPlacementDetails = async () => {
    const dealID = props.selectedOrder?.id;
    if (!dealID) return;
    setLoadingPlacement(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dealID, valueDate: workdate }),
      });
      const json = await res.json();
      const d    = json?.data?.[0] ?? null;
      setPlacementDeal(d);
      if (d) {
        const toISO = (ds) => { const dt = new Date(ds); return isNaN(dt.getTime()) ? "" : `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`; };
        setItemForm(p => ({
          ...p,
          valueDate:    toISO(d.valueDate)    || p.valueDate,
          maturityDate: toISO(d.maturityDate) || "",
          rate:         d.rate         ?? "",
          tenor:        d.tenor        ?? "",
          accrInterest: d.interestAccrued ?? 0,
        }));
      }
    } catch (e) { console.error("DealView load error:", e); }
    finally { setLoadingPlacement(false); }
  };

  const handleSaveItem = async () => {
    if (!itemForm.accountID) { alert("Please select an account first."); return; }
    if (!itemForm.amount || Number(itemForm.amount) === 0) { alert("Amount is required."); return; }
    const maturityDate = itemForm.maturityDate || "";
    const rate         = itemForm.rate         ?? 0;
    if (!maturityDate) { alert("Maturity date is required."); return; }
    setIsSavingItem(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_ITEM_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          AllocationOrderID:             props.selectedOrder?.id ?? 0,
          AccountID:                     itemForm.accountID,
          ValueDate:                     itemForm.valueDate,
          MaturityDate:                  maturityDate,
          Rate:                          Number(rate),
          Amount:                        Number(itemForm.amount),
          ChargeVAT:                     itemForm.vat,
          ChargeWitholdingTax:           itemForm.withholdingTax,
          ChargeResidentShareholdersTax: itemForm.residentShareholdersTax,
          CommissionRate:                Number(itemForm.commissionRate) || 0,
          SourceDealID:                  0,
          Managed:                       itemForm.managed,
          TakeOn:                        itemForm.takeOn,
        }),
      });
      const json = await res.json();
      if (json.status === "Ok") {
        handleCloseModal();
        await refetchGridData();
      } else {
        alert(`Save failed: ${json.message}`);
      }
    } catch (e) {
      console.error("AllocationOrderItemCreate error:", e);
      alert("Save error — check console.");
    } finally {
      setIsSavingItem(false);
    }
  };

  const handleOpenModal = () => {
    setItemForm({ ...ITEM_MODAL_EMPTY, valueDate: workdate });
    setPlacementDeal(null);
    setIsModalOpen(true);
    loadPlacementDetails();
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setItemForm({ ...ITEM_MODAL_EMPTY, valueDate: workdate });
    setItemAcct(ITEM_ACCT_EMPTY);
    setInputValue("");
    setIsSearchActive(false);
    setPlacementDeal(null);
  };

  const loadItemAccountDetails = async (accountID, valueDate) => {
    const payload = {
      accountID:        accountID,
      valueDate:        valueDate ?? workdate,
      allocationOrderID: props.selectedOrder?.id ?? 0,
    };
    console.log("AllocationAccountView payload:", JSON.stringify(payload));
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ACCOUNT_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      console.log("AllocationAccountView status:", res.status);
      if (!res.ok) {
        const errText = await res.text();
        console.error("AllocationAccountView error response:", errText);
        return;
      }
      const json = await res.json();
      console.log("AllocationAccountView response:", JSON.stringify(json));
      const d    = json?.data?.[0] ?? {};
      setItemAcct({
        accountNo:        d.accountNo        ?? "",
        allocationLimit:  d.actualCredit     != null ? Number(d.actualCredit).toFixed(2)     : "0.00",
        actualBalance:    d.actualBalance    != null ? Number(d.actualBalance).toFixed(2)    : "0.00",
        availableBalance: d.availableBalance != null ? Number(d.availableBalance).toFixed(2) : "0.00",
      });
      setItemForm((p) => ({
        ...p,
        name:                    d.accountName            ?? p.name,
        accountID:               accountID,
        managementFee:           d.managementFee          ?? 0,
        commissionRate:          d.commissionRate         ?? 0,
        vat:                     d.vatStatus              ?? false,
        withholdingTax:          d.withholdingTaxStatus   ?? false,
        residentShareholdersTax: d.taxStatus              ?? false,
        managed:                 d.managed                ?? false,
      }));
    } catch (e) { console.error("Item account details error:", e); }
  };

  const handleSearch = () => {
    if (!itemForm.name.trim()) return;
    setInputValue(itemForm.name.trim());
    setIsSearchActive(true);
  };

  const handleAccountSelect = (row) => {
    const id = row?.id ?? row?.ID ?? row?.accountID ?? 0;
    setItemForm(p => ({ ...p, name: row?.name || row?.Name || p.name }));
    setIsSearchActive(false);
    if (id) loadItemAccountDetails(id, workdate);
  };

  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false); // ✅ Loading from server
  const [isFiltering, setIsFiltering] = useState(false); // ✅ Filtering locally
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server

  const dataGridRef = useRef(null);

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setLastSelectedRowId(employee.id);
      setgridRowClicked(false);
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [lastSelectedRowId, setLastSelectedRowId] = useState(null);

  // Function to refetch grid data
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        dealID: props.selectedOrder?.id ?? 0,
        filter: true,
      };

      const response = await axios.post(
        getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_ALLOCATION_LIST),
        orderListPayload
      );

      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
        console.log("✅ ALLOCATION ITEM List Data Refreshed:", response.data.data);
        
        // Refocus on the last selected row if it still exists
        if (lastSelectedRowId && dataGridRef.current?.instance) {
          setTimeout(() => {
            const gridInstance = dataGridRef.current?.instance;
            const rowIndex = response.data.data.findIndex(row => row.id === lastSelectedRowId);
            if (rowIndex !== -1) {
              gridInstance.selectRowsByIndexes([rowIndex]);
            }
          }, 100);
        }
      } else {
        setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error refetching grid data:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.filters.showFilters, props.selectedOrder?.id, lastSelectedRowId]);
  
  const [calculationData, setCalculationData] = useState(null);

  // Helper function to format currency
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };



  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

const handleConfirm = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to confirm this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: true, ignoreAllocations: true }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Failed to confirm allocation.");
    }
  } catch (error) {
    console.error("❌ Error confirming allocation:", error);
    alert(`Error confirming allocation: ${error.message}`);
  }
}, [refetchGridData]);


const handleSettle = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to settle this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLE), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: true, paymentType: 0, settlementDate: new Date().toISOString(), paymentReferenceNo: "", counterpart: "", secured: false, balancingAccountID: 0 }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Settle failed.");
    }
  } catch (error) {
    console.error("❌ Error settling allocation:", error);
    alert(`Error settling allocation: ${error.message}`);
  }
}, [refetchGridData]);

const handleMature = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to mature this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_MATURE), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: true }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Mature failed.");
    }
  } catch (error) {
    console.error("❌ Error maturing allocation:", error);
    alert(`Error maturing allocation: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnMature = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to un-mature this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_MATURE), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: false }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Un-mature failed.");
    }
  } catch (error) {
    console.error("❌ Error un-maturing allocation:", error);
    alert(`Error un-maturing allocation: ${error.message}`);
  }
}, [refetchGridData]);

const handleConfirmSettlement = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to confirm the settlement for this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLEMENT_CONFIRM), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: true, sendSMS: false }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Confirm settlement failed.");
    }
  } catch (error) {
    console.error("❌ Error confirming settlement:", error);
    alert(`Error confirming settlement: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnConfirmSettlement = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to un-confirm the settlement for this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLEMENT_CONFIRM), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: false, sendSMS: false }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Un-confirm settlement failed.");
    }
  } catch (error) {
    console.error("❌ Error un-confirming settlement:", error);
    alert(`Error un-confirming settlement: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnSettle = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to un-settle this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_SETTLE), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dealID:             rowData.id,
        status:             false,
        paymentType:        0,
        settlementDate:     null,
        paymentReferenceNo: "",
        counterpart:        "",
        secured:            false,
        balancingAccountID: 0,
      }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Un-settle failed.");
    }
  } catch (error) {
    console.error("❌ Error un-settling allocation:", error);
    alert(`Error un-settling allocation: ${error.message}`);
  }
}, [refetchGridData]);

const handleConfirmWithSignature = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to confirm this allocation with signature?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: true, ignoreAllocations: true, withSignature: true }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Failed to confirm allocation with signature.");
    }
  } catch (error) {
    console.error("❌ Error confirming allocation with signature:", error);
    alert(`Error confirming allocation with signature: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnConfirm = useCallback(async (rowData) => {
  if (!window.confirm("Are you sure you want to un-confirm this allocation?")) return;
  try {
    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.DEAL_CONFIRM), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealID: rowData.id, status: false, ignoreAllocations: true }),
    });
    const result = await response.json();
    if (result.status === "Ok") {
      await refetchGridData();
    } else {
      alert(result.message || "Failed to un-confirm allocation.");
    }
  } catch (error) {
    console.error("❌ Error un-confirming allocation:", error);
    alert(`Error un-confirming allocation: ${error.message}`);
  }
}, [refetchGridData]);

const handleReject = useCallback(async (rowData) => {
  console.log("✅ Reject clicked for:", rowData);
  
  try {
    const payload = {
      id:rowData.id, // Use appropriate ID field
      status: true
    };

    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATIONITEMLIST_REJECT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.status === "Ok") {
      //console.log("✅ Transaction confirmed successfully:", result.message);
      //alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnReject = useCallback(async (rowData) => {
  console.log("✅ Unreject clicked for:", rowData);
  
  try {
    const payload = {
      id:rowData.id, // Use appropriate ID field
      status: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATIONITEMLIST_REJECT), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.status === "Ok") {
      console.log("✅ Transaction confirmed successfully:", result.message);
      alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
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
const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    if (e.row && e.row.rowType === "data") {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isRejected = data.rejected === true;

      e.items.push(
        {
          text: "New Allocation",
          icon: "plus",
          onClick: () => handleNewOrder(e.row.data),
        },
        {
          text: "Bulk Allocation",
          icon: "group",
          onClick: () => console.log("Bulk Allocation TBD", e.row.data),
        },
        { beginGroup: true },
        {
          text: "Confirm Allocation",
          icon: "check",
          disabled: isConfirmed || isRejected,
          onClick: () => handleConfirm(e.row.data),
        },
        {
          text: "Confirm Allocation with Signature",
          icon: "check",
          disabled: isConfirmed || isRejected,
          onClick: () => handleConfirmWithSignature(e.row.data),
        },
        {
          text: "Settle Allocation",
          icon: "money",
          disabled: !isConfirmed || isRejected,
          onClick: () => handleSettle(e.row.data),
        },
        {
          text: "Confirm Allocation Settlement",
          icon: "check",
          disabled: !isConfirmed || isRejected,
          onClick: () => handleConfirmSettlement(e.row.data),
        },
        {
          text: "Mature Allocation",
          icon: "event",
          onClick: () => handleMature(e.row.data),
        },
        { beginGroup: true },
        {
          text: "Un-mature Allocation",
          icon: "revert",
          onClick: () => handleUnMature(e.row.data),
        },
        {
          text: "Un-confirm Allocation Settlement",
          icon: "revert",
          onClick: () => handleUnConfirmSettlement(e.row.data),
        },
        {
          text: "Un-settle Allocation",
          icon: "revert",
          onClick: () => handleUnSettle(e.row.data),
        },
        {
          text: "Un-confirm Allocation",
          icon: "revert",
          disabled: !isConfirmed,
          onClick: () => handleUnConfirm(e.row.data),
        },
        { beginGroup: true },
        {
          text: "Reject Allocation",
          icon: "close",
          disabled: isRejected || isConfirmed,
          onClick: () => handleReject(e.row.data),
        },
        {
          text: "Un-reject Allocation",
          icon: "undo",
          disabled: !isRejected,
          onClick: () => handleUnReject(e.row.data),
        },
        {
          text: "Terminate Allocation",
          icon: "remove",
          onClick: () => console.log("Terminate Allocation TBD", e.row.data),
        },
        { beginGroup: true },
        {
          text: "View Client Account Details",
          icon: "user",
          onClick: () => console.log("View Client Account Details TBD", e.row.data),
        },
        { beginGroup: true },
        {
          text: "Print Client Deal Note",
          icon: "print",
          onClick: () => console.log("Print Client Deal Note TBD", e.row.data),
        },
        {
          text: "Print Client Deal Note with Signature",
          icon: "print",
          onClick: () => console.log("Print Client Deal Note with Signature TBD", e.row.data),
        },
        {
          text: "Print Detailed Client Deal Note",
          icon: "print",
          onClick: () => console.log("Print Detailed Client Deal Note TBD", e.row.data),
        },
        {
          text: "Print Alternative Client Deal Note",
          icon: "print",
          onClick: () => console.log("Print Alternative Client Deal Note TBD", e.row.data),
        },
        {
          text: "MM Fiscal Tax invoice",
          icon: "print",
          onClick: () => console.log("MM Fiscal Tax invoice TBD", e.row.data),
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
    handleConfirm,
    handleConfirmWithSignature,
    handleSettle,
    handleConfirmSettlement,
    handleUnConfirmSettlement,
    handleUnSettle,
    handleMature,
    handleUnMature,
    handleUnConfirm,
    handleReject,
    handleUnReject,
    handleExportToExcel,
  ]
);

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Allocation":
            handleNewOrder(selectedRow);
            break;
          case "Confirm Allocation":
            handleConfirm(selectedRow);
            break;
          case "Confirm Allocation with Signature":
            handleConfirmWithSignature(selectedRow);
            break;
          case "Settle Allocation":
            handleSettle(selectedRow);
            break;
          case "Mature Allocation":
            handleMature(selectedRow);
            break;
          case "Un-mature Allocation":
            handleUnMature(selectedRow);
            break;
          case "Confirm Allocation Settlement":
            handleConfirmSettlement(selectedRow);
            break;
          case "Un-confirm Allocation Settlement":
            handleUnConfirmSettlement(selectedRow);
            break;
          case "Un-settle Allocation":
            handleUnSettle(selectedRow);
            break;
          case "Un-confirm Allocation":
            handleUnConfirm(selectedRow);
            break;
          case "Reject Allocation":
            handleReject(selectedRow);
            break;
          case "Un-reject Allocation":
            handleUnReject(selectedRow);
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
      handleConfirm,
      handleConfirmWithSignature,
      handleSettle,
      handleConfirmSettlement,
      handleUnConfirmSettlement,
      handleUnSettle,
      handleMature,
      handleUnMature,
      handleUnConfirm,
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
          dealID: props.selectedOrder?.id ?? 0,
          filter: true,
        };

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.PLACEMENT_ALLOCATION_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data);
          setApiData(response.data.data);
          console.log("✅ ALLOCATION ITEM List Data:", response.data.data);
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
  }, [props.selectedOrder?.id]);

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
        height="calc(100vh - 100px)" // Grid Fixed Height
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
          dataField="clientNo"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Client No"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={200}
          caption="Counterparty"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="accountID"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Account ID"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={150}
          caption="Value Date"
          dataType="date"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="maturityDate"
          allowHiding={true}
          visible={true}
          width={150}
          caption="Maturity Date"
          dataType="date"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="tenor"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Tenor"
          dataType="number"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="rate"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Rate"
          dataType="number"
          format="#0.00%"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="amount"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Amount"
          dataType="number"
          format="#,##0.00"
        >
          <RequiredRule />
        </Column>

     

        <Column
          dataField="rejected"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Rejected"
          dataType="boolean"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="taxable"
          allowHiding={true}
          visible={true}
          width={100}
          caption="Taxable"
          dataType="boolean"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="commissionPercentage"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Commission %"
          dataType="number"
          format="#0.00%"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="sourceDealID"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Source Deal ID"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="accountNo"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Account No"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="status"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Status"
          dataType="number"
        >
          <RequiredRule />
        </Column>

        <MasterDetail
          enabled={true}
          component={DetailSection}
          defaultExpandedRows={[]}
          autoExpandAll={false}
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
              onClick={() => console.log("Refresh clicked")}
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

      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 560, maxHeight: "92vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Allocate Placement</span>
          <button className="modal-close-btn" onClick={handleCloseModal}><FaTimes /></button>
        </div>

        <div style={{ padding:"4px 10px 10px", background:"#f0f0f0" }}>

          {/* ── Placement Details ─────────────────────────────────── */}
          <div style={secHdr}>Placement Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2, fontSize:12 }}>
            {loadingPlacement ? (
              <div style={{ padding:"8px", color:"#666" }}>Loading…</div>
            ) : placementDeal ? (
              <>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Counterparty</span>
                    <span style={{ fontWeight:600 }}>{placementDeal.counterpartyName}</span>
                  </div>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={{ width:100, flexShrink:0 }}>Currency</span>
                    <span style={{ color:"#1a56db", fontWeight:600 }}>{placementDeal.currCode}</span>
                  </div>
                </div>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Deal No.</span>
                    <span>{placementDeal.dealNo}</span>
                  </div>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={{ width:100, flexShrink:0 }}>Rate</span>
                    <span>{fmtNum(placementDeal.rate)}</span>
                  </div>
                </div>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Value Date</span>
                    <span>{fmtDate(placementDeal.valueDate)}</span>
                  </div>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={{ width:100, flexShrink:0 }}>Nominal</span>
                    <span>{fmtNum(placementDeal.nominal)}</span>
                  </div>
                </div>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Maturity Date</span>
                    <span>{fmtDate(placementDeal.maturityDate)}</span>
                  </div>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={{ width:100, flexShrink:0 }}>Maturity Value</span>
                    <span>{fmtNum(placementDeal.maturityValue)}</span>
                  </div>
                </div>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Tenor</span>
                    <span>{placementDeal.tenor ?? "—"}</span>
                  </div>
                </div>
                <div style={{ display:"flex", padding:"2px 0" }}>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={lbl}>Instrument Lim.</span>
                    <span>{fmtNum(placementDeal.instrumentLimit)}</span>
                  </div>
                  <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                    <span style={{ width:100, flexShrink:0 }}>Actual Limit</span>
                    <span>{fmtNum(placementDeal.instrumentActualLimit)}</span>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ padding:"8px", color:"#999" }}>No placement selected</div>
            )}
          </div>

          {/* ── Allocation Account Details ─────────────────────────── */}
          <div style={secHdr}>Allocation Account Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2 }}>

            {/* Name + search */}
            <div style={row}>
              <span style={lbl}>Name</span>
              <input
                style={{ ...inp, flex:1 }}
                value={itemForm.name}
                onChange={(e) => { imf("name")(e); setIsSearchActive(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
              />
              <button style={navBtn} title="Search" onClick={handleSearch}>
                <FaSearch style={{ fontSize:10 }} />
              </button>
            </div>

            {/* Search results grid */}
            {isSearchActive && (
              <MMPlacementCounterSearchGrid
                inputed={inputValue}
                onSelect={handleAccountSelect}
              />
            )}

            {/* Account No. | Allocation Limit */}
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Account No.</span>
                <span>{itemAcct.accountNo}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, flexShrink:0 }}>Allocation Limit</span>
                <span>{itemAcct.allocationLimit}</span>
              </div>
            </div>

            {/* Actual Balance | Available Balance */}
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Actual Balance</span>
                <span>{itemAcct.actualBalance}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, flexShrink:0 }}>Available Balance</span>
                <span>{itemAcct.availableBalance}</span>
              </div>
            </div>
          </div>

          {/* ── Allocation Details ────────────────────────────────── */}
          <div style={secHdr}>Allocation Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>

            {/* Nominal | Rate */}
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Nominal</span>
                <input style={inp} value={itemForm.amount} onChange={imf("amount")} />
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, fontSize:12, flexShrink:0 }}>Rate</span>
                <input type="number" style={{ ...inp, flex:"none", width:90 }} value={itemForm.rate} onChange={imf("rate")} />
              </div>
            </div>

            {/* Value Date | Commission Rate */}
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Value Date</span>
                <input type="date" style={{ ...inp, maxWidth:160 }} value={itemForm.valueDate} onChange={imf("valueDate")} />
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, fontSize:12, flexShrink:0 }}>Commission Rate</span>
                <input type="number" style={{ ...inp, flex:"none", width:90 }} value={itemForm.commissionRate} onChange={imf("commissionRate")} />
              </div>
            </div>

            {/* Maturity Date | Tenor + annum */}
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Maturity Date</span>
                <input type="date" style={{ ...inp, maxWidth:160 }} value={itemForm.maturityDate} onChange={imf("maturityDate")} />
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center", gap:4 }}>
                <span style={{ width:110, fontSize:12, flexShrink:0 }}>Tenor</span>
                <input type="number" style={{ ...inp, flex:"none", width:70 }} value={itemForm.tenor} onChange={imf("tenor")} />
                <span style={{ fontSize:12, color:"#555", marginLeft:4 }}>{placementDeal?.annum ?? ""}</span>
              </div>
            </div>

            {/* Accr. Interest */}
            <div style={{ display:"flex", padding:"3px 0", alignItems:"center" }}>
              <span style={lbl}>Accr. Interest</span>
              <input type="number" style={{ ...inp, flex:"none", width:100, textAlign:"right" }} value={itemForm.accrInterest} onChange={imf("accrInterest")} />
            </div>

            {/* Checkboxes row 1: VAT + Witholding Tax | Managed */}
            <div style={{ display:"flex", padding:"4px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", gap:16, alignItems:"center" }}>
                <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                  <input type="checkbox" checked={itemForm.vat} onChange={imc("vat")} /> VAT
                </label>
                <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                  <input type="checkbox" checked={itemForm.withholdingTax} onChange={imc("withholdingTax")} /> Witholding Tax
                </label>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                  <input type="checkbox" checked={itemForm.managed} onChange={imc("managed")} /> Managed
                </label>
              </div>
            </div>

            {/* Checkboxes row 2: Take On + Resident Shareholders Tax */}
            <div style={{ display:"flex", padding:"4px 0", alignItems:"center", gap:24 }}>
              <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                <input type="checkbox" checked={itemForm.takeOn} onChange={imc("takeOn")} /> Take On
              </label>
              <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                <input type="checkbox" checked={itemForm.residentShareholdersTax} onChange={imc("residentShareholdersTax")} /> Resident Shareholders Tax
              </label>
            </div>
          </div>

          {/* ── Buttons ──────────────────────────────────────────── */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSaveItem}
              disabled={isSavingItem}
            >
              <FaSave className="w-4 h-4 mr-2" /> {isSavingItem ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

    </div>
  );
}

export default MMPlacementAllocationItemListGrid;