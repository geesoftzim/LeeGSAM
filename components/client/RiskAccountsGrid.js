import React, { useCallback, useEffect, useState, useRef } from "react";
import "devextreme/dist/css/dx.light.css";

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

// ✅ Fixed: Import ContextMenu from its own module
import ContextMenu from "devextreme-react/context-menu";

import { Button } from "devextreme-react/button";

import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./RiskAccountsGrid.css";
import { useDispatch, useSelector } from "react-redux";
import { incrementByAmount } from "../reduxtuto/counter/CounterSlice";
import { store } from "../reduxtuto/store";
import { fetchAccountDetails } from "../reduxtuto/counter/AccountDetailsSlice";
import { CheckCircle2, XCircle } from "lucide-react";

import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import IconRow from "../buttons/IconRow";
import AccountModal from "../mm_counterparties/AccountModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import Flag from "react-flagpack";

const CURRENCY_FLAG = {
  USD: "US", EUR: "EU", GBP: "GB", ZAR: "ZA", ZWL: "ZW", ZWG: "ZW",
  BWP: "BW", MZN: "MZ", KES: "KE", ZMW: "ZM", TZS: "TZ", UGX: "UG",
  NAD: "NA", MWK: "MW", SZL: "SZ", LSL: "LS", AOA: "AO", GHS: "GH",
  NGN: "NG", EGP: "EG", MAD: "MA", JPY: "JP", CNY: "CN", AUD: "AU",
  CAD: "CA", CHF: "CH", INR: "IN", BRL: "BR", MXN: "MX", SGD: "SG",
  HKD: "HK", NOK: "NO", SEK: "SE", DKK: "DK", NZD: "NZ",
};

function FlagCell({ data }) {
  const code = CURRENCY_FLAG[data.currCode];
  if (!code) return <span style={{ fontSize: 11, color: "#999" }}>{data.currCode}</span>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <Flag code={code} size="S" />
      <span style={{ fontSize: 11 }}>{data.currCode}</span>
    </div>
  );
}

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

