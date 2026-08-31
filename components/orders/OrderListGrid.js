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
  FaSyncAlt,
  FaEdit,
  FaTimes,
  FaCheck,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
} from "react-icons/fa";
import { IconGitBranch } from "@tabler/icons-react"
import { Button as ShadcnButton  } from "@/components/ui/button"
import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel"; // ✅ Add LoadPanel

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./OrderListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, TriangleAlert, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../buttons/IconRow";
import OrderDetailsTexts2 from "./OrderDetailsTexts2";
import GenericTabs  from "../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from '../searchbox/CounterSearchGrid';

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

  if (data.confirmed) {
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

    if (!data.rejected && !data.confirmed) {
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
const CONF_ACCT_EMPTY = { actualBalance:"", availableBalance:"" };

function OrderListGrid(props) {
  const count = useSelector(state => state.counter) || { accountNo: 'N/A', currCode: 'N/A' };
  const clientparams = useSelector((state) => state.clientparams);
  const rejectionReasonOptions = clientparams?.data?.RejectionReasonType || [];
const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const accountDetails = useSelector(state => state.accountdetails);
  const accountData = accountDetails.data;

    const [lastSelectedRowId, setLastSelectedRowId] = useState(null);
  const genericTabsRef = useRef(null);

  const handleOpenModal = () => { setModalKey(k => k + 1); setIsModalOpen(true); };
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

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearchActive(true);
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      setLastSelectedRowId(employee.id);
      console.log("Selected order:", employee);
      store.dispatch(incrementByAmount(employee));

      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, [props.onSelectOrder]);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [calculationData, setCalculationData] = useState(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmRow,       setConfirmRow]       = useState(null);
  const [confirmAcct,      setConfirmAcct]      = useState(CONF_ACCT_EMPTY);
  const [confirmTakeOn,    setConfirmTakeOn]    = useState(false);
  const [isConfirming,     setIsConfirming]     = useState(false);
  const [infoModalOpen,    setInfoModalOpen]    = useState(false);
  const [infoDealNo,       setInfoDealNo]       = useState("");

  const [rejectModalOpen,    setRejectModalOpen]    = useState(false);
  const [rejectRow,          setRejectRow]          = useState(null);
  const [rejectAcct,         setRejectAcct]         = useState(CONF_ACCT_EMPTY);
  const [rejectReason,       setRejectReason]       = useState("");
  const [rejectComment,      setRejectComment]      = useState("");
  const [isRejecting,        setIsRejecting]        = useState(false);

  const [unRejectModalOpen,  setUnRejectModalOpen]  = useState(false);
  const [unRejectRow,        setUnRejectRow]        = useState(null);
  const [isUnRejecting,      setIsUnRejecting]      = useState(false);

    const refetchGridData = useCallback(async () => {
    setIsLoading(true);
         try {
        const orderListPayload = {
          filter: props.filters?.isFilterChecked,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.ORDERS.ORDERLIST),
          orderListPayload
        );

        console.log("📥 ZZ Refetch response:", response);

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
  }, [props.filters.showFilters, lastSelectedRowId]);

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

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

  const handleConfirm = useCallback(async (rowData) => {
    setConfirmRow(null);
    setConfirmAcct(CONF_ACCT_EMPTY);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID: rowData.id }),
      });
      if (res.ok) {
        const json = await res.json();
        const d    = json?.data?.[0] ?? {};
        setConfirmRow(d);
        setConfirmTakeOn(d.takeOn ?? false);
        setConfirmAcct({
          actualBalance:    d.actualBalance    != null ? Number(d.actualBalance).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) : "0.00",
          availableBalance: d.availableBalance != null ? Number(d.availableBalance).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) : "0.00",
        });
      }
    } catch (e) { console.error("Confirm modal load error:", e); }
    setConfirmModalOpen(true);
  }, []);

  const handleSaveConfirm = async () => {
    setIsConfirming(true);
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_CONFIRM), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
           orderID: confirmRow.id, 
           status: true,
           paymentType:null,
           takeOn: confirmTakeOn,
         }),
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const result = await response.json();
      if (result.status === "Ok") {
        setConfirmModalOpen(false);
        setInfoDealNo(result.data ?? "");
        setInfoModalOpen(true);
        await refetchGridData();
      } else {
        throw new Error(result.message || "Failed to confirm");
      }
    } catch (error) {
      console.error("❌ Error confirming:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleUnConfirm = useCallback(async(rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
       try {
    const payload = {
      orderID:rowData.id, // Use appropriate ID field
      status:false
    };

    const response = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_CONFIRM), {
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
      //alert(`Transaction ${rowData.id || rowData.id} Un-confirmed successfully!`);
      // Refetch grid and refocus
      await refetchGridData();
    } else {
    //  throw new Error(result.message || "Failed to confirm transaction");
     alert(`Error confirming transaction: ${result.data}`);
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error);
    alert(`Error confirming transaction: ${error.message}`);
  }
  }, [refetchGridData]);

  const handleReject = useCallback(async (rowData) => {
    setRejectRow(null);
    setRejectAcct(CONF_ACCT_EMPTY);
    setRejectReason("");
    setRejectComment("");
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ORDER_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID: rowData.id }),
      });
      if (res.ok) {
        const json = await res.json();
        const d    = json?.data?.[0] ?? {};
        setRejectRow(d);
        setRejectAcct({
          actualBalance:    d.actualBalance    != null ? Number(d.actualBalance).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) : "0.00",
          availableBalance: d.availableBalance != null ? Number(d.availableBalance).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 }) : "0.00",
        });
      }
    } catch (e) { console.error("Reject modal load error:", e); }
    setRejectModalOpen(true);
  }, []);

  const handleSaveReject = async () => {
    setIsRejecting(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_REJECT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderID:             rejectRow.id,
          status:              true,
          rejectionReasonType: Number(rejectReason) || null,
          rejectionComment:    rejectComment,
        }),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const result = await res.json();
      if (result.status === "Ok") {
        setRejectModalOpen(false);
        await refetchGridData();
      } else {
        alert(result.message || "Reject failed.");
      }
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setIsRejecting(false);
    }
  };

  const handleUnReject = useCallback((rowData) => {
    setUnRejectRow(rowData);
    setUnRejectModalOpen(true);
  }, []);

  const handleDoUnReject = async () => {
    setIsUnRejecting(true);
    try {
      const res = await fetch(getApiUrl(API_CONFIG.ORDERS.ORDER_REJECT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID: unRejectRow.id, status: false, rejectionReasonType: 0, rejectionComment:'' }),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        setUnRejectModalOpen(false);
        await refetchGridData();
      } else {
        alert(result.message || "Un-reject failed.");
      }
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setIsUnRejecting(false);
    }
  };


