import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
import { Button as ShadcnButton } from "@/components/ui/button";
import { FaFileAlt, FaTimes, FaBan, FaSave } from "react-icons/fa";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import CounterSearchGrid from "../transanctions/CounterSearchGrid";

import {
  Scrolling,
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

import ContextMenu from "devextreme-react/context-menu";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "../grid/App.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, TriangleAlert, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";

import IconRow from "../buttons/IconRow";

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

function MMTransListGrid(props) {
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [rawData, setRawData] = useState([]);

  // Rejection reason state
  const [lastSelectedRowId, setLastSelectedRowId] = useState(null);
  const [isRejectionModalOpen, setIsRejectionModalOpen] = useState(false);
  const [isAlertRejectionModalOpen, setIsAlertRejectionModalOpen] = useState(false);
  const [isAlertReverseRejectionModalOpen, setIsAlertReverseRejectionModalOpen] = useState(false);
  const [selectedRejectionReasonType, setSelectedRejectionReasonType] = useState(9);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => { setIsModalOpen(false); setInputValue(""); setIsSearchActive(false); };

  const [formData, setFormData] = useState({
    dealID: null, dealType: null, dealEvent: null,
    accountID: 0, transactionType: 0, creditAmount: 0, debitAmount: 0,
    balancingAccountID: 0, valueDate: "", paymentType: 0, instruction: "",
    autoConfirm: false, equities: false, unitTrust: false,
    referenceTransactionID: 0, tenor: 0, currencyID: 0, conversionRate: 0,
    property: false, amount: "", convertedAmount: "", rate: "",
    signatory: "", comment: "",
  });

  const [transactionData, setTransactionData] = useState({
    valueDate: "", amount: 0, convertedAmount: 0, rate: 0,
    creditDebit: "", signatory: "", comment: "",
  });

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTransactionInput = (e) => {
    const { name, value } = e.target;
    setTransactionData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => { e.preventDefault(); setIsSearchActive(true); };
  const handleInputChange = (e) => { setInputValue(e.target.value); if (isSearchActive) setIsSearchActive(false); };

  const handleSave = async () => {
    try {
      if (!selectedTransactionType) { alert("Please select a transaction type"); return; }
      if (!selectedBalancingAccount) { alert("Please select a balancing account"); return; }
      const payload = {
        dealID: 0, dealType: 0, dealEvent: 0,
        accountID: accountData?.[0]?.id || 0,
        transactionType: selectedTransactionType,
        creditAmount: isCreditChecked ? parseFloat(formData.amount) || 0 : 0,
        debitAmount: isDebitChecked ? parseFloat(formData.amount) || 0 : 0,
        balancingAccountID: parseInt(selectedBalancingAccount) || 0,
        valueDate: formData.valueDate ? new Date(formData.valueDate).toISOString() : new Date().toISOString(),
        paymentType: selectedPaymentType,
        instruction: formData.comment || "",
        autoConfirm: false,
        equities: false,
        unitTrust: false,
        referenceTransactionID: 0,
        tenor: 0,
        currencyID: selectedCurrencyType,
        conversionRate: parseFloat(formData.rate) || 0,
        property: false,
      };
      console.log("📤 MM Transaction payload:", JSON.stringify(payload, null, 2));
      const response = await axios.post(getApiUrl(API_CONFIG.TRANSACTION.CREATE), payload, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.data && response.data.status === "Ok") {
        handleCloseModal();
        resetForm();
        await refetchGridData();
      } else {
        alert(`Failed to save: ${response.data.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("❌ Save error:", error.response?.data);
      alert(`Error ${error.response?.status}: ${JSON.stringify(error.response?.data) || error.message}`);
    }
  };

  const resetForm = () => {
    setFormData((prev) => ({ ...prev, valueDate: "", amount: "", convertedAmount: "", rate: "", signatory: "", comment: "" }));
    setTransactionData({ valueDate: "", amount: 0, convertedAmount: 0, rate: 0, creditDebit: "", signatory: "", comment: "" });
    setSelectedTransactionType(9);
    setSelectedPaymentType(9);
    setSelectedCurrencyType(9);
    setSelectedBalancingAccount("");
    setIsCreditChecked(false);
    setIsDebitChecked(false);
  };

  const handleRejectionOpenModal = () => setIsRejectionModalOpen(true);
  const handleRejectionCloseModal = () => setIsRejectionModalOpen(false);
  const handleAlertRejectionOpenModal = () => setIsAlertRejectionModalOpen(true);
  const handleAlertRejectionCloseModal = () => setIsAlertRejectionModalOpen(false);
  const handleAlertReverseRejectionOpenModal = () => setIsAlertReverseRejectionModalOpen(true);
  const handleAlertReverseRejectionCloseModal = () => setIsAlertReverseRejectionModalOpen(false);

  const clientParamsState = useSelector((state) => state.clientparams);
  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;
  const rejectionReasonTypeRawData = clientParamsState?.data?.RejectionReasonType || [];
  const rejectionReasonTypeOptions = React.useMemo(() =>
    rejectionReasonTypeRawData.map((item) => ({ label: item.reason, value: item.type })),
    [rejectionReasonTypeRawData]
  );
  const handleRejectionReasonTypeSelect = (newValue) => {
    setSelectedRejectionReasonType(Number(newValue));
    const matched = rejectionReasonTypeOptions.find((r) => r.value === Number(newValue));
    if (matched) setFormData((prev) => ({ ...prev, comment: matched.label }));
  };

  //===============STARTS TransactionType==================
  const [selectedTransactionType, setSelectedTransactionType] = useState(9);
  const transactionTypeRawData = clientParamsState?.data?.TransactionType || [];
  const transactionTypeOptions = React.useMemo(() => {
    const formatted = transactionTypeRawData.map((item) => ({ label: item.name, value: item.type }));
    return formatted;
  }, [transactionTypeRawData]);
  const handleTransactionTypeSelect = (newValue) => {
    setSelectedTransactionType(Number(newValue));
    const selected = transactionTypeOptions.find(o => o.value === Number(newValue));
    if (selected) {
      const name = selected.label?.toLowerCase() ?? "";
      if (name.includes("deposit")) { setIsCreditChecked(true); setIsDebitChecked(false); }
      else if (name.includes("withdrawal")) { setIsDebitChecked(true); setIsCreditChecked(false); }
    }
  };
  //=============TransactionType ENDS====================

  //===============STARTS Currency==================
  const [selectedCurrencyType, setSelectedCurrencyType] = useState(9);
  const [currencyRates, setCurrencyRates] = useState([]);
  const currencyTypeRawData = clientParamsState?.data?.Currency || [];
  const currencyTypeOptions = React.useMemo(() => {
    const formatted = currencyTypeRawData.map((item) => ({ label: item.reason, value: item.id }));
    return formatted;
  }, [currencyTypeRawData]);
  const handleCurrencyTypeSelect = (newValue) => {
    const id = Number(newValue);
    setSelectedCurrencyType(id);
    const matched = currencyRates.find((r) => r.id === id);
    if (matched) setFormData((prev) => ({ ...prev, rate: matched.buyRate.toString() }));
  };
  //=============Currency ENDS====================

  //===============STARTS Payment Type==================
  const [selectedPaymentType, setSelectedPaymentType] = useState(9);
  const paymentTypeRawData = clientParamsState?.data?.PaymentType || [];
  const paymentTypeOptions = React.useMemo(() => {
    const formatted = paymentTypeRawData.map((item) => ({ label: item.name, value: item.type }));
    return formatted;
  }, [paymentTypeRawData]);
  const handlePaymentTypeSelect = (newValue) => { setSelectedPaymentType(Number(newValue)); };
  //=============Payment Type ENDS====================

  //===============STARTS Balancing Account==================
  const [balancingAccountOptions, setBalancingAccountOptions] = useState([]);
  const [selectedBalancingAccount, setSelectedBalancingAccount] = useState("");
  useEffect(() => {
    const fetchBalancingAccounts = async () => {
      try {
        const response = await axios.get(getApiUrl(API_CONFIG.TRANSACTION.BALANCING_ACCOUNT));
        if (response.data && response.data.status === "Ok" && response.data.data) {
          const formattedOptions = response.data.data.map((account) => ({
            label: account.longAccountNo || account.accountNo,
            value: account.id.toString(),
            accountData: account,
          }));
          setBalancingAccountOptions(formattedOptions);
          if (formattedOptions.length > 0) setSelectedBalancingAccount(formattedOptions[0].value);
        }
      } catch (error) {
        console.error("❌ Error fetching balancing accounts:", error);
        setBalancingAccountOptions([]);
      }
    };
    fetchBalancingAccounts();
  }, []);
  const handleBalancingAccountSelect = (newValue) => { setSelectedBalancingAccount(newValue); };
  //=============Balancing Account ENDS====================

  //===============Credit/Debit/Filter checkboxes==================
  const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [isCreditChecked, setIsCreditChecked] = useState(false);
  const [isDebitChecked, setIsDebitChecked] = useState(false);
  //=============================================================

  const dataGridRef = useRef(null);

      // Function to refetch grid data
    const refetchGridData = useCallback(async () => {
      setIsLoading(true);
      //=========================
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: false,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.MMTRANS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data); // Store raw data
          setApiData(response.data.data); // Initially show all data

          if (props.setShowFilteredClientNum) {
            props.setShowFilteredClientNum(response.data.data.length);
          }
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
      fetchData();
      //========================
    
    }, []);

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((employee) => {
      setSelectedEmployee(employee);
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      store.dispatch(incrementByAmount(employee));

      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);

  const handleNewOrder = useCallback(() => {
    handleOpenModal();
  }, []);

  const handleGoToPlacement = useCallback((rowData) => {
    console.log("✅ Go To Placement clicked for:", rowData);
    alert(`Going to placement for ${rowData.counterpartyName}`);
  }, []);

const handleConfirm = useCallback(async (rowData) => {
  console.log("✅ Confirm clicked for:", rowData);
  
  try {
    const payload = {
      transactionID: rowData.transactionID || rowData.id, // Use appropriate ID field
      status: true,
      sendSMS: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_CONFIRM), {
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
      // You might want to refresh the data or update the UI here
       await refetchGridData();
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} confirmed successfully!`);
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error.message);
   // alert(`Error confirming transaction: ${error.message}`);
  }
}, [refetchGridData]);

const handleUnConfirm = useCallback(async (rowData) => {
  console.log("✅ Confirm clicked for:", rowData);
  
  try {
    const payload = {
      transactionID: rowData.transactionID || rowData.id, // Use appropriate ID field
      status: false,
      sendSMS: false
    };

    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_CONFIRM), {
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
      console.log("✅ Transaction Un-confirmed successfully:", result.message);
      // You might want to refresh the data or update the UI here
     // alert(`Transaction ${rowData.orderNo || rowData.transactionID} Un-confirmed successfully!`);
     await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to confirm transaction");
    }
    
  } catch (error) {
    console.error("❌ Error confirming transaction:", error.message);
 
  }
}, [refetchGridData]);

const handleReject = useCallback((rowData) => {
  setLastSelectedRowId(rowData.transactionID || rowData.id);
  handleAlertRejectionOpenModal();
}, []);

const handleAlertReject = useCallback(async () => {
  try {
    const payload = { transactionID: lastSelectedRowId, status: true };
    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_REJECT), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const result = await response.json();
    if (result.status === "Ok") {
      handleAlertRejectionCloseModal();
      handleRejectionOpenModal();
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to reject transaction");
    }
  } catch (error) {
    console.error("❌ Error rejecting transaction:", error.message);
  }
}, [lastSelectedRowId, refetchGridData]);