function RiskAccountsGrid(props) {
  const [selectedEmployee, setSelectedEmployee] = useState();
  const [expanded, setExpanded] = useState(true);
  const [gridRowClicked, setgridRowClicked] = useState(true);

  const dataGridRef = useRef(null);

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
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);
  const [accountTypes, setAccountTypes] = useState([]);

  const openNewAccount  = useCallback(() => { setEditingAccountId(0); setAccountModalOpen(true); }, []);
  const openEditAccount = useCallback((row) => { setEditingAccountId(row.id); setAccountModalOpen(true); }, []);
  const closeAccount    = () => { setAccountModalOpen(false); setEditingAccountId(0); };

  // Fetch account type list once for CreateDefault lookups
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.PARAMS.ACCOUNT_PARAMS), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => { if (json?.data?.AccountType) setAccountTypes(json.data.AccountType); })
      .catch(() => {});
  }, []);

  const postAction = useCallback(async (url, payload) => {
    const response = await fetch(getApiUrl(url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const result = await response.json();
    if (result.status !== "Ok") throw new Error(result.message || "Server error");
    setRefreshKey((k) => k + 1);
  }, []);

  const handleActivate   = useCallback((row, status) => postAction(API_CONFIG.CLIENT.ACCOUNT_ACTIVATE, { accountID: row.id, status }).catch((e) => { console.error(e); alert(e.message); }), [postAction]);
  const handleBlock      = useCallback((row, status) => postAction(API_CONFIG.CLIENT.ACCOUNT_BLOCK,    { accountID: row.id, status }).catch((e) => { console.error(e); alert(e.message); }), [postAction]);
  const CREATE_AUTO_FLAGS = {
    "All Accounts":           { eq: true,  mm: true,  ut: true,  pr: true  },
    "Equities Accounts":      { eq: true,  mm: false, ut: false, pr: false },
    "Money Market Accounts":  { eq: false, mm: true,  ut: false, pr: false },
    "Unit Trust Accounts":    { eq: false, mm: false, ut: true,  pr: false },
    "Property Accounts":      { eq: false, mm: false, ut: false, pr: true  },
    "Call":                   { eq: false, mm: true,  ut: false, pr: false },
    "Fixture":                { eq: false, mm: true,  ut: false, pr: false },
    "Settlement":             { eq: false, mm: true,  ut: false, pr: false },
    "Share Settlement":       { eq: true,  mm: false, ut: false, pr: false },
    "Unit Trust":             { eq: false, mm: false, ut: true,  pr: false },
  };

  const handleCreateAuto = useCallback(async (row, subType) => {
    const flags = CREATE_AUTO_FLAGS[subType];
    if (!flags) return;
    try {
      const payload = {
        counterpartyID: props.counterpartyId || 0,
        ...flags,
        currencyID: null,
      };
      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.ACCOUNT_CREATE_MODULE_DEFAULT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error("Create Auto error:", e);
      alert(e.message);
    }
  }, [props.counterpartyId]);

  const handleCreateDefault = useCallback(async (row, subType) => {
    const match = accountTypes.find(
      (t) => (t.name ?? "").trim() === subType.trim()
    );
    if (!match) {
      alert(`Account type "${subType}" not found in parameters.`);
      return;
    }
    try {
      const payload = {
        counterpartyID: props.counterpartyId || 0,
        accountType:    match.type,
        currencyID:     0,
      };
      console.log("=======================");
      console.log(payload);
      console.log("=======================");
      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.ACCOUNT_CREATE_DEFAULT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error("Create Default error:", e);
      alert(e.message);
    }
  }, [accountTypes, props.counterpartyId]);

  const handleDeleteAccount = useCallback(async (row) => {
    try {
      await postAction(API_CONFIG.CLIENT.CREATE_UPDATE_ACCOUNT, {
        accountID: row.id, accountNo: row.accountNo || "",
        clientID: 0, bankID: 0, narrative: "", accountType: 0,
        custodialGroup: 0, interestGroup: 0, globalInterest: false,
        interestRate: 0, managementFeePeriodType: 0, globalManagementFee: false,
        managementFeeRate: 0, globalCommission: false, commissionRate: 0,
        allowNegativeHoldings: false, equities: false, moneyMarket: false,
        unitTrusts: false, property: false, currencyID: 0, originatorCode: "",
        unitTrustID: 0, globalMinimumInterestBalance: false, minimumInterestBalance: 0,
        managementFeeType: 0, counterpartyType: 0,
        active: row.active, blocked: row.blocked, update: false, delete: true,
      });
    } catch (e) { console.error(e); alert(e.message); }
  }, [postAction]);

  const doEditSelected = useCallback(() => {
    if (selectedRow) openEditAccount(selectedRow);
    else if (selectedEmployee) openEditAccount(selectedEmployee);
  }, [selectedRow, selectedEmployee, openEditAccount]);

  const onRowClick = useCallback((e) => {
    // Single click - select the row and pass data to parent
    if (e.data) {
      console.log("✅ Row clicked:", e.data);
      setSelectedEmployee(e.data);
      if (props.onSelectOrder) {
        props.onSelectOrder(e.data);
      }
    }

    if (e.event && e.event.button === 2) {
      // Right-click
      e.event.preventDefault(); // Prevent default context menu
      if (e.data) {
        console.log("✅ Right-click detected on row:", e.data);
        setSelectedRow(e.data);
        const gridInstance = dataGridRef.current?.instance;
        if (gridInstance) {
          gridInstance.selectRowsByIndexes([e.rowIndex]); // Select the row
        }
        // Show context menu at click position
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
  }, [props]);

  const onContextMenuPreparing = useCallback(
    (e) => {
      if (!e.items) e.items = [];

      // Always available — don't need a selected row
      e.items.push(
        {
          text: "Create Auto", icon: "add",
          items: [
            { text: "All Accounts",          onClick: () => handleCreateAuto(null, "All Accounts") },
            { text: "Equities Accounts",     onClick: () => handleCreateAuto(null, "Equities Accounts") },
            { text: "Money Market Accounts", onClick: () => handleCreateAuto(null, "Money Market Accounts") },
            { text: "Unit Trust Accounts",   onClick: () => handleCreateAuto(null, "Unit Trust Accounts") },
            { text: "Property Accounts",     onClick: () => handleCreateAuto(null, "Property Accounts") },
            { text: "CALL",                  onClick: () => handleCreateDefault(null, "CALL") },
            { text: "FIXTURE",               onClick: () => handleCreateDefault(null, "FIXTURE") },
            { text: "SETTLEMENT",            onClick: () => handleCreateDefault(null, "SETTLEMENT") },
            { text: "SHARE SETTLEMENT",      onClick: () => handleCreateDefault(null, "SHARE SETTLEMENT") },
            { text: "UNIT TRUST",            onClick: () => handleCreateDefault(null, "UNIT TRUST") },
          ],
        },
        { text: "New Account", icon: "plus", onClick: () => openNewAccount() }

      );

      // Row-specific items — only when right-clicking an actual data row
      if (e.row && e.row.rowType === "data") {
        const data = e.row.data;
        setSelectedRow(data);
        e.items.push(
          { text: "Edit Account",        icon: "edit",   onClick: () => openEditAccount(data) },
          { beginGroup: true },
          { text: "Activate Account",    icon: "check",  disabled: data.active,   onClick: () => handleActivate(data, true) },
          { text: "De-Activate Account", icon: "remove", disabled: !data.active,  onClick: () => handleActivate(data, false) },
          { beginGroup: true },
          { text: "Block Account",       icon: "lock",   disabled: data.blocked,  onClick: () => handleBlock(data, true) },
          { text: "Unblock Account",     icon: "unlock", disabled: !data.blocked, onClick: () => handleBlock(data, false) },
          { beginGroup: true },
          { text: "Delete Account",      icon: "trash",  onClick: () => { setRowToDelete(data); setDeleteOpen(true); } },
        );
      }
    },
    [handleActivate, handleBlock, handleCreateAuto, handleCreateDefault, openNewAccount, openEditAccount]
  );

  const onContextMenuItemClick = useCallback(
    (e) => {
      const text = e.itemData.text;
      if (!selectedRow || !text) return;
      switch (text) {
        case "New Account":         openNewAccount(); break;
        case "Edit Account":          openEditAccount(selectedRow); break;
        case "All Accounts":
        case "Equities Accounts":
        case "Money Market Accounts":
        case "Unit Trust Accounts":
        case "Property Accounts":    handleCreateAuto(selectedRow, text);    break;
        case "CALL":
        case "FIXTURE":
        case "SETTLEMENT":
        case "SHARE SETTLEMENT":
        case "UNIT TRUST":           handleCreateDefault(selectedRow, text); break;
        case "Activate Account":    handleActivate(selectedRow, true);  break;
        case "De-Activate Account": handleActivate(selectedRow, false); break;
        case "Block Account":       handleBlock(selectedRow, true);     break;
        case "Unblock Account":     handleBlock(selectedRow, false);    break;
        case "Delete Account":      setRowToDelete(selectedRow); setDeleteOpen(true); break;
        default: break;
      }
    },
    [selectedRow, handleActivate, handleBlock, handleCreateAuto, handleCreateDefault, openNewAccount, openEditAccount]
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const orderListPayload = {
          CounterpartyID: props.counterpartyId,
        };

        console.log(
          "📋 ORDER LIST PAYLOAD:",
          JSON.stringify(orderListPayload, null, 2)
        );

        const response = await axios.post(
          getApiUrl(API_CONFIG.CLIENT.CLIENT_RISK_ACCOUNTS),
          orderListPayload
        );

        if (response.data && response.data.data) {
          let filteredData = response.data.data;

          // Apply filters if any are selected
          if (
            props.filters &&
            (props.filters.showActive ||
              props.filters.showRejected ||
           
              props.filters.fromDate ||
              props.filters.toDate)
          ) {
            filteredData = filteredData.filter((order) => {
              let passesFilter = false;

              // Status-based filters (OR logic)
              const hasStatusFilter =
                props.filters.showActive ||
                props.filters.showRejected 
              

              if (hasStatusFilter) {
                // If showing confirmed orders and this is confirmed
                if (props.filters.showActive && order.active === true) {
                  passesFilter = true;
                }
                // If showing rejected orders and this is rejected
                if (props.filters.showRejected && order.rejected === true) {
                  passesFilter = true;
                }
            
              } else {
                passesFilter = true; // If no status filters, pass by default
              }

              // Date range filtering (AND logic)
              if (
                passesFilter &&
                (props.filters.fromDate || props.filters.toDate)
              ) {
                const orderDate = new Date(order.creationDate);

                if (props.filters.fromDate) {
                  const fromDate = new Date(props.filters.fromDate);
                  fromDate.setHours(0, 0, 0, 0); // Set to start of day
                  if (orderDate < fromDate) {
                    passesFilter = false;
                  }
                }

                if (props.filters.toDate && passesFilter) {
                  const toDate = new Date(props.filters.toDate);
                  toDate.setHours(23, 59, 59, 999); // Set to end of day
                  if (orderDate > toDate) {
                    passesFilter = false;
                  }
                }
              }

              return passesFilter;
            });
          }

          setApiData(filteredData);
        //  console.log("✅ Order List Data:", filteredData);
        } else {
          console.warn("No data found in response");
          setApiData([]);
        }
      } catch (error) {
        console.error("❌ Error fetching order list:", error);
        setApiData([]);
      }
    };

    fetchData();
  }, [props.filters, refreshKey]);

  const contextMenuRef = useRef(null);

  return (
    <div className="App">
      <DataGrid
        ref={dataGridRef}
        id="dataGridCounterSearch"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick} // ✅ This enables right-click detection
        onExporting={exportGrid}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: '12px' }}
      >
        <ColumnChooser enabled={true} mode="select" />
        <Column
  dataField="id"
  caption="ID"
  width={60}
  allowHiding={true}
  visible={true}
  allowSorting={true}
