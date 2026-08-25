import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";
import Modal from "react-modal";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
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
//import "./MMOrderAllocationListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../reduxtuto/counter/CounterSlice";
import { store } from "../../reduxtuto/store";
import { fetchAccountDetails } from "../../reduxtuto/counter/AccountDetailsSlice";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../../buttons/IconRow";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import GenericTabs from "../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import AllocationInternalOrderSearchGrid from "./AllocationInternalOrderSearchGrid";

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

function EQInternalOrderAllocationItemListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [shareQuantity, setShareQuantity] = useState("");
  const [requiredValue, setRequiredValue] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const accountDetails = useSelector((state) => state.accountdetails);
  const accountData = accountDetails.data;

  const handleOpenModal = () => setIsModalOpen(true);

  const handleSave = async () => {
    const payload = {
      internalOrderID: props.selectedOrderId || 0,
      accountID: selectedAccountId || 0,
      requiredValue: parseFloat(requiredValue) || 0,
      requiredQuantity: parseFloat(shareQuantity) || 0,
    };
    setIsSaving(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_INTERNAL_ORDER_ITEM_CREATE),
        payload
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        handleCloseModal();
        await refetchGridData();
      } else {
        alert(result?.message || "Save failed");
      }
    } catch (error) {
      console.error("❌ Error saving internal order item:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInputValue("");
    setIsSearchActive(false);
    setShareQuantity("");
    setRequiredValue("");
    setSelectedAccountId(null);
    store.dispatch(fetchAccountDetails([]));
  };
  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    setIsSearchActive(val.trim().length > 0);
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
      setLastSelectedRowId(employee.id); 
      setgridRowClicked(false);
      console.log("Selected order:", employee);
      if (props.onSelectOrder) {
        props.onSelectOrder(employee);
      }
    });
  }, []);

  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [lastSelectedRowId, setLastSelectedRowId] = useState(null);

  // Function to refetch grid data
  const refetchGridData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.GET_INTERNAL_ORDER_ITEMS),
        { internalOrderID: props.selectedOrderId || 0 }
      );

      const rows = response.data?.data ?? response.data ?? [];
      setRawData(rows);
      setApiData(rows);
      console.log("✅ Internal Order Items Refreshed:", rows);

      if (lastSelectedRowId && dataGridRef.current?.instance) {
        setTimeout(() => {
          const gridInstance = dataGridRef.current?.instance;
          const rowIndex = rows.findIndex(row => row.id === lastSelectedRowId);
          if (rowIndex !== -1) gridInstance.selectRowsByIndexes([rowIndex]);
        }, 100);
      }
    } catch (error) {
      console.error("❌ Error refetching internal order items:", error);
      setRawData([]);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.selectedOrderId, lastSelectedRowId]);
  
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