const handleUnReject = useCallback((rowData) => {
  setLastSelectedRowId(rowData.transactionID || rowData.id);
  handleAlertReverseRejectionOpenModal();
}, []);

const handleAlertReverseReject = useCallback(async () => {
  try {
    const payload = { transactionID: lastSelectedRowId, status: false };
    const response = await fetch(getApiUrl(API_CONFIG.TRANSACTION.TRANS_REJECT), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const result = await response.json();
    if (result.status === "Ok") {
      handleAlertReverseRejectionCloseModal();
      await refetchGridData();
    } else {
      throw new Error(result.message || "Failed to reverse rejection");
    }
  } catch (error) {
    console.error("❌ Error reversing rejection:", error.message);
  }
}, [lastSelectedRowId, refetchGridData]);

const handlePrintTicket = useCallback(async (rowData) => {
  console.log("✅ Print Deal Note clicked for:", rowData);
  console.log("post json payload:", { dealId: rowData.id });
  try {
    const response = await fetch( getApiUrl2(API_CONFIG2.REPORTS.TRANS_TICKET), {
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

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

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
          text: "New Transaction",
          icon: "plus",
          onClick: () => handleNewOrder(e.row.data),
        },
        {
          text: "Confirm Transaction",
          icon: "check",
          onClick: () => handleConfirm(e.row.data),
          disabled: isConfirmed || isRejected, // Can't confirm if already confirmed or rejected
        },
        {
          text: "Un-Confirm Transaction",
          onClick: () => handleUnConfirm(e.row.data),
          disabled: !isConfirmed || isRejected, // Can only unconfirm if confirmed and not rejected
        },
        {
          text: "Reject Transaction",
          icon: "revert",
          onClick: () => handleReject(e.row.data),
          disabled: isRejected || isConfirmed,
        },
        {
          text: "Un-reject Transaction",
          icon: "undo",
          onClick: () => handleUnReject(e.row.data),
          disabled: !isRejected,
        },
        {
          text: "Print Ticket",
          icon: "print",
          onClick: () =>handlePrintTicket(e.row.data), // Fixed function name
          disabled: isRejected, // Can't print if rejected
        },
        {
          text: "Print RTGS Form",
          icon: "print",
          onClick: () => {},//handlePrintRTGS(e.row.data), // Fixed function name
          disabled: !isConfirmed || isRejected || data.currCode !== "ZiG", // Only available for confirmed, non-rejected ZiG transactions
        },
        {
          text: "View Client Accounts",
          onClick: () => handleViewClientAccounts(e.row.data), // Fixed function name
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
    handlePrintTicket, // Fixed function name
  ////  handlePrintRTGS, // Fixed function name
   // handleViewClientAccounts, // Fixed function name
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
          case "Un-reject Transaction":
            handleUnReject(selectedRow);
            break;
          case "Print Ticket":
            handlePrintTicket(selectedRow);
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
      handlePrintTicket, // Fixed function name
      handleExportToExcel,
    ]
  );




  // Fetch currency rates when modal opens or value date changes
  useEffect(() => {
    if (!isModalOpen) return;
    const fetchRates = async () => {
      try {
        const valueDate = formData.valueDate || new Date().toISOString().split("T")[0];
        const response = await axios.post(getApiUrl(API_CONFIG.PARAMS.CURRENCY_RATE), { valueDate });
        if (response.data?.status === "Ok" && response.data?.data) {
          const rates = response.data.data;
          setCurrencyRates(rates);
          const matched = rates.find((r) => r.id === selectedCurrencyType);
          if (matched) setFormData((prev) => ({ ...prev, rate: matched.buyRate.toString() }));
        }
      } catch (error) {
        console.error("❌ Error fetching currency rates:", error);
      }
    };
    fetchRates();
  }, [isModalOpen, formData.valueDate]);

  // Auto-calculate converted amount when amount or rate changes
  useEffect(() => {
    const amount = parseFloat(formData.amount) || 0;
    const rate = parseFloat(formData.rate) || 0;
    setFormData((prev) => ({
      ...prev,
      convertedAmount: amount && rate ? (amount * rate).toFixed(2) : "",
    }));
  }, [formData.amount, formData.rate]);

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          filter: false,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.MONEYMARKET.MMTRANS_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          setRawData(response.data.data); // Store raw data
          setApiData(response.data.data); // Initially show all data

          if (props.setShowFilteredClientNum) {
            props.setShowFilteredClientNum(response.data.data.length);
          }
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
  }, []); // Only runs on mount

  // ✅ Filter effect - shows filtering indicator
  useEffect(() => {
    if (rawData.length === 0) return;

    const applyFilters = () => {
      // ✅ Only show filtering indicator if filters are actually being applied
      const hasActiveFilters =
        props.filters &&
        (props.filters.showConfirmed ||
          props.filters.showRejected ||
          props.filters.showUnsettled ||
          props.filters.showSettled ||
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
        message="Loading..."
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
        <Scrolling mode="standard" />
        <ColumnChooser enabled={true} mode="select" />
        <Column dataField="id" allowHiding={true} visible={true} width={80}>
          <RequiredRule />
        </Column>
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
          fontSize="12px"
          dataField="creationDate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountTypeName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="transactionType"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="transactionTypeName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyDebitAmount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyCreditAmount"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="currencyConversionRate"
          allowHiding={true}
          visible={true}
          width={120}
        >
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
        <Column
          dataField="amount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="creditAmount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="debitAmount"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="clientNo"
          allowHiding={true}
          visible={true}
          width={80}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="accountID"
          allowHiding={true}
          visible={true}
          width={80}
        >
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
          dataField="narrative"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balancingAccountID"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balAccountName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balAccountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="balBranchName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column dataField="userID" allowHiding={true} visible={true} width={80}>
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
          dataField="rejectionReason"
          caption="Rejection Reason"
          allowHiding={true}
          visible={true}
          width={150}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="paymentType"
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
          dataField="valueDate"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="signatoryName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankAccountName"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankAccountNo"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="bankName"
          allowHiding={true}
          visible={true}
          width={100}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="transactionInstruction"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="actualBalance"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>
        <Column
          dataField="availableBalance"
          allowHiding={true}
          visible={true}
          width={120}
        >
          <RequiredRule />
        </Column>

        <Column
          dataField="sendSMS"
          allowHiding={true}
          visible={true}
          width={80}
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
              icon="plus"
              hint="New"
              onClick={() => handleOpenModal()}
            />
          </Item>

       
          <Item location="before">
            <Button
              text="View Options"
              icon="doc"
              hint="View Options"
              onClick={() => {
                console.log("View Options clicked");
                if (props.onViewOptionsClick) {
                  props.onViewOptionsClick();
                }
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

      {/*<SelectedEmployee employee={selectedEmployee} />*/}

      {/* New Transaction Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <span>New Transaction</span>
          <button className="modal-close-btn" onClick={handleCloseModal}><FaTimes /></button>
        </div>

        <div style={{ background: "#f3f4f6", overflowY: "auto", flex: 1 }}>
          {/* Search bar */}
          <form onSubmit={handleSearch} style={{ padding: "5px 10px", display: "flex", gap: "4px", borderBottom: "1px solid #d1d5db", background: "#f3f4f6" }}>
            <input type="text" placeholder="Search account..." value={inputValue} onChange={handleInputChange}
              style={{ flex: 1, height: "24px", fontSize: "12px", border: "1px solid #999", padding: "0 6px", borderRadius: "2px" }} />
            <button type="submit" style={{ height: "24px", padding: "0 12px", fontSize: "12px", background: "#e5e7eb", border: "1px solid #999", cursor: "pointer", borderRadius: "2px" }}>Search</button>
          </form>
          {isSearchActive && <CounterSearchGrid inputed={inputValue} />}

          {/* Account Details */}
          <div style={{ background: "#b0b8c4", padding: "3px 10px", fontWeight: "bold", fontSize: "12px", borderTop: "1px solid #8a94a0", borderBottom: "1px solid #8a94a0" }}>Account Details</div>
          <div style={{ padding: "6px 10px", background: "white", borderBottom: "1px solid #e5e7eb" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
              <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Account Name</span>
              <input readOnly value={accountData?.[0]?.accountName || ""} style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", background: "white", boxSizing: "border-box" }} />
            </div>
            {[
              ["Client No.", accountData?.[0]?.clientNo || "", "Actual Balance", accountData?.[0]?.actualBalance?.toFixed(2) || "0.00"],
              ["Custodial Group", accountData?.[0]?.custodialGroupName || "", "Available Balance", accountData?.[0]?.availableBalance?.toFixed(2) || "0.00"],
              ["Account Type", accountData?.[0]?.accountTypeName || "", "Credit Limit", accountData?.[0]?.actualCredit?.toFixed(2) || "0.00"],
              ["Account No.", accountData?.[0]?.accountNo || "", "Currency", accountData?.[0]?.currCode || ""],
            ].map(([l1, v1, l2, v2], i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", marginBottom: "2px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0, color: "#111" }}>{l1}</span>
                  <span style={{ fontSize: "12px", color: "#111", fontWeight: "600" }}>{v1}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "12px", color: "#111", flexShrink: 0 }}>{l2}</span>
                  <span style={{ fontSize: "12px", color: "#111", fontWeight: "600", marginLeft: "6px" }}>{v2}</span>
                </div>
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}>
              <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0, color: "#111" }}>Special Instructions</span>
              <span style={{ fontSize: "12px", color: "#111", fontWeight: "600" }}>{accountData?.[0]?.specialInstructions || ""}</span>
            </div>
          </div>

          {/* Transaction Details */}
          <div style={{ background: "#b0b8c4", padding: "3px 10px", fontWeight: "bold", fontSize: "12px", borderTop: "1px solid #8a94a0", borderBottom: "1px solid #8a94a0" }}>Transaction Details</div>
          <div style={{ padding: "6px 10px", background: "white", borderBottom: "1px solid #e5e7eb" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 10px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Value Date</span>
                  <input type="date" name="valueDate" value={formData.valueDate} onChange={handleInput}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", boxSizing: "border-box" }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Transaction Type</span>
                  <select value={selectedTransactionType} onChange={e => handleTransactionTypeSelect(e.target.value)}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 2px", boxSizing: "border-box" }}>
                    {transactionTypeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "16px", paddingLeft: "118px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", cursor: "pointer" }}>
                    <input type="checkbox" checked={isCreditChecked} onChange={e => {
                      if (e.target.checked) { setIsCreditChecked(true); setIsDebitChecked(false); setTransactionData(p => ({ ...p, creditDebit: "credit" })); }
                      else { setIsCreditChecked(false); setTransactionData(p => ({ ...p, creditDebit: "" })); }
                    }} /> Credit
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", cursor: "pointer" }}>
                    <input type="checkbox" checked={isDebitChecked} onChange={e => {
                      if (e.target.checked) { setIsDebitChecked(true); setIsCreditChecked(false); setTransactionData(p => ({ ...p, creditDebit: "debit" })); }
                      else { setIsDebitChecked(false); setTransactionData(p => ({ ...p, creditDebit: "" })); }
                    }} /> Debit
                  </label>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Currency</span>
                  <select value={selectedCurrencyType} onChange={e => handleCurrencyTypeSelect(e.target.value)}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 2px", boxSizing: "border-box" }}>
                    {currencyTypeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <span style={{ fontSize: "12px", marginLeft: "6px", flexShrink: 0 }}>Rate</span>
                  <input type="text" name="rate" value={formData.rate} onChange={handleInput} readOnly={!isFilterChecked}
                    style={{ width: "50px", height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", textAlign: "right", flexShrink: 0, boxSizing: "border-box", background: isFilterChecked ? "white" : "#f0f0f0", color: "#555" }} />
                  <label style={{ display: "flex", alignItems: "center", gap: "3px", fontSize: "12px", cursor: "pointer", flexShrink: 0, marginLeft: "4px" }}>
                    <input type="checkbox" checked={isFilterChecked} onChange={e => setIsFilterChecked(e.target.checked)} /> Edit
                  </label>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Amount</span>
                  <input type="text" name="amount" value={formData.amount} onChange={handleInput}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", boxSizing: "border-box" }} />
                  <span style={{ fontSize: "12px", flexShrink: 0, marginLeft: "4px", whiteSpace: "nowrap" }}>Converted Amount</span>
                  <input type="text" name="convertedAmount" value={formData.convertedAmount} readOnly
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", boxSizing: "border-box", background: "#f0f0f0", color: "#555" }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Payment Type</span>
                  <select value={selectedPaymentType} onChange={e => handlePaymentTypeSelect(e.target.value)}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 2px", boxSizing: "border-box" }}>
                    {paymentTypeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Balancing Account</span>
                  <select value={selectedBalancingAccount} onChange={e => handleBalancingAccountSelect(e.target.value)}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 2px", boxSizing: "border-box" }}>
                    {balancingAccountOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>Signatory</span>
                  <input type="text" name="signatory" value={formData.signatory} onChange={handleInput}
                    style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", boxSizing: "border-box" }} />
                </div>
                <div style={{ paddingLeft: "118px", fontSize: "11px", color: "#666", fontStyle: "italic" }}>No mandate specified</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontSize: "12px" }}>Comment</span>
                <textarea name="comment" value={formData.comment} onChange={handleInput}
                  style={{ flex: 1, minHeight: "185px", resize: "vertical", fontSize: "12px", border: "1px solid #aaa", padding: "4px", borderRadius: "2px", fontFamily: "inherit", boxSizing: "border-box", width: "100%" }} />
              </div>
            </div>
          </div>

          {/* Alternate Payment Details */}
          <div style={{ background: "#b0b8c4", padding: "3px 10px", fontWeight: "bold", fontSize: "12px", borderTop: "1px solid #8a94a0", borderBottom: "1px solid #8a94a0" }}>Alternate Payment Details</div>
          <div style={{ padding: "6px 10px", background: "white", borderBottom: "1px solid #e5e7eb" }}>
            {[
              { label: "Name", type: "text" },
              { label: "Bank Name", type: "select" },
              { label: "Branch Name", type: "select" },
              { label: "Account No.", type: "text" },
            ].map(({ label, type }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                <span style={{ width: "112px", fontSize: "12px", textAlign: "right", flexShrink: 0 }}>{label}</span>
                {type === "select"
                  ? <select disabled style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 2px", background: "#f5f5f5", boxSizing: "border-box" }}><option>0</option></select>
                  : <input type="text" disabled style={{ flex: 1, height: "22px", fontSize: "12px", border: "1px solid #aaa", padding: "0 4px", background: "#f5f5f5", boxSizing: "border-box" }} />
                }
              </div>
            ))}
          </div>

          {/* Footer Buttons */}
          <div className="modal-actions flex gap-2 justify-end" style={{ padding: "8px 12px", borderTop: "1px solid #e5e7eb", background: "#f3f4f6" }}>
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={handleCloseModal}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave}>
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Rejection Reason Modal */}
      <Modal
        isOpen={isRejectionModalOpen}
        onRequestClose={handleRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaFileAlt /> REJECTION REASON</h2>
          <button className="modal-close-btn" onClick={handleRejectionCloseModal}><FaTimes /></button>
        </div>
        <div className="modal-body">
          <div className="inline-row">
            <InLineOrderDetailsDropdown
              name="Rejection Reason"
              value={selectedRejectionReasonType}
              options={rejectionReasonTypeOptions}
              onSelect={handleRejectionReasonTypeSelect}
            />
          </div>
          <div className="inline-row mt-5">
            <InLineOrderDetailsFields
              name="Comment"
              dataKey="comment"
              placeholder="Enter comment"
              value={formData.comment}
              onInput={handleInput}
            />
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={handleRejectionCloseModal}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleRejectionCloseModal}>
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Alert Rejection Modal */}
      <Modal
        isOpen={isAlertRejectionModalOpen}
        onRequestClose={handleAlertRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaFileAlt /> ALERT REJECTION</h2>
          <button className="modal-close-btn" onClick={handleAlertRejectionCloseModal}><FaTimes /></button>
        </div>
        <div className="modal-body">
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={handleAlertRejectionCloseModal}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAlertReject}>
              <FaSave className="w-4 h-4 mr-2" /> Reject
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Alert Reverse Rejection Modal */}
      <Modal
        isOpen={isAlertReverseRejectionModalOpen}
        onRequestClose={handleAlertReverseRejectionCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaFileAlt /> ALERT REVERSE REJECTION</h2>
          <button className="modal-close-btn" onClick={handleAlertReverseRejectionCloseModal}><FaTimes /></button>
        </div>
        <div className="modal-body">
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={handleAlertReverseRejectionCloseModal}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleAlertReverseReject}>
              <FaSave className="w-4 h-4 mr-2" /> Reverse Reject
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default MMTransListGrid;