></Column>


<Column
  dataField="accountNo" // Matches "accountNo"
  caption="Account No"
  allowHiding={true}
  visible={true}
  width={100}
>
  <RequiredRule />
</Column>
<Column
  dataField="accountName" // Matches "accountName"
  caption="Account Name"
  allowHiding={true}
  visible={true}
  width={200}
>
  <RequiredRule />
</Column>
<Column
  dataField="narrative"
  caption="Narrative"
  allowHiding={true}
  visible={true}
  width={200}
>
  <RequiredRule />
</Column>
<Column
  dataField="accountTypeName" // Matches "accountTypeName"
  caption="Type"
  allowHiding={true}
  visible={true}
  width={100}
>
  <RequiredRule />
</Column>
<Column
  dataField="counterpartyTypeName" // Matches "counterpartyTypeName"
  caption="Counterparty"
  allowHiding={true}
  visible={true}
  width={150}
>
  <RequiredRule />
</Column>
<Column
  dataField="custodialGroupName" // Matches "custodialGroupName"
  caption="Custodial Group"
  allowHiding={true}
  visible={true}
  width={150}
>
  <RequiredRule />
</Column>
<Column
  dataField="currCode" // Matches "currCode"
  caption="Currency"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="actualBalance" // Matches "actualBalance"
  caption="Actual Balance"
  dataType="number"
  format="currency"
  allowHiding={true}
  visible={true}
  width={120}