const handleUnConfirm = useCallback(async (rowData) => {
  console.log("✅ Un-Confirm clicked for:", rowData);
  
  try {
    const payload = {
      id:rowData.id, // Use appropriate ID field
      status:false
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





  const handleDeleteItem = useCallback(async (rowData) => {
    if (!rowData?.id) {
      alert("Please select a row before clicking Reject/Delete.");
      return;
    }
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_INTERNAL_ORDER_ITEM_DELETE),
        { internalOrderItemID: rowData.id }
      );
      const result = response.data;
      if (result?.status === "Ok" || response.status === 200) {
        await refetchGridData();
      } else {
        alert(result?.message || "Delete failed");
      }
    } catch (error) {
      console.error("❌ Error deleting internal order item:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [refetchGridData]);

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
          case "New Order":
            handleNewOrder(selectedRow);
            break;
          case "Confirm":
            handleConfirm(selectedRow);
            break;
          case "Un-Confirm Order Item":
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

      handleConfirm,
      handleUnConfirm,
      handleReject,
      handleUnReject,
      handleExportToExcel,
    ]
  );

  // ✅ Initial data fetch - re-runs when selected internal order changes
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const payload = { internalOrderID: props.selectedOrderId || 0 };
        console.log("📋 GET INTERNAL ORDER ITEMS PAYLOAD:", payload);

        const response = await axios.post(
          getApiUrl(API_CONFIG.EQUITIES.GET_INTERNAL_ORDER_ITEMS),
          payload
        );

        const rows = response.data?.data ?? response.data ?? [];
        setRawData(rows);
        setApiData(rows);
        console.log("✅ Internal Order Items:", rows);
      } catch (error) {
        console.error("❌ Error fetching internal order items:", error);
        setRawData([]);
        setApiData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [props.selectedOrderId]);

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

        <Column dataField="id" allowHiding={true} visible={false} />

        <Column
          dataField="internalOrderID"
          caption="Order ID"
          width={80}
          allowHiding={true}
          visible={true}
          dataType="number"
        />

        <Column
          dataField="longName"
          caption="Account Name"
          width={220}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="clientNo"
          caption="Client No"
          width={100}
          allowHiding={true}
          visible={true}
        />

        <Column
          dataField="accountID"
          caption="Account ID"
          width={100}
          allowHiding={true}
          visible={true}
          dataType="number"
        />

      

        <Column
          dataField="requiredQuantity"
          caption="Req. Qty"
          width={100}
          allowHiding={true}
          visible={true}
          dataType="number"
          format="#,##0"
        />

        <Column
          dataField="requiredValue"
          caption="Req. Value"
          width={120}
          allowHiding={true}
          visible={true}
          dataType="number"
          format="#,##0.00"
        />

        <Column
          dataField="fulfilledQuantity"
          caption="Fulfilled Qty"
          width={100}
          allowHiding={true}
          visible={true}
          dataType="number"
          format="#,##0"
        />

        <Column
          dataField="fulfilledValue"
          caption="Fulfilled Value"
          width={120}
          allowHiding={true}
          visible={true}
          dataType="number"
          format="#,##0.00"
        />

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
              className="revert-button"
              hint="Reject"
              render={() => <FaTimes style={{ color: "red", fontSize: "14px" }} />}
              onClick={() => handleDeleteItem(selectedRow)}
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

      {/* Internal Order Item Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        {/* Windows-style title bar */}
     

         <div className="modal-header">
                                    <span>Internal Order Item</span>
                                <button className="modal-close-btn" onClick={handleCloseModal}>
                                  <FaTimes />
                                </button>
                              </div>

        <div style={{background:'#f3f4f6',overflowY:'auto',flex:1}}>

          {/* ── Allocation Account Details ── */}
          <div style={{background:'#b0b8c4',padding:'3px 10px',fontWeight:'bold',fontSize:'12px',borderBottom:'1px solid #8a94a0'}}>Allocation Account Details</div>
          <div style={{padding:'6px 10px',background:'white',borderBottom:'1px solid #e5e7eb'}}>

            {/* Name row with lookup */}
            <div style={{display:'flex',alignItems:'center',gap:'6px',marginBottom:'4px'}}>
              <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Name</span>
              <input
                type="text"
                placeholder="Search account..."
                value={inputValue}
                onChange={handleInputChange}
                style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',background:'white',boxSizing:'border-box'}}
              />
              <button
                onClick={handleSearch}
                style={{width:'26px',height:'22px',border:'1px solid #aaa',background:'#e8e8e8',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}
              >
                <FaSearch size={9} />
              </button>
            </div>

            {isSearchActive && (
              <div style={{marginBottom:'4px'}}>
                <AllocationInternalOrderSearchGrid employee={selectedEmployee} inputed={inputValue} onAccountSelected={setSelectedAccountId} />
              </div>
            )}

            {/* Account No. | Client No. */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',marginBottom:'2px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Account No.</span>
                <span style={{fontSize:'12px',color:'#1d4ed8',fontWeight:'600'}}>{accountData?.[0]?.accountNo || ''}</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{fontSize:'12px',flexShrink:0}}>Client No.</span>
                <span style={{fontSize:'12px',fontWeight:'600',marginLeft:'6px'}}>{accountData?.[0]?.clientNo || ''}</span>
              </div>
            </div>

            {/* Actual Balance | Available Balance */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',marginBottom:'2px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Actual Balance</span>
                <span style={{fontSize:'12px',fontWeight:'600',marginLeft:'6px'}}>{accountData?.[0]?.actualBalance?.toFixed(2) || '0.00'}</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{fontSize:'12px',flexShrink:0}}>Available Balance</span>
                <span style={{fontSize:'12px',fontWeight:'600',marginLeft:'6px'}}>{accountData?.[0]?.availableBalance?.toFixed(2) || '0.00'}</span>
              </div>
            </div>

            {/* Shares Held | Share Market Value */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',marginBottom:'2px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Shares Held</span>
                <span style={{fontSize:'12px',fontWeight:'600',marginLeft:'6px'}}>{accountData?.[0]?.shareBalance?.toFixed(2) || '0'}</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{fontSize:'12px',flexShrink:0}}>Share Market Value</span>
                <span style={{fontSize:'12px',fontWeight:'600',marginLeft:'6px'}}>{accountData?.[0]?.shareMarketValue?.toFixed(2) || ''}</span>
              </div>
            </div>
          </div>

          {/* ── Allocation Details ── */}
          <div style={{background:'#b0b8c4',padding:'3px 10px',fontWeight:'bold',fontSize:'12px',borderBottom:'1px solid #8a94a0'}}>Allocation Details</div>
          <div style={{padding:'6px 10px',background:'white',borderBottom:'1px solid #e5e7eb'}}>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px 10px'}}>
              {/* Required Value */}
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{width:'112px',fontSize:'12px',textAlign:'right',flexShrink:0}}>Required Value</span>
                <input
                  type="number"
                  value={requiredValue}
                  onChange={e => setRequiredValue(e.target.value)}
                  style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',background:'#dbeafe',boxSizing:'border-box'}}
                />
              </div>
              {/* Required Quantity */}
              <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                <span style={{fontSize:'12px',flexShrink:0}}>Required Quantity</span>
                <input
                  type="number"
                  value={shareQuantity}
                  onChange={e => setShareQuantity(e.target.value)}
                  style={{flex:1,height:'22px',fontSize:'12px',border:'1px solid #aaa',padding:'0 4px',background:'#dbeafe',boxSizing:'border-box',marginLeft:'6px'}}
                />
              </div>
            </div>
          </div>

          {/* ── Footer Buttons ── */}
          <div className="modal-actions flex gap-2 justify-end" style={{padding:'8px 12px',borderTop:'1px solid #e5e7eb'}}>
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
              onClick={handleSave}
              disabled={isSaving}
            >
              <FaSave className="w-4 h-4 mr-2" /> {isSaving ? "Saving..." : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default EQInternalOrderAllocationItemListGrid;
