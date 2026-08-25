import React, { useCallback, useEffect, useState, useRef,useMemo  } from "react";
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
  BookmarkMinusIcon,
  BriefcaseBusiness,
  CheckIcon,
  ChessQueen,
  CreditCard,
  FileCheck,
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
import "./IndexesListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../../../reduxtuto/counter/CounterSlice";
import { store } from "../../../../reduxtuto/store";
import { fetchAccountDetails } from "../../../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../../../../buttons/IconRow";
import OrderDetailsTexts2 from "../../../../orders/OrderDetailsTexts2";
import InLineDatePickerFields  from "../../../../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown  from "../../../../orders/InLineOrderDetailsDropdown";
import GenericTabs from "../../../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../../../searchbox/CounterSearchGrid";
import CheckBoxFields  from "../../../../orders/CheckBoxFields";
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
     <div>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong> {order.brokerName}</strong>
          </p>
            <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>{order.orderTypeName} </strong> <strong>(</strong> No.  {order.id} <strong>)</strong>
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Dated:</strong> {order.valueDate}
          </p>
          <p style={{ margin: "2px 0", fontSize: "12px" }}>
            <strong>Created:</strong> {order.creationDate}
          </p>
        </div>
  );
}

function StatusCell(props) {
  const data = props.data;

  if (
    data.status===0
  
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BookmarkMinusIcon size={20} color="blue" />
      </div>
    );
  }

  if (data.status===1
  ) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CheckIcon size={20} color="red" />
      </div>
    );
  }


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

function IndexesListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);

  const [showPrintOrdersModal, setShowPrintOrdersModal] = useState(false);
  const [printOrdersParams, setPrintOrdersParams] = useState({ id: 0, startDate: new Date(), endDate: new Date() });

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const [isEditMode, setIsEditMode] = useState(false);
  const [formName, setFormName] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteIndex = async () => {
    if (!selectedRow?.id) return;
    setIsDeleting(true);
    try {
      const response = await axios.post(getApiUrl(API_CONFIG.COUNTERS.DELETE_EQ_INDEX), { id: selectedRow.id });
      if (response.data?.status === "Ok" || response.status === 200) {
        setIsDeleteModalOpen(false);
        setSelectedRow(null);
        await refetchGridData();
      } else {
        alert(response.data?.message || "Delete failed.");
      }
    } catch (err) {
      console.error("❌ Error deleting index:", err);
      alert(err.response?.data?.message || err.message || "Delete failed.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenModal = () => {
    setIsEditMode(false);
    setFormName("");
    setFormActive(true);
    setIsModalOpen(true);
  };
  const handleOpenEditModal = () => {
    if (!selectedRow) { alert("Please select a row to edit."); return; }
    setIsEditMode(true);
    setFormName(selectedRow.name ?? "");
    setFormActive(selectedRow.active ?? true);
    setIsModalOpen(true);
  };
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
  const [isFiltering, setIsFiltering] = useState(false);
    const [isFilterChecked, setIsFilterChecked] = useState(false);
  const [rawData, setRawData] = useState([]); // ✅ Store raw data from server
  const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);
  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(null);
  const [selectedBrokers, setSelectedBrokers] = useState(null);
   const [fromDate, setFromDate] = useState(null);
  const dataGridRef = useRef(null);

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

 //===================External Order Type Drop Down======================

  const [selectedExternalOrderType, setSelectedExternalOrderType] =
    useState(null);
  const clientParamsState = useSelector((state) => state.clientparams);
  const externalOrderTypeRawData =
    clientParamsState?.data?.ExternalOrderType || [];

  // Format dropdown options
  const externalOrderTypeOptions = React.useMemo(() => {
    console.log(
      "Mapping ExternalOrderType Dropdown:",
      externalOrderTypeRawData
    );
    const formatted = externalOrderTypeRawData.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    console.log("✅ Formatted ExternalOrderType Options:", formatted);
    return formatted;
  }, [externalOrderTypeRawData]);

  //  dropdown selection
  const handleExternalOrderTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedExternalOrderType(numericValue);
    console.log("🎯 Selected External Order Type ID:", numericValue);
  };
  //===================External Order Type Drop Down======================


   //===================Currency Drop Down Begins======================

  const [selectedCurrency, setSelectedCurrency] =
    useState(null);
  const currencyRawData =
    clientParamsState?.data?.Currency || [];

  // Format dropdown options
  const currencyOptions = React.useMemo(() => {
    console.log(
      "Mapping Currency Dropdown:",
      currencyRawData
    );
    const formatted = currencyRawData.map((item) => ({
      label: item.reason,
      value: item.id,
    }));
    console.log("✅ Formatted Currency Options:", formatted);
    return formatted;
  }, [currencyRawData]);

  //  dropdown selection
  const handleCurrencySelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCurrency(numericValue);
    console.log("🎯 Selected Currency ID:", numericValue);
  };
  //===================Currency  Drop Down Ends======================

      //===================Custodial Group Drop Down======================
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
        console.log("📥 API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setCustodialGroupRawData(assetTypeArray);
        console.log("✅ Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        setError(err.message || "Unknown error occurred");
        console.error("❌ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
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
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = custodialGroupRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);

  //  dropdown selection
  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("🎯 Selected Custodial Group ID:", numericValue);
  };
  
  //===================Custodial Group Drop Down ENDS!======================


        //===================Brokers Drop Down======================
      const [brokersRawData, setBrokersRawData] = useState([]);
  // Fetch Brokers — re-runs when custodial group or currency selection changes
  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const payload = {
          currencyID: selectedCurrency || 0,
          custodialGroup: selectedCustodialGroup || 0,
        };

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES.STOCKBROKER_LIST),
          payload
        );

        const assetTypeArray = response.data?.data ?? response.data ?? [];
        setBrokersRawData(Array.isArray(assetTypeArray) ? assetTypeArray : []);
        console.log("✅ Parsed Brokers Array:", assetTypeArray);
      } catch (err) {
        console.error("❌ Error fetching Brokers data:", err);
        setBrokersRawData([]);
      }
    };

    fetchBrokers();
  }, [selectedCustodialGroup, selectedCurrency]);