>
  <RequiredRule />
</Column>
<Column
  dataField="availableBalance" // Matches "availableBalance"
  caption="Available Balance"
  dataType="number"
  format="currency"
  allowHiding={true}
  visible={true}
  width={120}
>
  <RequiredRule />
</Column>
<Column
  dataField="active" // Matches "active"
  caption="Active"
  dataType="boolean"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="blocked" // Matches "blocked"
  caption="Blocked"
  dataType="boolean"
  allowHiding={true}
  visible={true}
  width={80}
>
  <RequiredRule />
</Column>
<Column
  dataField="creationDate"
  caption="Creation Date"
  dataType="datetime"
  format="shortDate"
  allowHiding={true}
  visible={true}
  width={120}
  calculateCellValue={(row) => {
    if (!row.creationDate) return null;
    const d = new Date(row.creationDate);
    return isNaN(d.getTime()) ? null : d;
  }}
/>
<Column
  dataField="username" // Matches "username"
  caption="User"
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
              icon="refresh"
              hint="Refresh"
              onClick={() => setRefreshKey((k) => k + 1)}
            />
          </Item>
           <Item location="before">
            <Button
              className="add-button"
              icon="add"
              hint="New"
              disabled={!props.isEditing}
              onClick={openNewAccount}
            />
          </Item>

          <Item location="before">
            <Button
              icon="edit"
              hint="Edit"
              className="edit-button"
              disabled={!props.isEditing}
              onClick={() => {
                doEditSelected();
                console.log("Edit clicked");
              }}
            />
          </Item>


           <Item location="before">
            <Button
              text="View Options"
              icon="doc"
              hint="View Options"
              disabled={!props.isEditing}
              onClick={() => {
                console.log('View Options clicked');
                if (props.onViewOptionsClick) {
                  props.onViewOptionsClick();
                }
              }}
            />
          </Item>
          <Item name="addRowButton" showText="always" location="before"/>
          <Item name="columnChooserButton" location="before"/>
          <Item name="searchPanel" location="before"/>
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      {/* ✅ Standalone ContextMenu – now properly imported */}
      <ContextMenu
        ref={contextMenuRef}
        target="#dataGridCounterSearch"
        showEvent="none"
        hideOnOutsideClick={true}
        onItemClick={onContextMenuItemClick}
      />

     

      <AccountModal
        isOpen={accountModalOpen}
        onClose={closeAccount}
        onSave={() => { closeAccount(); setRefreshKey((k) => k + 1); }}
        counterpartyID={props.counterpartyId}
        accountID={editingAccountId}
      />

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onConfirm={() => {
          setDeleteOpen(false);
          if (rowToDelete) handleDeleteAccount(rowToDelete);
          setRowToDelete(null);
        }}
        onCancel={() => { setDeleteOpen(false); setRowToDelete(null); }}
      />
    </div>
  );
}

export default RiskAccountsGrid;