const handlePrintDealNote = useCallback(async (rowData) => {
  console.log("✅ Print Deal Note clicked for:", rowData);
  console.log("post json payload:", { dealId: rowData.id });
  try {
    const response = await fetch( getApiUrl2(API_CONFIG2.REPORTS.DEAL_NOTES), {//'http://localhost:8300/v1/api/DealNotes'
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf'
      },
      body: JSON.stringify({
        dealId: rowData.id
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as blob and check the type
    const pdfBlob = await response.blob();
    
    console.log("📄 PDF Blob type:", pdfBlob.type);
    console.log("📄 PDF Blob size:", pdfBlob.size);

    // Check if the blob is actually a PDF
    if (pdfBlob.type !== 'application/pdf') {
      console.warn("⚠️ Response is not a PDF. Actual type:", pdfBlob.type);
      
      // Try to read as text to see what's returned
      const text = await pdfBlob.text();
      console.log("📄 Response content:", text.substring(0, 200));
      
      throw new Error(`Server returned ${pdfBlob.type} instead of PDF`);
    }

    // Create blob URL with explicit type
    const blobUrl = URL.createObjectURL(pdfBlob);
    
    // Open in new tab
    const newTab = window.open(blobUrl, '_blank');
    
    if (newTab) {
      newTab.onload = () => {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      };
    } else {
      alert('Popup blocked! Please allow popups for this site.');
      URL.revokeObjectURL(blobUrl);
    }

  } catch (error) {
    console.error('Error fetching PDF:', error);
    alert('Failed to load PDF: ' + error.message);
  }
}, []);

  const handleEmailDealNote = useCallback((rowData) => {
    console.log("✅ Email Deal Note clicked for:", rowData);
    alert(`Emailing deal note for order ${rowData.orderNo}`);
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

        if(props.onSelectOrder){
           props.onSelectOrder(e.data);
        }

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

      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        const isConfirmed = data.confirmed === true;
        const isRejected = data.rejected === true;

        e.items.push(
          {
            text: "New Order",
            icon: "file",
            cssClass: "add-button",
            onClick: () => handleNewOrder(e.row.data),
          },
          {
            text: "Go To Placement",
            icon: "forward",
            onClick: () => handleGoToPlacement(e.row.data),
          },
          {
            text: "Confirm",
            icon: "check",
            onClick: () => handleConfirm(e.row.data),
            disabled: isConfirmed,
          },
          {
            text: "Un Confirm Order",
            icon: "undo",
            onClick: () => handleUnConfirm(e.row.data),
          },
          {
            text: "Reject Order",
            icon: "close",
             cssClass: "reject-button",
            onClick: () => handleReject(e.row.data),
            disabled: isRejected,
          },
          {
            text: "Un Reject Order",
            icon: "redo",
            onClick: () => handleUnReject(e.row.data),
          },
                    {
            text: "Print Deal Note",
            icon: "print",
            onClick: () => handlePrintDealNote(e.row.data),
          },
                              {
            text: "Email Deal Note",
            icon: "email",
            cssClass: "context-menu-email",
            onClick: () => handleEmailDealNote(e.row.data),
          },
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
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handlePrintDealNote,
      handleEmailDealNote,
      handleExportToExcel,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleNewOrder(selectedRow);
            break;
          case "Go To Placement":
            handleGoToPlacement(selectedRow);
            break;
          case "Confirm":
            handleConfirm(selectedRow);
            break;
          case "Un Confirm Order":
            handleUnConfirm(selectedRow);
            break;
          case "Reject Order":
            handleReject(selectedRow);
            break;
          case "Un Reject Order":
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
      handleGoToPlacement,
      handleConfirm,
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
          filter: props.filters?.isFilterChecked,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.ORDERS.ORDERLIST),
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
  }, [props.filters?.isFilterChecked]); // Only runs on mount

  // ✅ Filter effect - shows filtering indicator
useEffect(() => {
  if (rawData.length === 0) return;

  const applyFilters = () => {
    // ✅ Only show filtering indicator if filters are actually being applied
    const hasActiveFilters = props.filters && (
      props.filters.showConfirmed ||
      props.filters.showRejected ||
      props.filters.showUnsettled ||
      props.filters.showSettled ||
      props.filters.fromDate ||
      props.filters.toDate
    );

    if (hasActiveFilters) {
      setIsFiltering(true);
    }

    setTimeout(() => {
      let filteredData = rawData;

      if (hasActiveFilters) {
        filteredData = rawData.filter((order) => {
          let passesFilter = false;

          const hasStatusFilter =
            props.filters.showConfirmed ||
            props.filters.showRejected ||
            props.filters.showUnsettled ||
            props.filters.showSettled;

          if (hasStatusFilter) {
            if (props.filters.showConfirmed && order.confirmed === true) {
              passesFilter = true;
            }
            if (props.filters.showRejected && order.rejected === true) {
              passesFilter = true;
            }
            if (props.filters.showUnsettled && order.settled !== true) {
              passesFilter = true;
            }
            if (props.filters.showSettled && order.settled === true) {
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
    }, hasActiveFilters ? 100 : 0); // ✅ No delay if no filters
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
        style={{ fontSize: '12px' }}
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
        <Column
          dataField="counterpartyName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="userName" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="valueDate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="maturityDate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="rate" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="nominal" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="maturityValue" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="status" allowHiding={true} visible={false}>
          <RequiredRule />
        </Column>
        <Column dataField="tenor" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
        <Column
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={100}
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
              onClick={() => console.log("Refresh clicked")}
            />
          </Item>
          <Item location="before">
            <Button 
              className="add-button"
              icon="add" 
              hint="New" 
              onClick={() => handleOpenModal()} 
            />
          </Item>

          <Item location="before">
            <Button
              className="edit-button"
              icon="edit"
              hint="Edit"
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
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
                disabled={selectedEmployee?.confirmed || selectedEmployee?.rejected}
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
              disabled={selectedEmployee?.confirmed || selectedEmployee?.rejected}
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
            <FaFileAlt /> Order Details22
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
              key={modalKey}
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
              <p style={{ color: "#999", fontSize: "14px" }}>Enter parameters and calculate to see results</p>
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

      {/* ── Confirm Order Modal ──────────────────────────────────── */}
      <Modal
        isOpen={confirmModalOpen}
        onRequestClose={() => setConfirmModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 460, maxHeight: "80vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Confirm Order</span>
          <button className="modal-close-btn" onClick={() => setConfirmModalOpen(false)}><FaTimes /></button>
        </div>

        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Counterparty Details */}
          <div style={secHdr}>Counterparty Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Name</span>
              <span style={{ fontSize:12 }}>{confirmRow?.counterpartyName || "-"}</span>
            </div>
            <div style={row}>
              <span style={lbl}>Account No.</span>
              <span style={{ fontSize:12 }}>{confirmRow?.accountNo || "-"}</span>
            </div>
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Actual Balance</span>
                <span>{confirmAcct.actualBalance}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, flexShrink:0 }}>Available Balance</span>
                <span>{confirmAcct.availableBalance}</span>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div style={secHdr}>Order Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Order No.</span>
              <span style={{ fontSize:12 }}>{confirmRow?.orderNo || "-"}</span>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Value Date</span>
                <span style={{ fontSize:12 }}>
                  {confirmRow?.valueDate ? new Date(confirmRow.valueDate).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "-"}
                </span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Rate</span>
                <span style={{ fontSize:12 }}>{confirmRow?.rate != null ? Number(confirmRow.rate).toFixed(2) : "-"}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Maturity Date</span>
                <span style={{ fontSize:12 }}>
                  {confirmRow?.maturityDate ? new Date(confirmRow.maturityDate).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "-"}
                </span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Nominal</span>
                <span style={{ fontSize:12 }}>
                  {confirmRow?.nominal != null ? Number(confirmRow.nominal).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                    : confirmRow?.amount != null ? Number(confirmRow.amount).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                    : "-"}
                </span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Tenor</span>
                <span style={{ fontSize:12 }}>{confirmRow?.tenor ?? "-"}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Maturity Value</span>
                <span style={{ fontSize:12 }}>
                  {confirmRow?.maturityValue != null
                    ? Number(confirmRow.maturityValue).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                    : confirmRow?.amount != null && confirmRow?.rate != null && confirmRow?.tenor > 0
                      ? Number(confirmRow.amount * (1 + (confirmRow.rate / 100) * (confirmRow.tenor / 365))).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                      : "-"}
                </span>
              </div>
            </div>
            <div style={{ padding:"4px 0" }}>
              <label style={{ fontSize:12, display:"flex", alignItems:"center", gap:4 }}>
                <input type="checkbox" checked={confirmTakeOn} onChange={e => setConfirmTakeOn(e.target.checked)} /> Take On
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => setConfirmModalOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSaveConfirm}
              disabled={isConfirming}
            >
              <FaSave className="w-4 h-4 mr-2" /> {isConfirming ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={infoModalOpen}
        onRequestClose={() => setInfoModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 360 } }}
      >
        <div className="modal-header">
          <span>Order Confirmed</span>
          <button className="modal-close-btn" onClick={() => setInfoModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "16px 14px 12px", background: "#f0f0f0" }}>
          <p style={{ fontSize: 12, margin: "0 0 16px" }}>
            The deal number for the newly created deal is, <strong>{infoDealNo}</strong>
          </p>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setInfoModalOpen(false)}
            >
              OK
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Reject Order Modal ──────────────────────────────────── */}
      <Modal
        isOpen={rejectModalOpen}
        onRequestClose={() => setRejectModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 460, maxHeight: "80vh", overflowY: "auto" } }}
      >
        <div className="modal-header">
          <span>Reject Order</span>
          <button className="modal-close-btn" onClick={() => setRejectModalOpen(false)}><FaTimes /></button>
        </div>

        <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

          {/* Counterparty Details */}
          <div style={secHdr}>Counterparty Details</div>
           
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 6px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Name</span>
              <span style={{ fontSize:12 }}>{rejectRow?.counterpartyName || "-"}</span>
            </div>
            <div style={row}>
              <span style={lbl}>Account No.</span>
              <span style={{ fontSize:12 }}>{rejectRow?.accountNo || "-"}</span>
            </div>
            <div style={{ display:"flex", padding:"3px 0", fontSize:12 }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Actual Balance</span>
                <span>{rejectAcct.actualBalance}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:110, flexShrink:0 }}>Available Balance</span>
                <span>{rejectAcct.availableBalance}</span>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div style={secHdr}>Order Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Order No.</span>
              <span style={{ fontSize:12 }}>{rejectRow?.orderNo || "-"}</span>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Value Date</span>
                <span style={{ fontSize:12 }}>
                  {rejectRow?.valueDate ? new Date(rejectRow.valueDate).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "-"}
                </span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Rate</span>
                <span style={{ fontSize:12 }}>{rejectRow?.rate != null ? Number(rejectRow.rate).toFixed(2) : "-"}</span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Maturity Date</span>
                <span style={{ fontSize:12 }}>
                  {rejectRow?.maturityDate ? new Date(rejectRow.maturityDate).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "-"}
                </span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Nominal</span>
                <span style={{ fontSize:12 }}>
                  {rejectRow?.nominal != null
                    ? Number(rejectRow.nominal).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                    : rejectRow?.amount != null
                      ? Number(rejectRow.amount).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                      : "-"}
                </span>
              </div>
            </div>
            <div style={{ display:"flex", gap:16, padding:"3px 0", alignItems:"center" }}>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={lbl}>Tenor</span>
                <span style={{ fontSize:12 }}>{rejectRow?.tenor ?? "-"}</span>
              </div>
              <div style={{ flex:1, display:"flex", alignItems:"center" }}>
                <span style={{ width:90, fontSize:12, flexShrink:0 }}>Maturity Value</span>
                <span style={{ fontSize:12 }}>
                  {rejectRow?.maturityValue != null
                    ? Number(rejectRow.maturityValue).toLocaleString(undefined, { minimumFractionDigits:2, maximumFractionDigits:2 })
                    : "-"}
                </span>
              </div>
            </div>
          </div>

          {/* Rejection Details */}
          <div style={secHdr}>Rejection Details</div>
          <div style={{ background:"#fff", border:"1px solid #ccc", padding:"4px 8px 8px", marginBottom:2 }}>
            <div style={row}>
              <span style={lbl}>Reason</span>
              <select style={inp} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
                <option value=""></option>
                {rejectionReasonOptions.map((r) => (
                  <option key={r.type} value={r.type}>{r.reason}</option>
                ))}
              </select>
            </div>
            <div style={row}>
              <span style={lbl}>Comment</span>
              <input style={inp} value={rejectComment} onChange={(e) => setRejectComment(e.target.value)} />
            </div>
          </div>

          {/* Buttons */}
          <div className="modal-actions flex gap-2 justify-end mt-2">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => setRejectModalOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSaveReject}
              disabled={isRejecting}
            >
              <FaSave className="w-4 h-4 mr-2" /> {isRejecting ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Un-Reject Confirmation Modal ─────────────────────────── */}
      <Modal
        isOpen={unRejectModalOpen}
        onRequestClose={() => setUnRejectModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ content: { width: 360 } }}
      >
        <div className="modal-header">
          <span>Un-Reject Order</span>
          <button className="modal-close-btn" onClick={() => setUnRejectModalOpen(false)}><FaTimes /></button>
        </div>
        <div style={{ padding: "16px 14px 12px", background: "#f0f0f0" }}>
          <p style={{ fontSize: 12, margin: "0 0 16px" }}>
            Are you sure you want to un-reject this order?
          </p>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => setUnRejectModalOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> No
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleDoUnReject}
              disabled={isUnRejecting}
            >
              <FaCheck className="w-4 h-4 mr-2" /> {isUnRejecting ? "Processing…" : "Yes"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default OrderListGrid;