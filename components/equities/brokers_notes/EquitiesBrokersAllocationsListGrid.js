import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import "./EquitiesBrokersListGrid.css";
import Modal from "react-modal";
import { customizeAmount } from "@/components/utils/formatters";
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
  Scrolling,
} from "devextreme-react/data-grid";
import {
  Badge,
  BriefcaseBusiness,
  ChessQueen,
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
import { useSelector } from "react-redux";

import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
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

  if (
    data.confirmed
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

    !data.rejected &&
    !data.confirmed 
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

function EquitiesBrokersAllocationsListGrid(props) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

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
      console.log("Selected order:", employee);
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [lastSelectedRowId, setLastSelectedRowId] = useState(null);

  // New Allocation modal state
  const [allocInputValue, setAllocInputValue] = useState("");
  const [allocSearchData, setAllocSearchData] = useState([]);
  const [allocIsSearchActive, setAllocIsSearchActive] = useState(false);
  const [allocSearchLoading, setAllocSearchLoading] = useState(false);
  const [allocAccountDetails, setAllocAccountDetails] = useState(null);
  const [allocAccountLoading, setAllocAccountLoading] = useState(false);
  const [allocSelectedAccountId, setAllocSelectedAccountId] = useState(null);
  const [allocAllocated, setAllocAllocated] = useState("");
  const [allocSaving, setAllocSaving] = useState(false);

  // Batch details — fetched on every row reselection (batchID change)
  const [batchDetails, setBatchDetails] = useState(null);
  const [batchDetailsLoading, setBatchDetailsLoading] = useState(false);
  const batchDetailsRef = useRef(null);

  useEffect(() => {
    if (!props.batchID) {
      setBatchDetails(null);
      batchDetailsRef.current = null;
      return;
    }
    const fetchBatchDetails = async () => {
      setBatchDetailsLoading(true);
      try {
        const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.BATCH_DETAILS), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batchID: props.batchID }),
        });
        const result = await res.json();
        if (result.status === "Ok" && result.data?.length > 0) {
          setBatchDetails(result.data[0]);
          batchDetailsRef.current = result.data[0];
          console.log("✅ BATCH_DETAILS loaded for batchID:", props.batchID, result.data[0]);
        } else {
          setBatchDetails(null);
          batchDetailsRef.current = null;
          console.warn("⚠️ BATCH_DETAILS no data for batchID:", props.batchID);
        }
      } catch (err) {
        console.error("❌ Batch details fetch error:", err);
      } finally {
        setBatchDetailsLoading(false);
      }
    };
    fetchBatchDetails();
  }, [props.batchID]);

  // Delete Allocation confirmation modal state
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleteSaving, setDeleteSaving] = useState(false);

  // Reject Single Allocation confirmation modal state
  const [isRejectSingleConfirmOpen, setIsRejectSingleConfirmOpen] = useState(false);
  const [rejectSingleRow, setRejectSingleRow] = useState(null);
  const [rejectSingleSaving, setRejectSingleSaving] = useState(false);
  const [isReverseRejection, setIsReverseRejection] = useState(false);

  // Reject reason modal state
  const [isRejectReasonModalOpen, setIsRejectReasonModalOpen] = useState(false);
  const [rejectReasonSelected, setRejectReasonSelected] = useState("");
  const [rejectReasonText, setRejectReasonText] = useState("");
  const [rejectReasonSaving, setRejectReasonSaving] = useState(false);

  const clientParams = useSelector((state) => state.clientparams);
  const rejectionReasonOptions = clientParams?.data?.RejectionReasonType || [];

  // Function to refetch grid data
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const orderListPayload = {
        batchID: props.batchID || 0,
   
      };

      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES_BROKER.BROKERS_ITEM_LIST),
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
  }, [props.batchID, lastSelectedRowId]);

  useEffect(() => {
    if (!props.reloadTrigger) return;
    refetchGridData();
  }, [props.reloadTrigger]);

