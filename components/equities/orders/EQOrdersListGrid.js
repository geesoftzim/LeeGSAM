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
import "./EQOrdersListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineDatePickerFields  from "../../orders/InLineDatePickerFields";
import InLineOrderDetailsDropdown  from "../../orders/InLineOrderDetailsDropdown";
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../searchbox/CounterSearchGrid";
import CheckBoxFields  from "../../orders/CheckBoxFields";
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

function EQOrdersListGrid(props) {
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
  try {
    // Validate required fields
    if (!selectedExternalOrderType) {
      alert("Please select an Order Type");
      return;
    }

    if (!selectedCustodialGroup) {
      alert("Please select a Custodial Group");
      return;
    }

    if (!selectedCurrency) {
      alert("Please select a Currency");
      return;
    }

    if (!selectedBrokers) {
      alert("Please select a Broker");
      return;
    }

    /*if (!fromDate) {
      alert("Please select a Value Date");
      return;
    }*/

    // Prepare the payload according to the API specification
    const payload = {
      id: 0,
      orderType: selectedExternalOrderType || 0,
      utaid: 0,
      brokerID: selectedBrokers || 0,
      accountID:55715, // You might want to get this from accountData or props
      valueDate: fromDate ? new Date(fromDate).toISOString() : new Date().toISOString(),
      orderStatus: 0,
      custodialGroup: selectedCustodialGroup || 0,
      placed: false,
      closed: false,
      internalOrderID: 0,
      confirmed: false,
      confirmedQuantity: 0,
      confirmedPrice: 0,
      update: false,
      currencyID: selectedCurrency || 0
    };

    // Debug logging

    console.log("📤 Sending order payload:", JSON.stringify(payload));

    // Send the POST request
    const response = await axios.post(
      getApiUrl(API_CONFIG.EQUITIES.EQORDER_CREATE),
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && response.data.status === "Ok") {
      console.log("✅ Order created successfully:", response.data);
      alert("Order saved successfully!");
      
      // Close the modal and reset form
      handleCloseModal();

      // Reset form state
      setSelectedExternalOrderType(null);
      setSelectedCustodialGroup(null);
      setSelectedCurrency(null);
      setSelectedBrokers(null);
      setFromDate(null);

      await refetchGridData();
    } else {
      console.error("❌ Error creating order:", response.data);
      alert(`Failed to save order: ${response.data.message || "Unknown error"}`);
    }
  } catch (error) {
    console.error("❌ Error creating order:", error);
    alert(`Error: ${error.response?.data?.message || error.message || "Failed to save order"}`);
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

  // ✅ Reusable fetch function — declared before handlers that depend on it
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQORDERS_LIST),
        { filter: props.filters.showFilters }
      );
      if (response.data && response.data.data) {
        setRawData(response.data.data);
        setApiData(response.data.data);
      } else {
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
  }, [props.filters.showFilters]);

  const handleEditOrder = useCallback((rowData) => {
    console.log("✅ New Order clicked for:", rowData);
    alert(`Creating new order for ${rowData.counterpartyName}`);
  }, []);

  const handleCancelClosed = useCallback(async (rowData) => {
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

  const handlePlace = useCallback(async (rowData) => {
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

  const handleCloseOrder = useCallback(async (rowData) => {
    if (!rowData?.id) return;
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_SET_CLOSED),
        { id: rowData.id, closed: true }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Close failed");
      }
    } catch (error) {
      console.error("❌ Error closing order:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

  const handleDeleteOrder = useCallback(async (rowData) => {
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

  const handleCancelPlaced = useCallback(async (rowData) => {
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
        {
          text: "New Order",
          icon: "plus",
          onClick: () => { handleOpenModal(); },
        },
        {
          text: "Edit Order",
          icon: "edit",
          disabled: true,//isPlaced || isClosed,
          onClick: () => handleEditOrder(e.row.data),
        },
        {
          text: "Delete Order",
          icon: "trash",
          disabled: !isPlaced || !isClosed || !isStatusThree,
          onClick: () => handleDeleteOrder(e.row.data),
        },
        {
          text: "Place",
          icon: "forward",
          disabled: isPlaced || isClosed || isStatusThree,
          onClick: () => handlePlace(e.row.data),
        },
        {
          text: "Close",
          icon: "check",
          onClick: () => handleCloseOrder(e.row.data),
        },
        {
          text: "Cancel Placed",
          icon: "revert",
          disabled: !isPlaced || isStatusThree || isClosed,
          onClick: () => handleCancelPlaced(e.row.data),
        },
        {
          text: "Cancel Closed",
          icon: "revert",
          disabled: !isPlaced || !isClosed,
          onClick: () => handleCancelClosed(e.row.data),
        },
        {
          text: "Print Orders Report",
          icon: "print",
          onClick: () => handlePrintOrdersReport(e.row.data),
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
    handleOpenModal,
    handleEditOrder,
    handlePlace,
    handleCloseOrder,
    handleDeleteOrder,
    handleCancelPlaced,
    handleCancelClosed,
    handleExportToExcel,
    handlePrintOrdersReport,
  ]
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
            handleEditOrder(selectedRow);
            break;
          case "Delete Order":
            handleDeleteOrder(selectedRow);
            break;
          case "Place":
            handlePlace(selectedRow);
            break;
          case "Close":
            handleCloseOrder(selectedRow);
            break;
          case "Cancel Placed":
            handleCancelPlaced(selectedRow);
            break;
          case "Cancel Closed":
            handleCancelClosed(selectedRow);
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
      handleEditOrder,
      handlePlace,
      handleCloseOrder,
      handleDeleteOrder,
      handleCancelPlaced,
      handleCancelClosed,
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
  
  {/* Status column with custom render */}
  <Column
    dataField="confirmed"
    caption="Status"
    width={80}
    allowHiding={true}
    visible={true}
    cellRender={StatusCell}
    allowSorting={false}
  />

  {/* ID columns */}
  <Column dataField="id" caption="No." width={80} allowHiding={true} visible={true}>
    <RequiredRule />
  </Column>
 
  {/* Summary field - might contain formatted text */}
  <Column dataField="valueDate" caption="Value Date" width={90} allowHiding={true} visible={true}>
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
                  render={() => <FaTimes style={{ color: selectedRow?.status === 0 ? "red" : "#aaa", fontSize: "14px" }} />}
                  hint="Reject"
                  disabled={!selectedRow || selectedRow?.status !== 0}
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

      {/* ---- Print Orders Report Modal ---- */}
      <Modal
        isOpen={showPrintOrdersModal}
        onRequestClose={() => setShowPrintOrdersModal(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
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
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> New  Order Detailsx
          </h2>
          <button className="modal-close-btn" onClick={handleCloseModal}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
      

            <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Custodial Group"
              value={selectedCustodialGroup || ""}
              options={custodialGroupOptions}
              onSelect={handleCustodialGroupSelect}
            />

              <InLineOrderDetailsDropdown
              name="Order Type"
              value={selectedExternalOrderType || ""}
              options={externalOrderTypeOptions}
              onSelect={handleExternalOrderTypeSelect}
            />
          </div>

               <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Currency"
              value={selectedCurrency || ""}
              options={currencyOptions}
              onSelect={handleCurrencySelect}
            />

                 <InLineDatePickerFields
              name="Value Date"
              value1={fromDate}
              onChange1={setFromDate}
            />

          </div>

             <div className="inline-row mt-3">
            <InLineOrderDetailsDropdown
              name="Brokers"
              value={selectedBrokers || ""}
              options={brokersOptions}
              onSelect={handleBrokersSelect}
            />

            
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
               onClick={handleSave}
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EQOrdersListGrid;