const handleSave = async () => {
  if (!formName.trim()) { alert("Please enter an Industry name."); return; }
  setIsSaving(true);
  try {
    const payload = {
      id: isEditMode ? (selectedRow?.id ?? 0) : 0,
      name: formName.trim(),
      active: formActive,
      isUpdate: isEditMode,
    };
    const response = await axios.post(getApiUrl(API_CONFIG.COUNTERS.EQ_INDEX), payload);
    if (response.data?.status === "Ok" || response.status === 200) {
      handleCloseModal();
      await refetchGridData();
    } else {
      alert(response.data?.message || "Failed to save.");
    }
  } catch (error) {
    console.error("❌ Error saving index:", error);
    alert(error.response?.data?.message || error.message || "Failed to save.");
  } finally {
    setIsSaving(false);
  }
};

  // Formating options for dropdown using useMemo
  const brokersOptions = useMemo(() => {
    if (
      !Array.isArray(brokersRawData) ||
      brokersRawData.length === 0
    ) {
      console.log("⚠️ No data available for dropdown");
      return [];
    }

    const formatted = brokersRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("✅ Formatted Brokers Options:", formatted);
    return formatted;
  }, [brokersRawData]);

  //  dropdown selection
  const handleBrokersSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedBrokers(numericValue);
    console.log("🎯 Selected Brokers ID:", numericValue);
  };
  
  //===================Brokers Drop Down ENDS!======================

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

  // ✅ Reusable fetch function
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.COUNTERS.EQ_INDEX));
      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
      } else {
        setRawData([]);
        setApiData([]);
      }
    } catch (error) {
      console.error("❌ Error fetching EQ Index list:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleNewOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleGoToPlacement = useCallback(async (rowData) => {
    if (!rowData?.id) return;
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_SET_CLOSED),
        { id: rowData.id, closed: false }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Cancel Closed failed");
      }
    } catch (error) {
      console.error("❌ Error cancelling closed status:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

  const handleConfirm = useCallback(async (rowData) => {
    if (!rowData?.id) return;
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_SET_PLACED),
        { id: rowData.id, placed: true }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Place failed");
      }
    } catch (error) {
      console.error("❌ Error placing order:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

  const handleUnConfirm = useCallback((rowData) => {
    console.log("✅ Un Confirm Order clicked for:", rowData);
    alert(`Un-confirming order ${rowData.orderNo}`);
  }, []);

  const handleReject = useCallback(async (rowData) => {
    if (!rowData?.id) return;
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_DELETE),
        { id: rowData.id }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Delete failed");
      }
    } catch (error) {
      console.error("❌ Error deleting order:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

  const handleUnReject = useCallback(async (rowData) => {
    if (!rowData?.id) return;
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_SET_PLACED),
        { id: rowData.id, placed: false }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Cancel Placed failed");
      }
    } catch (error) {
      console.error("❌ Error cancelling placed status:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

  const handleExportToExcel = useCallback((rowData) => {
    console.log("✅ Export to Excel clicked for:", rowData);
    alert(`Exporting order ${rowData.orderNo} to Excel`);
  }, []);

  const handlePrintOrdersReport = useCallback((rowData) => {
    setPrintOrdersParams({
      id: rowData?.id ?? 0,
      startDate: new Date(),
      endDate: new Date(),
    });
    setShowPrintOrdersModal(true);
  }, []);

  const submitPrintOrdersReport = useCallback(async () => {
    try {
      const payload = {
        id: printOrdersParams.id,
        startDate: printOrdersParams.startDate instanceof Date
          ? printOrdersParams.startDate.toISOString()
          : printOrdersParams.startDate,
        endDate: printOrdersParams.endDate instanceof Date
          ? printOrdersParams.endDate.toISOString()
          : printOrdersParams.endDate,
      };
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.ORDERS_REPORT), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      if (blob.type !== "application/pdf") {
        const text = await blob.text();
        throw new Error(`Expected PDF but got ${blob.type}: ${text.substring(0, 200)}`);
      }
      const url = URL.createObjectURL(blob);
      const tab = window.open(url, "_blank");
      if (tab) tab.onload = () => setTimeout(() => URL.revokeObjectURL(url), 1000);
      else { alert("Popup blocked — please allow popups."); URL.revokeObjectURL(url); }
      setShowPrintOrdersModal(false);
    } catch (err) {
      console.error("❌ Print Orders Report error:", err);
      alert("Failed to load report: " + err.message);
    }
  }, [printOrdersParams]);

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
    // Handle any row click (including MasterDetail expand button)
    if (e.data) {
      console.log("✅ Row clicked:", e.data);
      setSelectedRow(e.data);
      setSelectedEmployee(e.data);
      
      // Call the parent callback to update selectedOrder in EQOrders
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
        console.log("📤 Pushed selectedOrder to parent:", e.data);
      }
      
      const gridInstance = dataGridRef.current?.instance;
      if (gridInstance) {
        gridInstance.selectRowsByIndexes([e.rowIndex]);
      }
    }

    // Handle right-click for context menu
    if (e.event && e.event.button === 2) {
      e.event.preventDefault();
      if (e.data) {
        console.log("📍 Right-click detected on row:", e.data);
        // Update selected row for context menu
        setSelectedRow(e.data);
        setSelectedEmployee(e.data);
        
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
  }, [props.onSelectOrder]);

  const workdateState = useSelector((state) => state.workdateparams)
  const workdate = workdateState?.workdate || " "
const onContextMenuPreparing = useCallback(
  (e) => {
    if (!e.items) e.items = [];

    if (e.row && (e.row.rowType === "data" || e.row.rowType === "detail")) {
      const data = e.row.data;
      const isPlaced = data.placed === true;
      const isClosed = data.closed === true;
      const isStatusThree = data.status === 3;

      e.items.push(
        { text: "New",    icon: "plus",  onClick: () => handleOpenModal() },
        { text: "Edit",   icon: "edit",  onClick: () => { setSelectedRow(data); handleOpenEditModal(); } },
        { text: "Delete", icon: "trash", onClick: () => handleReject(data) },
      );

      setSelectedRow(e.row.data);
    }
  },
  [handleOpenModal, handleOpenEditModal, handleReject]
);

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "New Order":
            handleOpenModal();
            break;
          case "Edit Order":
            handleNewOrder(selectedRow);
            break;
          case "Delete Order":
            handleReject(selectedRow);
            break;
          case "Place":
            handleConfirm(selectedRow);
            break;
          case "Close":
            handleUnConfirm(selectedRow);
            break;
          case "Cancel Placed":
            handleUnReject(selectedRow);
            break;
          case "Cancel Closed":
            handleGoToPlacement(selectedRow);
            break;
          case "Export to Excel":
            handleExportToExcel(selectedRow);
            break;
          case "Print Orders Report":
            handlePrintOrdersReport(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [
      selectedRow,
      handleOpenModal,
      handleNewOrder,
      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleGoToPlacement,
      handleExportToExcel,
      handlePrintOrdersReport,
    ]
  );

  // ✅ Initial data fetch
  useEffect(() => {
    refetchGridData();
  }, [refetchGridData]);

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

  <Column dataField="id" caption="No." width={70} allowHiding={true} visible={true} />
  <Column dataField="name" caption="Name" allowHiding={true} visible={true} />

  <Column dataField="active" caption="Active" width={80} allowHiding={true} visible={true} dataType="boolean" />
  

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
        onClick={refetchGridData}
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
        className="edit-button"
        icon="edit"
        hint="Edit"
        disabled={!selectedRow}
        onClick={() => handleOpenEditModal()}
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
                  render={() => <FaTimes style={{ color: selectedRow ? "red" : "#aaa", fontSize: "14px" }} />}
                  hint="Delete"
                  disabled={!selectedRow}
                  onClick={() => setIsDeleteModalOpen(true)}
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

      {/* ---- Print Orders Report Modal ---- */}
      <Modal
        isOpen={showPrintOrdersModal}
        onRequestClose={() => setShowPrintOrdersModal(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        style={{ overlay: { backgroundColor: "rgba(0,0,0,0.65)", zIndex: 9999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaFileAlt /> Print Orders Report</h2>
          <button className="modal-close-btn" onClick={() => setShowPrintOrdersModal(false)}>
            <FaTimes />
          </button>
        </div>
        <div className="modal-body">
          <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Order ID"
              value={printOrdersParams.id}
              options={apiData.map((r) => ({ label: `#${r.id}`, value: r.id }))}
              onSelect={(v) => setPrintOrdersParams((p) => ({ ...p, id: Number(v) }))}
            />
          </div>
          <div className="inline-row mt-3">
            <InLineDatePickerFields
              name="Start Date"
              value={printOrdersParams.startDate}
              onDateChange={(d) => setPrintOrdersParams((p) => ({ ...p, startDate: d }))}
            />
            <InLineDatePickerFields
              name="End Date"
              value={printOrdersParams.endDate}
              onDateChange={(d) => setPrintOrdersParams((p) => ({ ...p, endDate: d }))}
            />
          </div>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline" size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setShowPrintOrdersModal(false)}
            >
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={submitPrintOrdersReport}
            >
              <FaFileAlt className="w-4 h-4 mr-2" /> Print
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> {isEditMode ? "Edit Industry" : "New Industry"}
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ padding: "8px 12px", fontSize: "12px" }}>
            {/* Industry */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ width: 90, textAlign: "right", paddingRight: 8, color: "#555", fontSize: 12 }}>Industry</span>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                style={{ height: 24, fontSize: 12, border: "1px solid #aaa", padding: "0 4px", width: 200, boxSizing: "border-box" }}
                autoFocus
              />
            </div>
            {/* Active */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ width: 90, textAlign: "right", paddingRight: 8, color: "#555", fontSize: 12 }}>Active</span>
              <input
                type="checkbox"
                checked={formActive}
                onChange={(e) => setFormActive(e.target.checked)}
                style={{ width: 14, height: 14, cursor: "pointer" }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSave}
              disabled={isSaving}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {isSaving ? (isEditMode ? "Updating..." : "Saving...") : (isEditMode ? "Update" : "Save")}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ---- Delete Confirmation Modal ---- */}
      {isDeleteModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
          <div style={{ background: "#fff", borderRadius: 4, boxShadow: "0 4px 24px rgba(0,0,0,0.25)", minWidth: 340, maxWidth: 420, overflow: "hidden" }}>
            {/* Title bar */}
            <div style={{ background: "#f0f0f0", padding: "6px 14px", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Warning</span>
              <span onClick={() => setIsDeleteModalOpen(false)} style={{ cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</span>
            </div>
            {/* Body */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px 14px" }}>
              <span style={{ fontSize: 34, color: "#f5a623", lineHeight: 1 }}>⚠</span>
              <span style={{ fontSize: 13 }}>Are you sure you want to permanently delete this record?</span>
            </div>
            {/* Footer */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 16px 14px" }}>
              <ShadcnButton size="sm" variant="outline" disabled={isDeleting} onClick={handleDeleteIndex}>
                {isDeleting ? "Deleting..." : "Yes"}
              </ShadcnButton>
              <ShadcnButton size="sm" variant="outline" disabled={isDeleting} onClick={() => setIsDeleteModalOpen(false)}>
                No
              </ShadcnButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default IndexesListGrid;