const handleConfirm = useCallback(async (rowData) => {
  console.log("✅ Confirm clicked for:", rowData);
  
  try {
    const payload = {
      id:rowData.id, // Use appropriate ID field
      status: true
    };

    const response = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_ALLOCATIONITEMLIST_CONFIRM), {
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
      alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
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



  const handleRejectSingleAllocation = useCallback((rowData) => {
    setRejectSingleRow(rowData);
    setIsReverseRejection(rowData.rejected === true);
    setIsRejectSingleConfirmOpen(true);
  }, []);

  const handleRejectSingleConfirmYes = useCallback(async () => {
    setIsRejectSingleConfirmOpen(false);
    if (isReverseRejection) {
      if (!rejectSingleRow) return;
      setRejectSingleSaving(true);
      try {
        const reversePayload = { shareDealID: rejectSingleRow.id };
        const reverseUrl = getApiUrl(API_CONFIG.EQUITIES.SHARE_DEAL_REVERSE_REJECTION);
        console.log("🔄 [handleReverseRejection] URL:", reverseUrl);
        console.log("🔄 [handleReverseRejection] Payload:", JSON.stringify(reversePayload));
        const res = await fetch(reverseUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reversePayload),
        });
        const result = await res.json();
        if (result.status === "Ok") {
          setRejectSingleRow(null);
          refetchGridData();
        } else {
          alert(result.message || "Failed to reverse rejection.");
        }
      } catch (err) {
        console.error("Reverse rejection error:", err);
        alert("An error occurred while reversing the rejection.");
      } finally {
        setRejectSingleSaving(false);
      }
    } else {
      setRejectReasonSelected("");
      setRejectReasonText("");
      setIsRejectReasonModalOpen(true);
    }
  }, [isReverseRejection, rejectSingleRow, refetchGridData]);

  const handleRejectReasonSave = useCallback(async () => {
    if (!rejectSingleRow) return;
    const reason = rejectReasonSelected || rejectReasonText;
    if (!reason.trim()) {
      alert("Please select or enter a rejection reason.");
      return;
    }
    setRejectReasonSaving(true);
    try {
      // 1. Save the rejection reason text on the share deal
      const reasonRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SET_REJECTION_REASON), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rejectSingleRow.id,
          rejectionReason: reason,
          transaction: false,
          batch: false,
          allocation: true,
          allocations: false,
          unitDeal: false,
          unitTransfer: false,
          propertyDeal: false,
          propertyUnitDeal: false,
        }),
      });
      const reasonResult = await reasonRes.json();
      if (reasonResult.status !== "Ok") {
        alert(reasonResult.message || "Failed to save rejection reason.");
        return;
      }

      // 2. Set the rejected status on the share deal
      const statusRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_SET_ALLOCATION_REJECT_STATUS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchID: props.batchID || 0,
          shareDealID: rejectSingleRow.id,
          singleDeal: true,
          statusValue: true,
        }),
      });
      const statusResult = await statusRes.json();
      if (statusResult.status === "Ok") {
        setIsRejectReasonModalOpen(false);
        setRejectSingleRow(null);
        refetchGridData();
      } else {
        alert(statusResult.message || "Failed to set reject status.");
      }
    } catch (err) {
      console.error("❌ Reject single allocation error:", err);
      alert("An error occurred while rejecting the allocation.");
    } finally {
      setRejectReasonSaving(false);
    }
  }, [rejectSingleRow, rejectReasonSelected, rejectReasonText, props.batchID, refetchGridData]);

  const handleReverseRejection = useCallback(async (rowData) => {
    if (!rowData) return;
    const confirmed = window.confirm("Reverse rejection for this allocation?");
    if (!confirmed) return;
    try {
      // Nullify the rejection reason
      const reasonRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.SET_REJECTION_REASON), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: rowData.id,
          rejectionReason: null,
          transaction: false,
          batch: false,
          allocation: true,
          allocations: false,
          unitDeal: false,
          unitTransfer: false,
          propertyDeal: null,
          propertyUnitDeal: null,
        }),
      });
      const reasonResult = await reasonRes.json();
      if (reasonResult.status !== "Ok") {
        alert(reasonResult.message || "Failed to clear rejection reason.");
        return;
      }

      // Set rejected = false on the share deal
      const statusRes = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_SET_ALLOCATION_REJECT_STATUS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchID: 0,
          shareDealID: rowData.id,
          singleDeal: true,
          statusValue: false,
        }),
      });
      const statusResult = await statusRes.json();
      if (statusResult.status === "Ok") {
        refetchGridData();
      } else {
        alert(statusResult.message || "Failed to reverse rejection status.");
      }
    } catch (err) {
      console.error("❌ Reverse rejection error:", err);
      alert("An error occurred while reversing the rejection.");
    }
  }, [refetchGridData]);

  const handleNewAllocation = useCallback(() => {
    setAllocInputValue("");
    setAllocSearchData([]);
    setAllocIsSearchActive(false);
    setAllocAccountDetails(null);
    setAllocSelectedAccountId(null);
    setAllocAllocated("");
    handleOpenModal();
  }, [handleOpenModal]);

  const handleAllocSearch = useCallback(async (e) => {
    console.log("*****************************");
    console.log(props.parentRow);
    console.log(props.parentRow.custodialGroup);
    console.log(props.parentRow.currencyID);
    console.log("*****************************");
    e.preventDefault();
    if (!allocInputValue.trim()) return;
    setAllocSearchLoading(true);
    setAllocIsSearchActive(false);
    try {
      const payload = {
        accountTypeName: "",
        searchString: allocInputValue,
        valueDate: new Date().toISOString(),
        eqAllowAllocation: false,
        eqAllowTransaction: true,
        eqAllowSettlement: false,
        mmAllowPlacement: false,
        mmAllowAllocation: false,
        mmAllowTransaction: false,
        mmAllowSettlement: false,
        utAllowAllocation: false,
        utAllowTransaction: false,
        positiveBalances: false,
        useCustodialGroup: true,
        custodialGroup: batchDetails?.custodialGroup || 0,
        currencyID: batchDetails?.currencyID || 0,
        eqAllowStatement: false,
        mmAllowStatement: false,
        utAllowStatement: false,
        prAllowAllocation: false,
        prAllowTransaction: false,
        prAllowSettlement: false,
        prAllowStatement: false,
        usedOnly: false,
      };
      const res = await fetch(getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      setAllocSearchData(result.data || []);
      setAllocIsSearchActive(true);
    } catch (err) {
      console.error("Account search error:", err);
    } finally {
      setAllocSearchLoading(false);
    }
  }, [allocInputValue, batchDetails]);

  const handleAllocAccountSelect = useCallback(async (account) => {
    if (!account) return;
    setAllocSelectedAccountId(account.id);
    const bd = batchDetailsRef.current;
    const payload = {
      accountID: account.id,
      counterID: bd?.counterID || 0,
      valueDate: bd?.valueDate || new Date().toISOString(),
    };
    setAllocInputValue(account.name || account.accountName || "");
    setAllocIsSearchActive(false);
    setAllocSearchData([]);
    setAllocAccountLoading(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES.EQACCOUNT_DETAILS), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok" && result.data?.length > 0) {
        setAllocAccountDetails(result.data[0]);
      }
    } catch (err) {
      console.error("Account details fetch error:", err);
    } finally {
      setAllocAccountLoading(false);
    }
  }, []);

  const handleAllocSave = useCallback(async () => {
    if (!allocAccountDetails || !allocAllocated) return;
    setAllocSaving(true);
    try {
      const bd = batchDetailsRef.current;
      const payload = {
        batchType: bd?.batchType || 0,
        batchID: props.batchID || 0,
        accountID: allocSelectedAccountId || 0,
        valueDate: bd?.valueDate || new Date().toISOString(),
        counterID: bd?.counterID || 0,
        quantity: parseInt(allocAllocated) || 0,
        brokerID: bd?.brokerID || 0,
      };
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.ALLOCATE_SHARES), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      console.log(JSON.stringify(payload));
      console.log(getApiUrl(API_CONFIG.EQUITIES_BROKER.ALLOCATE_SHARES));
      const result = await res.json();
      if (result.status === "Ok") {
        handleCloseModal();
        refetchGridData();
      } else {
        alert(result.message || "Failed to allocate shares.");
      }
    } catch (err) {
      console.error("Error allocating shares:", err);
      alert("An error occurred while allocating shares.");
    } finally {
      setAllocSaving(false);
    }
  }, [allocAccountDetails, allocAllocated, props.batchID, handleCloseModal, refetchGridData]);

  const handleDeleteAllocation = useCallback((rowData) => {
    setDeleteRow(rowData);
    setIsDeleteConfirmOpen(true);
  }, []);

  const handleDeleteConfirmYes = useCallback(async () => {
    if (!deleteRow) return;
    setDeleteSaving(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.EQ_ALLOCATION_DEACTIVATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareDealID: deleteRow.id }),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        setIsDeleteConfirmOpen(false);
        setDeleteRow(null);
        refetchGridData();
      } else {
        alert(result.message || "Failed to delete allocation.");
      }
    } catch (err) {
      console.error("Error deleting allocation:", err);
      alert("An error occurred while deleting the allocation.");
    } finally {
      setDeleteSaving(false);
    }
  }, [deleteRow, refetchGridData]);

  const handlePrintLetterToClient = useCallback(async (rowData) => {
    try {
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.LETTER_TO_CLIENT), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify({ dealId: rowData.id }),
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
      console.error("Error fetching letter to client PDF:", error);
      alert("Failed to load PDF: " + error.message);
    }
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
      const parentConfirmed = props.parentConfirmed === true;
      const rowConfirmed    = data.confirmed === true;
      const rowRejected     = data.rejected  === true;

      e.items.push(
        {
          text: "Confirm",
          icon: "check",
          disabled: !(parentConfirmed && !rowConfirmed && !rowRejected),
          onClick: () => handleConfirm(data),
        },
        { text: "Reject",
           icon: "close",  onClick: () => handleReject(data) ,
             disabled: true
        },
        {
          text: "Reject Single Allocation",
          icon: "minus",
          disabled: (parentConfirmed && !rowConfirmed),
          onClick: () => handleRejectSingleAllocation(data),
        },
        {
          text: "Reverse Single Allocation Rejection",
          icon: "revert",
          disabled: !rowRejected,
          onClick: () => handleReverseRejection(data),
        },
        { text: "New Allocation",         icon: "plus",  onClick: () => handleNewAllocation(data) },
        { text: "Delete Allocation",      icon: "trash", onClick: () => handleDeleteAllocation(data) },
        { text: "Print Letter to Client", icon: "print", onClick: () => handlePrintLetterToClient(data) },
      );

      setSelectedRow(data);
    }
  },
  [props.parentConfirmed, handleConfirm, handleReject, handleRejectSingleAllocation, handleReverseRejection, handleNewAllocation, handleDeleteAllocation, handlePrintLetterToClient]
);

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "Confirm":                  handleConfirm(selectedRow);                  break;
          case "Reject":                   handleReject(selectedRow);                   break;
          case "Reject Single Allocation": handleRejectSingleAllocation(selectedRow);   break;
          case "Reverse Single Allocation Rejection":        handleReverseRejection(selectedRow);         break;
          case "New Allocation":           handleNewAllocation(selectedRow);            break;
          case "Delete Allocation":        handleDeleteAllocation(selectedRow);         break;
          case "Print Letter to Client":   handlePrintLetterToClient(selectedRow);      break;
          default: break;
        }
      }
    },
    [selectedRow, handleConfirm, handleReject, handleRejectSingleAllocation, handleReverseRejection, handleNewAllocation, handleDeleteAllocation, handlePrintLetterToClient]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
           batchID: props.batchID || 0,
        };

        console.log(
          "📋 ALLOCATION ITEM LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES_BROKER.BROKERS_ITEM_LIST),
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
  }, [props.batchID]);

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
          dataField="counterparty"
          allowHiding={true}
          visible={true}
          width={250}
          caption="Client"
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="clientNo"
          allowHiding={true}
          visible={true}
          width={80}
          caption="Client No"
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
          dataField="quantity"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Quantity"
        >
          <RequiredRule />
        </Column>

         <Column
          dataField="confirmed"
          allowHiding={true}
          visible={true}
          width={120}
          caption="Confirmed"
        >
          <RequiredRule />
        </Column>
         <Column
          dataField="rejected"
          allowHiding={true}
          visible={true}
          width={50}
          caption="Rejected"
          dataType="boolean"
        
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={150}
          caption="Creation Date"
          dataType="date"
        >
          <RequiredRule />
        </Column>

       {/*<Column
          dataField="confirmed"
          allowHiding={true}
          visible={true}
          width={50}
          caption="Confirmed"
          dataType="boolean"
        
        >
          <RequiredRule />
        </Column>*/}
        
      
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

     
      {/* ── Broker's Note Allocation Modal ─────────────────────── */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Broker's Note Allocation
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body" style={{ minWidth: 520 }}>

          {/* ── Broker's Note Details ────────────────────────────── */}
          <div className="card-divider2" style={{ fontWeight: 600, fontSize: 12, background: "#e8e8e8", padding: "4px 8px", marginBottom: 6 }}>
            Broker's Note Details
          </div>
          {batchDetailsLoading ? (
            <div style={{ fontSize: 12, color: "#999", padding: "4px 8px 10px" }}>Loading...</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "4px 16px", fontSize: 12, padding: "2px 8px 10px" }}>
              <div><span style={{ color: "#666" }}>Note No.&nbsp;</span><strong>{batchDetails?.batchNo || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Value Date&nbsp;</span><strong style={{ color: "#1565c0" }}>{batchDetails?.valueDate ? new Date(batchDetails.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "numeric", year: "numeric" }) : "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Counter&nbsp;</span><strong style={{ color: "#1565c0" }}>{batchDetails?.name || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Broker&nbsp;</span><strong style={{ color: "#1565c0" }}>{batchDetails?.bRokerName || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Custodial Group&nbsp;</span><strong>{batchDetails?.custodialGroupName || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Category&nbsp;</span><strong>{batchDetails?.scripCategoryName || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Type&nbsp;</span><strong style={{ color: "#1565c0" }}>{batchDetails?.batchTypeName || "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Quantity&nbsp;</span><strong>{batchDetails?.purchaseQuantity != null ? Number(batchDetails.purchaseQuantity).toLocaleString() : "—"}</strong></div>
              <div><span style={{ color: "#666" }}>Unallocated&nbsp;</span><strong>{batchDetails?.unallocatedShares ?? "—"}</strong></div>
            </div>
          )}

          {/* ── Allocation Account Details ───────────────────────── */}
          <div className="card-divider2" style={{ fontWeight: 600, fontSize: 12, background: "#e8e8e8", padding: "4px 8px",marginTop:5, marginBottom: 6 }}>
            Allocation Account Details
          </div>
          <div style={{ padding: "4px 8px 8px", fontSize: 12 }}>
            {/* Search bar */}
            <form onSubmit={handleAllocSearch} style={{ display: "flex", gap: 4, marginBottom: 6 }}>
              <span style={{ width: 90, textAlign: "right", color: "#666", lineHeight: "24px", flexShrink: 0 }}>Name</span>
              <input
                type="text"
                placeholder="Search account..."
                value={allocInputValue}
                onChange={(e) => { setAllocInputValue(e.target.value); if (allocIsSearchActive) setAllocIsSearchActive(false); }}
                style={{ flex: 1, height: 24, fontSize: 12, border: "1px solid #999", padding: "0 6px", borderRadius: 2 }}
              />
              <button
                type="submit"
                disabled={allocSearchLoading}
                style={{ height: 24, padding: "0 12px", fontSize: 12, background: "#e5e7eb", border: "1px solid #999", cursor: "pointer", borderRadius: 2 }}
              >
                {allocSearchLoading ? "..." : "Search"}
              </button>
            </form>

            {/* Search results grid */}
            {allocIsSearchActive && (
              <div style={{ marginBottom: 8 }}>
                <DataGrid
                  dataSource={allocSearchData}
                  keyExpr="id"
                  height={150}
                  columnAutoWidth={true}
                  style={{ fontSize: 12 }}
                  onSelectionChanged={(e) => {
                    if (!e.currentSelectedRowKeys?.length) return;
                    e.component.byKey(e.currentSelectedRowKeys[0]).done(handleAllocAccountSelect);
                  }}
                >
                  <Scrolling mode="standard" showScrollbar="always" />
                  <Selection mode="single" />
                  <FilterRow visible={true} />
                  <Column dataField="accountNo" caption="Account No" width={120} />
                  <Column dataField="clientNo" caption="Client No"  width={80} />
                  <Column dataField="name" caption="Account Name" />
                   <Column dataField="narrative" caption="Narrative" />
                  <Column dataField="currCode" caption="Currency" width={80} />
                  <Column dataField="accountTypeName" caption="Type" width={100} />
                  <Column dataField="actualBalance" caption="Balance" customizeText={customizeAmount} width={110} />
                  <Column dataField="availableBalance" caption="Available Balance" customizeText={customizeAmount} width={110} />
                  <Column dataField="custodialGroupName" caption="Custodial Group" width={100} />
                  <Column dataField="emailAddress" caption="Email Address" width={100} />
                </DataGrid>
              </div>
            )}

            {/* Account detail fields */}
            {allocAccountLoading && (
              <div style={{ marginLeft: 96, fontSize: 12, color: "#999" }}>Loading account details...</div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3px 24px", marginLeft: 0 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ width: 90, textAlign: "right", color: "#666" }}>Account No.</span>
                <span style={{ color: "#1565c0" }}>{allocAccountDetails?.accountNo || ""}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ color: "#1565c0" }}>Client No.</span>
                <span>{allocAccountDetails?.clientNo || ""}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ width: 90, textAlign: "right", color: "#666" }}>Actual Balance</span>
                <span>{allocAccountDetails?.actualBalance != null ? Number(allocAccountDetails.actualBalance).toLocaleString(undefined, { minimumFractionDigits: 2 }) : ""}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ color: "#1565c0" }}>Available Balance</span>
                <span>{allocAccountDetails?.availableBalance != null ? Number(allocAccountDetails.availableBalance).toLocaleString(undefined, { minimumFractionDigits: 2 }) : ""}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ width: 90, textAlign: "right", color: "#666" }}>Shares Held</span>
                <span>{allocAccountDetails?.sharesHeld != null ? Number(allocAccountDetails.sharesHeld).toLocaleString() : ""}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ color: "#1565c0" }}>Share Market Value</span>
                <span>{allocAccountDetails?.shareMarketValue != null ? Number(allocAccountDetails.shareMarketValue).toLocaleString(undefined, { minimumFractionDigits: 2 }) : ""}</span>
              </div>
            </div>
          </div>

          {/* ── Allocation Details ───────────────────────────────── */}
          <div className="card-divider2" style={{ fontWeight: 600, fontSize: 12, background: "#e8e8e8", padding: "4px 8px",marginTop:5, marginBottom: 10 }}>
            Allocation Details
          </div>
          <div style={{ padding: "4px 8px 12px", fontSize: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 90, textAlign: "right", color: "#666" }}>Allocated</span>
              <input
                type="number"
                value={allocAllocated}
                onChange={(e) => setAllocAllocated(e.target.value)}
                style={{ width: 160, border: "1px solid #ccc", padding: "2px 6px", fontSize: 12 }}
              />
            </div>
          </div>

          {/* ── Action Buttons ───────────────────────────────────── */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={allocSaving || !allocAccountDetails || !allocAllocated}
              onClick={handleAllocSave}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {allocSaving ? "Saving..." : "Save"}
            </ShadcnButton>
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={allocSaving}
              onClick={handleCloseModal}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Delete Allocation confirmation ───────────────────────── */}
      <Modal
        isOpen={isDeleteConfirmOpen}
        onRequestClose={() => setIsDeleteConfirmOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaTimes /> Delete Allocation
          </h2>
          <button className="modal-close-btn" onClick={() => setIsDeleteConfirmOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div className="flex items-center gap-4 mb-6">
            <span style={{ fontSize: 36, color: "#f5a623" }}>⚠</span>
            <span className="text-sm">Are you sure you want to delete this allocation?</span>
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={deleteSaving}
              onClick={() => setIsDeleteConfirmOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> No
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={deleteSaving}
              onClick={handleDeleteConfirmYes}
            >
              <FaCheck className="w-4 h-4 mr-2" />
              {deleteSaving ? "Deleting..." : "Yes, Delete"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isRejectSingleConfirmOpen}
        onRequestClose={() => setIsRejectSingleConfirmOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaTimes /> {isReverseRejection ? "Reverse Rejection" : "Reject Allocation"}
          </h2>
          <button className="modal-close-btn" onClick={() => setIsRejectSingleConfirmOpen(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div className="flex items-center gap-4 mb-6">
            <span style={{ fontSize: 36, color: "#f5a623" }}>⚠</span>
            <span className="text-sm">
              {isReverseRejection
                ? "Are you sure you want to reverse rejection of this allocation?"
                : "Are you sure you want to reject this allocation?"}
            </span>
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={rejectSingleSaving}
              onClick={() => setIsRejectSingleConfirmOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> No
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={rejectSingleSaving}
              onClick={handleRejectSingleConfirmYes}
            >
              <FaCheck className="w-4 h-4 mr-2" />
              {rejectSingleSaving
                ? (isReverseRejection ? "Reversing..." : "Rejecting...")
                : (isReverseRejection ? "Yes, Reverse" : "Yes, Reject")}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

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

export default EquitiesBrokersAllocationsListGrid;
