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
  FaTimes,
  FaSearch,
  FaFileAlt,
  FaCalculator,
  FaSave,
  FaBan,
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
import "./ManagedPropertiesListGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../../../reduxtuto/counter/CounterSlice";
import { store } from "../../../reduxtuto/store";
import { fetchAccountDetails } from "../../../reduxtuto/counter/AccountDetailsSlice";


import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import IconRow from "../../../buttons/IconRow";
import OrderDetailsTexts2 from "../../../orders/OrderDetailsTexts2";
import GenericTabs from "../../../generic_tabs/GenericTabs";
const exportFormats = ["xlsx", "pdf"];
import CounterSearchGrid from "../../../searchbox/CounterSearchGrid";
import DatePickersInRow from "@/components/mm_transanctions/DatePickersInRow";
import InLineDatePickerFields from "@/components/orders/DatePickerFields";
import CheckBoxFields from "@/components/orders/CheckBoxFields";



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

function ManagedPropertiesListGrid(props) {
  const count = useSelector((state) => state.counter) || {
    accountNo: "N/A",
    currCode: "N/A",
  };
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isPrintedDealNotes, setIsPrintedDealNotes] = useState(false);

  // Set Payment Number modal
  const [isPaymentNumberModalOpen, setIsPaymentNumberModalOpen] = useState(false);
  const [paymentNumberRow, setPaymentNumberRow] = useState(null);
  const [paymentNumberValue, setPaymentNumberValue] = useState("");

    const onPrintedDealNotesChange = (checked) => {
        setIsPrintedDealNotes(checked);
    };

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


  // Filter states
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);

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

  const handleMerge = useCallback(async () => {
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.SCHEDULE.TRANSACTION_SCHEDULE_AUTO_MERGE)
      );
      console.log("Merge response:", response.data);
    } catch (error) {
      console.error("Merge failed:", error);
    }
  }, []);

  const handlePrintTransactionTicket = useCallback(async (rowData) => {
    try {
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.TRANS_TICKET), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify({ dealId: rowData.transactionID }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const pdfBlob = await response.blob();

      if (pdfBlob.type !== "application/pdf") {
        const text = await pdfBlob.text();
        console.warn("⚠️ Response is not a PDF:", text.substring(0, 200));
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
      console.error("Error fetching transaction ticket PDF:", error);
      alert("Failed to load PDF: " + error.message);
    }
  }, []);

  const handlePrintCheque = useCallback((rowData) => {
    console.log("Print Cheque clicked for:", rowData);
  }, []);

  const handlePrintRTGSForm = useCallback((rowData) => {
    console.log("Print RTGS Form clicked for:", rowData);
  }, []);

  const handlePrintCashWithdrawal = useCallback((rowData) => {
    console.log("Print Cash Withdrawal/Internal Transfer Form clicked for:", rowData);
  }, []);

  const handleSetPaymentNumber = useCallback((rowData) => {
    setPaymentNumberRow(rowData);
    setPaymentNumberValue(rowData?.paymentNumber || "");
    setIsPaymentNumberModalOpen(true);
  }, []);

  const handleSavePaymentNumber = useCallback(async () => {
    if (!paymentNumberRow) return;
    try {
      const payload = {
        id: paymentNumberRow.id,
        paymentNumber: paymentNumberValue,
      };
      const response = await axios.post(
        getApiUrl(API_CONFIG.SCHEDULE.TRANSACTION_SCHEDULE_SET_PAYMENT_NUMBER),
        payload
      );
      if (response.data && response.data.status === "Ok") {
        setIsPaymentNumberModalOpen(false);
        // Update the row in-place so the grid reflects the new value immediately
        setApiData((prev) =>
          prev.map((row) =>
            row.id === paymentNumberRow.id ? { ...row, paymentNumber: paymentNumberValue } : row
          )
        );
      } else {
        alert(response.data?.message || "Failed to set payment number");
      }
    } catch (error) {
      console.error("Failed to save payment number:", error);
      alert(`Error: ${error.response?.data?.message || error.message}`);
    }
  }, [paymentNumberRow, paymentNumberValue]);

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
        const paymentType = (e.row.data.paymentTypeName || "").toUpperCase();
        const isRTGS = paymentType === "RTGS";
        const isCheque = paymentType === "CHEQUE";
        e.items.push(
          {
            text: "Merge",
            icon: "share",
            onClick: () => handleMerge(e.row.data),
          },
          {
            text: "Print Transaction Ticket",
            icon: "print",
            onClick: () => handlePrintTransactionTicket(e.row.data),
          },
          {
            text: "Print Cheque",
            icon: "print",
            onClick: () => handlePrintCheque(e.row.data),
            disabled: !isCheque,
          },
          {
            text: "Print RTGS Form",
            icon: "print",
            onClick: () => handlePrintRTGSForm(e.row.data),
            disabled: !isRTGS,
          },
          {
            text: "Print Cash Withdrawal/Internal Transfer Form",
            icon: "print",
            onClick: () => handlePrintCashWithdrawal(e.row.data),
          },
          {
            text: "Set Payment Number",
            icon: "edit",
            onClick: () => handleSetPaymentNumber(e.row.data),
          }
        );

        setSelectedRow(e.row.data);
      }
    },
    [
      handleMerge,
      handlePrintTransactionTicket,
      handlePrintCheque,
      handlePrintRTGSForm,
      handlePrintCashWithdrawal,
      handleSetPaymentNumber,
    ]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const itemText = e.itemData.text || e.itemData.title;
      if (selectedRow) {
        switch (itemText) {
          case "Merge":
            handleMerge(selectedRow);
            break;
          case "Print Transaction Ticket":
            handlePrintTransactionTicket(selectedRow);
            break;
          case "Print Cheque":
            handlePrintCheque(selectedRow);
            break;
          case "Print RTGS Form":
            handlePrintRTGSForm(selectedRow);
            break;
          case "Print Cash Withdrawal/Internal Transfer Form":
            handlePrintCashWithdrawal(selectedRow);
            break;
          case "Set Payment Number":
            handleSetPaymentNumber(selectedRow);
            break;
          default:
            break;
        }
      }
    },
    [
      selectedRow,
      handleMerge,
      handlePrintTransactionTicket,
      handlePrintCheque,
      handlePrintRTGSForm,
      handlePrintCashWithdrawal,
      handleSetPaymentNumber,
    ]
  );

  // ✅ Initial data fetch - shows loading indicator
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const orderListPayload = {
          startDate: fromDate || new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString(),
          endDate: toDate || new Date().toISOString(),
          equities: true,
          moneyMarket: false,
          unitTrusts: false,
        };

        console.log(
          "📋 Schedule LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.SCHEDULE.TRANSACTION_SCHEDULE_LIST),
          orderListPayload
        );

        if (response.data && response.data.data) {
          const payments = response.data.data.filter((r) => r.debit === true);
          setRawData(payments);
          setApiData(payments);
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
  }, [fromDate, toDate]);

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
                props.filters.showConfirmed


              if (hasStatusFilter) {
                if (props.filters.showConfirmed && order.confirmed === true) {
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
 
      <div className="flex gap-4 mb-4 items-center">
        <div className="flex-1">
          <InLineDatePickerFields
            name="Value Date"
            value={fromDate}
            onDateChange={setFromDate}
          />
        </div>
        <div className="flex-1">
          <InLineDatePickerFields
            name="To Date"
            value={toDate}
            onDateChange={setToDate}
          />
        </div>

        <CheckBoxFields
        onChange={onPrintedDealNotesChange}
        name="Show un-printed RTGS and Transfers only"
        checked={isPrintedDealNotes}
        />
      </div>
      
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
        height="calc(100vh - 200px)"
      >
        <ColumnChooser enabled={true} mode="select" />

        <Column dataField="id" allowHiding={true} visible={true} />
        <Column dataField="transactionID" caption="Txn ID" allowHiding={true} visible={false} width={80} />
        <Column dataField="valueDate" caption="Value Date" allowHiding={true} visible={true} width={120} />
        <Column dataField="clientNo" caption="Client No" allowHiding={true} visible={true} width={90} />
        <Column dataField="name" caption="Client Name" allowHiding={true} visible={true} width={200} />
        <Column dataField="accountNo" caption="Account No" allowHiding={true} visible={true} width={130} />
        <Column dataField="transactionTypeName" caption="Txn Type" allowHiding={true} visible={false} width={110} />
        <Column dataField="paymentTypeName" caption="Payment Type" allowHiding={true} visible={true} width={100} />
        <Column dataField="amount" caption="Amount" allowHiding={true} visible={true} width={120} format="#,##0.00" />
        <Column dataField="nettAmount" caption="Nett Amount" allowHiding={true} visible={true} width={120} format="#,##0.00" />
        <Column dataField="debit" caption="Debit" allowHiding={true} visible={false} width={60} />
        <Column dataField="credit" caption="Credit" allowHiding={true} visible={false} width={60} />
        <Column dataField="paymentNumber" caption="Payment No" allowHiding={true} visible={true} width={110} />
        <Column dataField="bankAccountName" caption="Bank Account Name" allowHiding={true} visible={true} width={180} />
        <Column dataField="bankAccountNo" caption="Bank Account No" allowHiding={true} visible={false} width={140} />
        <Column dataField="balancingBankName" caption="Bal. Bank" allowHiding={true} visible={true} width={100} />
        <Column dataField="balancingBranchName" caption="Bal. Branch" allowHiding={true} visible={true} width={130} />
        <Column dataField="balancingBranchNo" caption="Bal. Branch No" allowHiding={true} visible={false} width={110} />
        <Column dataField="balancingBankAccountNo" caption="Bal. Account No" allowHiding={true} visible={true} width={160} />
        <Column dataField="printCount" caption="Print Count" allowHiding={true} visible={false} width={90} />
        <Column dataField="username" caption="User" allowHiding={true} visible={true} width={100} />
        <Column dataField="creationDate" caption="Created" allowHiding={true} visible={true} width={140} />
        <Column dataField="amountWords" caption="Amount (Words)" allowHiding={true} visible={false} width={250} />
        <Column dataField="nettAmountWords" caption="Nett Amount (Words)" allowHiding={true} visible={false} width={250} />
        <Column dataField="balancingBankFullPostalAddress" caption="Bal. Postal Address" allowHiding={true} visible={false} width={200} />
        <Column dataField="balancingBankFullPhysicalAddress" caption="Bal. Physical Address" allowHiding={true} visible={false} width={200} />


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
              handleInterestMaturityChange={handleInterestMaturityChange}
              onCalculationDataChange={handleInterestMaturityChange}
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
            >
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* Set Payment Number Modal */}
      <Modal
        isOpen={isPaymentNumberModalOpen}
        onRequestClose={() => setIsPaymentNumberModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        style={{ content: { maxWidth: "480px", minHeight: "unset" } }}
      >
        <div className="modal-header">
          <span>Set Payment Number</span>
          <button className="modal-close-btn" onClick={() => setIsPaymentNumberModalOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <div style={{ padding: "0 0 12px 0" }}>
          {/* Payment Details header */}
          <div style={{ background: "#1e3a5f", color: "white", padding: "5px 12px", fontSize: "13px", fontWeight: "bold" }}>
            Payment Details
          </div>

          {/* Details body */}
          <div style={{ border: "1px solid #c0c8d4", borderTop: "none", padding: "10px 14px", fontSize: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {/* Account Name */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "110px", color: "#444" }}>Account Name</span>
              <span style={{ fontWeight: "600" }}>{paymentNumberRow?.name || "—"}</span>
            </div>

            {/* Account No + Payment Type */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "110px", color: "#444" }}>Account No.</span>
                <span style={{ fontWeight: "600" }}>{paymentNumberRow?.accountNo || "—"}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#444" }}>Payment Type</span>
                <span style={{ fontWeight: "600", marginLeft: "8px" }}>{paymentNumberRow?.paymentTypeName || "—"}</span>
              </div>
            </div>

            {/* Amount */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ width: "110px", color: "#444" }}>Amount</span>
              <span style={{ fontWeight: "600" }}>
                {paymentNumberRow?.amount != null
                  ? paymentNumberRow.debit
                    ? `(${Math.abs(paymentNumberRow.amount).toLocaleString("en", { minimumFractionDigits: 2 })})`
                    : paymentNumberRow.amount.toLocaleString("en", { minimumFractionDigits: 2 })
                  : "—"}
              </span>
            </div>

            {/* Value Date + Creation Date */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ width: "110px", color: "#444" }}>Value Date</span>
                <span style={{ fontWeight: "600" }}>
                  {paymentNumberRow?.valueDate
                    ? new Date(paymentNumberRow.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                    : "—"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: "#444" }}>Creation Date</span>
                <span style={{ fontWeight: "600", marginLeft: "8px" }}>{paymentNumberRow?.creationDate || "—"}</span>
              </div>
            </div>

            {/* Payment Number input */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
              <span style={{ width: "110px", color: "#444" }}>Payment Number</span>
              <input
                type="text"
                value={paymentNumberValue}
                onChange={(e) => setPaymentNumberValue(e.target.value)}
                style={{ flex: 1, height: "24px", fontSize: "12px", border: "1px solid #999", padding: "0 6px", borderRadius: "2px", boxSizing: "border-box" }}
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", padding: "10px 14px 0" }}>
            <ShadcnButton variant="outline" size="sm" onClick={() => setIsPaymentNumberModalOpen(false)}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSavePaymentNumber}>
              <FaSave className="w-4 h-4 mr-2" /> Save
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ManagedPropertiesListGrid;
