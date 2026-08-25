"use client";
import React, { useState, useEffect, useCallback } from "react";
import SplitPane from "react-split-pane";
import Modal from "react-modal";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import {
  DataGrid, Column, FilterRow, SearchPanel, GroupPanel, Grouping,
  Paging, Scrolling, Selection, Summary, TotalItem, Toolbar, Item, Export,
  MasterDetail,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { FaTimes, FaSave, FaBan, FaMoneyCheck } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import CheckBoxFields from "../../orders/CheckBoxFields";
import "../../buttons/IconRow.css";


const exportFormats = ["xlsx", "pdf"];
const today = () => new Date().toISOString().slice(0, 10);

function DetailSection({ data }) {
  const row = data.data;
  const f   = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";
  const fdt = (v) => v ? new Date(v).toLocaleDateString() : "—";
  const chk = (v) => v ? "✓" : "—";

  return (
    <div style={{ padding: "8px 14px", backgroundColor: "#f8fafc", fontSize: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3px 32px" }}>
        <div>
          <p style={{ margin: "2px 0" }}><strong>Value Date:</strong> {fdt(row.valueDate)}</p>
                    <p style={{ margin: "2px 0" }}><strong>Deal Amount:</strong> {f(row.dealAmount)}</p>
          <p style={{ margin: "2px 0" }}><strong>Balance:</strong> {f(row.balance)}</p>
        </div>
    
      </div>
      {row.notes && <p style={{ margin: "6px 0 0", color: "#6b7280" }}>{row.notes}</p>}
    </div>
  );
}
const fmt2 = (v) => (v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—");

const MODAL_STYLE = {
  content: {
    top: "50%", left: "50%", right: "auto", bottom: "auto",
    transform: "translate(-50%, -50%)",
    width: 700, maxHeight: "90vh", overflowY: "auto",
    padding: 0, borderRadius: 6, border: "1px solid #aaa",
  },
  overlay: { backgroundColor: "rgba(0,0,0,0.5)", zIndex: 9999 },
};

const EMPTY_FORM = {
  dealType: 1,
  accountID: "",
  balancingAccountID: "",
  conveyorAccountID: "",
  valueDate: today(),
  amount: "",
  capitalGainsTax: 0,
  applyCapGainsAsRate: false,
  commission: 0,
  applyCommissionAsRate: false,
  otherFees: 0,
  interestPayable: 0,
  registrationFee: 0,
};

function exportGrid(e) {
  if (e.format === "xlsx") {
    const wb = new Workbook();
    const ws = wb.addWorksheet("Deals");
    exportDataGrid({ worksheet: ws, component: e.component }).then(() =>
      wb.xlsx.writeBuffer().then((buf) =>
        saveAs(new Blob([buf], { type: "application/octet-stream" }), "PropertyDeals.xlsx")
      )
    );
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() =>
      doc.save("PropertyDeals.pdf")
    );
  }
}

export default function PRDeals() {
  /* ── deals list ── */
  const [deals, setDeals]               = useState([]);
  const [dealsLoading, setDealsLoading] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);

  /* ── settlement listing (Deal Settlements tab) ── */
  const [settlements, setSettlements]               = useState([]);
  const [settlementsLoading, setSettlementsLoading] = useState(false);
  const [selectedSettlement, setSelectedSettlement] = useState(null);

  /* ── settlement create modal ── */
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [settlementForm, setSettlementForm]           = useState({ valueDate: today(), paymentType: "", amount: "", reference: "", balancingAccountID: "" });
  const [settlementSaving, setSettlementSaving]       = useState(false);
  const [settlementResult, setSettlementResult]       = useState(null);
  const [paymentTypes, setPaymentTypes]               = useState([]);
  const [settlementBanks, setSettlementBanks]         = useState([]);

  /* ── view options / filter ── */
  const [showFilter,    setShowFilter]    = useState(false);
  const [showConfirmed, setShowConfirmed] = useState(false);
  const [showSettled,   setShowSettled]   = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate,   setToDate]   = useState(null);

  /* ── modal ── */
  const [modalOpen,   setModalOpen]   = useState(false);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);
  const [saveResult, setSaveResult]   = useState(null);

  /* ── property search inside modal ── */
  const [propSearch,   setPropSearch]   = useState("");
  const [properties,   setProperties]   = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [propDetail,   setPropDetail]   = useState(null);
  const [dealTypes,    setDealTypes]    = useState([]);
  const [conveyors,    setConveyors]    = useState([]);
  const [banks,        setBanks]        = useState([]);

  /* ── live calculation ── */
  const calc = (() => {
    const amt   = Number(form.amount) || 0;
    const cgt   = form.applyCapGainsAsRate
      ? amt * (Number(form.capitalGainsTax) || 0) / 100
      : Number(form.capitalGainsTax) || 0;
    const com   = form.applyCommissionAsRate
      ? amt * (Number(form.commission) || 0) / 100
      : Number(form.commission) || 0;
    const oth   = Number(form.otherFees) || 0;
    const total   = cgt + com + oth;
    const dealAmt = amt + total;
    return { amt, cgt, com, oth, total, dealAmt };
  })();

  /* ════════ data loaders ════════ */
  const loadDeals = useCallback(async () => {
    setDealsLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.PURCHASE_DEAL_LIST);
    console.log("📋 [PRDeals] POST PurchaseDealList →", url, { filter: showFilter });
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filter: showFilter }),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRDeals] PurchaseDealList rows:", data.length, data);
      setDeals(data);
    } catch (e) { console.error("❌ [PRDeals] PurchaseDealList error:", e); }
    finally { setDealsLoading(false); }
  }, [showFilter]);

  useEffect(() => { loadDeals(); }, [loadDeals]);

  useEffect(() => {
    const dtUrl = getApiUrl(API_CONFIG.PROPERTY.DEAL_TYPES);
    const cvUrl = getApiUrl(API_CONFIG.PROPERTY.CONVEYOR_LIST);
    console.log("📋 [PRDeals] GET DealTypes →", dtUrl);
    console.log("📋 [PRDeals] GET ConveyorList →", cvUrl);
    Promise.all([
      fetch(dtUrl).then(r => r.json()),
      fetch(cvUrl).then(r => r.json()),
    ]).then(([dt, cv]) => {
      console.log("✅ [PRDeals] DealTypes:", dt.data);
      console.log("✅ [PRDeals] ConveyorList:", cv.data);
      setDealTypes(dt.data ?? []);
      setConveyors(cv.data ?? []);
    }).catch(e => console.error("❌ [PRDeals] Lookups error:", e));
  }, []);

  const handleDealSelect = async (e) => {
    const row = e.data;
    setSelectedDeal(row);
    setSettlements([]);
    setSettlementsLoading(true);
    const id  = row.id ?? row.iD ?? row.ID;
    const url = getApiUrl(API_CONFIG.PROPERTY.PURCHASE_SETTLEMENT_LISTING);
    console.log("📋 [PRDeals] POST PurchaseSettlementListing →", url, { purchaseDealID: id }, "| Deal:", row.propertyName);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseDealID: id }),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRDeals] PurchaseSettlementListing rows:", data.length, data);
      setSettlements(data);
    } catch (e) { console.error("❌ [PRDeals] PurchaseSettlementListing error:", e); }
    finally { setSettlementsLoading(false); }
  };

  /* ── property search (modal) ── */
  const searchProperties = async () => {
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH) + `?name=${encodeURIComponent(propSearch)}`;
    console.log("📋 [PRDeals] GET PropertySearch →", url);
    try {
      const res  = await fetch(url);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRDeals] PropertySearch results:", data.length, data);
      setProperties(data);
    } catch (e) { console.error("❌ [PRDeals] PropertySearch error:", e); }
  };

  const selectProperty = async (p) => {
    setSelectedProp(p);
    setPropDetail(null);
    setBanks([]);
    setProperties([]);
    const propID = p.iD ?? p.id ?? p.ID;
    const viewPayload = { propertyID: propID, valueDate: form.valueDate || today() };
    const bankPayload = { currencyID: p.currencyID ?? 1 };
    console.log("📋 [PRDeals] POST PropertyView →", viewPayload);
    console.log("📋 [PRDeals] POST BankAccountList →", bankPayload);
    try {
      const [dRes, bRes] = await Promise.all([
        fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_VIEW), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(viewPayload),
        }),
        fetch(getApiUrl(API_CONFIG.PROPERTY.BANK_ACCOUNT_LIST), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bankPayload),
        }),
      ]);
      const [dj, bj] = await Promise.all([dRes.json(), bRes.json()]);
      console.log("✅ [PRDeals] PropertyView:", dj.data);
      console.log("✅ [PRDeals] BankAccountList rows:", bj.data?.length, bj.data);
      setPropDetail(dj.data);
      setBanks(Array.isArray(bj.data) ? bj.data : []);
    } catch (e) { console.error("❌ [PRDeals] PropertyView/BankAccountList error:", e); }
  };

  const handleSaveDeal = async () => {
    if (!selectedProp)   return alert("Select a property.");
    if (!form.accountID) return alert("Account ID is required.");
    if (!form.amount)    return alert("Amount is required.");
    setSaving(true); setSaveResult(null);
    const payload = {
      accountID:             Number(form.accountID),
      dealType:              Number(form.dealType),
      balancingAccountID:    Number(form.balancingAccountID) || 0,
      propertyID:            selectedProp.iD ?? selectedProp.id ?? selectedProp.ID,
      conveyorAccountID:     Number(form.conveyorAccountID) || 0,
      valueDate:             form.valueDate,
      amount:                Number(form.amount),
      capitalGainsTax:       Number(form.capitalGainsTax) || 0,
      applyFeesAsRate:       form.applyCapGainsAsRate,
      commission:            Number(form.commission) || 0,
      applyCommissionAsRate: form.applyCommissionAsRate,
      otherFees:             Number(form.otherFees) || 0,
      registrationFee:       Number(form.registrationFee) || 0,
      interestPayable:       Number(form.interestPayable) || 0,
      calculate:             true,
    };
    console.log("📋 [PRDeals] POST PropertyPurchaseDealCreate →", JSON.stringify(payload, null, 2));
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PROPERTY_PURCHASE_DEAL_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      console.log("✅ [PRDeals] PropertyPurchaseDealCreate response:", json);
      setSaveResult(json);
      if (json.status === "Ok") { closeModal(); loadDeals(); }
    } catch (e) {
      console.error("❌ [PRDeals] PropertyPurchaseDealCreate error:", e);
      setSaveResult({ status: "Error", message: e.message });
    }
    finally { setSaving(false); }
  };

  /* ════════ settlement toolbar actions ════════ */
  const handleNewSettlement = async () => {
    if (!selectedDeal) return alert("Select a deal first.");
    setSettlementForm({ valueDate: today(), paymentType: "", amount: "", reference: "", balancingAccountID: "" });
    setSettlementResult(null);
    try {
      const [ptRes, bkRes] = await Promise.all([
        fetch(getApiUrl(API_CONFIG.PROPERTY.PAYMENT_TYPES)),
        fetch(getApiUrl(API_CONFIG.PROPERTY.BANK_ACCOUNT_LIST), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currencyID: 1 }),
        }),
      ]);
      const [ptj, bkj] = await Promise.all([ptRes.json(), bkRes.json()]);
      setPaymentTypes(Array.isArray(ptj.data) ? ptj.data : []);
      setSettlementBanks(Array.isArray(bkj.data) ? bkj.data : []);
    } catch (e) { console.error("❌ [PRDeals] Settlement lookups error:", e); }
    setSettlementModalOpen(true);
  };

  const handleSaveSettlement = async () => {
    if (!settlementForm.valueDate)          return alert("Value Date is required.");
    if (!settlementForm.paymentType)        return alert("Payment Type is required.");
    if (!settlementForm.amount)             return alert("Amount is required.");
    if (!settlementForm.balancingAccountID) return alert("Balancing Account is required.");
    setSettlementSaving(true); setSettlementResult(null);
    const dealID    = selectedDeal.id ?? selectedDeal.iD ?? selectedDeal.ID;
    const accountID = selectedDeal.accountID ?? selectedDeal.AccountID ?? 0;
    const payload = {
      purchaseDealID:     dealID,
      valueDate:          settlementForm.valueDate,
      accountID:          accountID,
      balancingAccountID: Number(settlementForm.balancingAccountID),
      amount:             Number(settlementForm.amount),
      reference:          settlementForm.reference || "",
      paymentType:        Number(settlementForm.paymentType),
    };
    console.log("📋 [PRDeals] POST PurchaseSettlementCreate →", payload);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.PROPERTY.PURCHASE_SETTLEMENT_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setSettlementResult(json);
      if (json.status === "Ok") {
        setSettlementModalOpen(false);
        handleDealSelect({ data: selectedDeal });
      }
    } catch (e) {
      console.error("❌ [PRDeals] PurchaseSettlementCreate error:", e);
      setSettlementResult({ status: "Error", message: e.message });
    }
    finally { setSettlementSaving(false); }
  };

  const handleConfirmSettlement = async () => {
    if (!selectedSettlement) return alert("Select a settlement first.");
    // TODO: wire to settlement confirm endpoint
  };

  const handleRejectSettlement = async () => {
    if (!selectedSettlement) return alert("Select a settlement first.");
    // TODO: wire to settlement reject endpoint
  };

  /* ════════ context menu actions ════════ */
  const handleSetConfirmStatus = async (status) => {
    if (!selectedDeal) return alert("Select a deal first.");
    const id  = selectedDeal.id ?? selectedDeal.iD ?? selectedDeal.ID;
    const url = getApiUrl(API_CONFIG.PROPERTY.SET_PURCHASE_CONFIRM_STATUS);
    console.log(`📋 [PRDeals] POST SetPropertyPurchaseConfirmStatus → id=${id} status=${status}`);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purchaseID: id, status }),
      });
      const json = await res.json();
      if (json.status !== "Ok") return alert(json.message || "Failed");
      console.log("✅ [PRDeals] ConfirmStatus updated");
      loadDeals();
    } catch (e) {
      console.error("❌ [PRDeals] ConfirmStatus error:", e);
      alert(e.message);
    }
  };

  const handleConfirmDeal = () => handleSetConfirmStatus(true);
  const handleRejectDeal  = () => handleSetConfirmStatus(false);

  const handleCreateUnitDeals = () => {
    if (!selectedDeal) return alert("Select a deal first.");
    // TODO: wire to unit deals creation
  };

  const handleContextMenuPreparing = (e) => {
    if (e.target !== "content") return;
    e.items = [
      { text: "New",               onItemClick: () => setModalOpen(true) },
      { text: "Create Unit Deals", onItemClick: handleCreateUnitDeals,    disabled: !selectedDeal },
      { text: "Confirm",           onItemClick: handleConfirmDeal,         disabled: !selectedDeal },
      { text: "Reject",            onItemClick: handleRejectDeal,          disabled: !selectedDeal },
    ];
  };

  const closeModal = () => {
    setModalOpen(false);
    setForm(EMPTY_FORM);
    setPropSearch(""); setProperties([]);
    setSelectedProp(null); setPropDetail(null); setBanks([]);
    setSaveResult(null);
  };

  const d = selectedDeal;

  /* ════════ render ════════ */
  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>

        {/* ══ LEFT: deals grid ══ */}
        <div className="left-pane-grid">
          <LoadPanel
            visible={dealsLoading}
            message="Loading deals…"
            showIndicator showPane shading
            shadingColor="rgba(0,0,0,0.4)"
          />
          <DataGrid
            dataSource={deals}
            keyExpr="id"
            allowColumnResizing
            allowColumnReordering
            hoverStateEnabled
            rowAlternationEnabled
            onRowClick={handleDealSelect}
            onContextMenuPreparing={handleContextMenuPreparing}
            onExporting={exportGrid}
            noDataText={dealsLoading ? "Loading…" : "No deals"}
            height="100%"
          >
            <GroupPanel visible />
            <Grouping autoExpandAll={false} />
            <FilterRow visible />
            <SearchPanel visible />
            <Selection mode="single" />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Export enabled formats={exportFormats} />

            <Toolbar>
              <Item location="before">
                <Button icon="plus"    hint="New Deal" onClick={() => setModalOpen(true)} className="add-button" />
              </Item>
              <Item location="before">
                <Button icon="refresh" hint="Refresh"  onClick={loadDeals}               className="refresh-button" />
              </Item>
              <Item name="groupPanel" />
              <Item name="searchPanel" />
              <Item name="exportButton" />
            </Toolbar>

            <Column dataField="propertyName"        caption="Property"      minWidth={180} />
            <Column dataField="dealTypeName"        caption="Type"          width={90} />
            <Column dataField="valueDate"           caption="Value Date"    dataType="date" width={100} />
            <Column dataField="amount"              caption="Amount"        dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
            <Column dataField="dealAmount"          caption="Deal Amount"   dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={120} />
            <Column dataField="balance"             caption="Balance"       dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={110} />
            <Column dataField="totalCharges"        caption="Total Charges" dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={110} />
            <Column dataField="conveyor"            caption="Conveyor"      width={140} />
            <Column dataField="confirmed"           caption="Confirmed"     dataType="boolean" width={85} />
            <Column dataField="settled"             caption="Settled"       dataType="boolean" width={75} />
            <Column dataField="settlementConfirmed" caption="Sett. Conf."   dataType="boolean" width={85} />
            <Column dataField="userName"            caption="User"          width={110} />

            <Summary>
              <TotalItem column="amount"     summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
              <TotalItem column="dealAmount" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
            </Summary>

            <MasterDetail
              enabled={true}
              render={(detailData) => <DetailSection data={detailData} />}
            />
          </DataGrid>
        </div>

        {/* ══ RIGHT: tab panel ══ */}
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Deal Details</Tab>
              <Tab>Deal Settlements</Tab>
              <Tab>View Options</Tab>
            </TabList>

            {/* ── Tab 1: Deal Details ── */}
            <TabPanel>
              <OrderDetailsTexts2
                name="Property Name" value={d?.propertyName || "—"}
              />
              <OrderDetailsTexts2
                name="Type"        value={d?.dealTypeName || "—"}
                name2="Value Date" value2={d?.valueDate ? new Date(d.valueDate).toLocaleDateString() : "—"}
              />
              <OrderDetailsTexts2
                name="Creation Date" value={d?.creationDate ? new Date(d.creationDate).toLocaleDateString() : "—"}
              />
              <OrderDetailsTexts2
                name="Amount"      value={fmt2(d?.amount)}
                name2="Commission" value2={fmt2(d?.commission)}
              />
              <OrderDetailsTexts2
                name="VAT"            value={fmt2(d?.vat)}
                name2="Transfer Fees" value2={fmt2(d?.transferFees)}
              />
              <OrderDetailsTexts2
                name="Other Fees"        value={fmt2(d?.otherFees)}
                name2="Registration Fees" value2={fmt2(d?.registrationFee)}
              />
              <OrderDetailsTexts2
                name="Total Charges" value={fmt2(d?.totalCharges)}
                name2="Deal Amount"  value2={fmt2(d?.dealAmount)}
              />
              <OrderDetailsTexts2
                name="Balance" value={fmt2(d?.balance)}
              />
              <OrderDetailsTexts2
                name="Conveyor" value={d?.conveyor || "—"}
              />
              <OrderDetailsTexts2
                name="Balancing Account" value={d?.balancingAccountNo || "—"}
              />
              <InLineCheckFieldsFields
                name="Confirmed"        checked={d?.confirmed          || false}
                name2="Rejected"        checked2={d?.rejected          || false}
              />
              <InLineCheckFieldsFields
                name="Settled"          checked={d?.settled            || false}
                name2="Sett. Confirmed" checked2={d?.settlementConfirmed || false}
              />
            </TabPanel>

            {/* ── Tab 2: Deal Settlements ── */}
            <TabPanel>
               <div className="w-210 ">
<div style={{ height: "calc(100vh - 260px)", position: "relative",marginLeft:"7px",marginTop:"4px" }}>
                <LoadPanel
                  visible={settlementsLoading}
                  message="Loading settlements…"
                  showIndicator showPane shading
                  shadingColor="rgba(0,0,0,0.3)"
                />
                <DataGrid
                  dataSource={settlements}
                  showBorders
                  rowAlternationEnabled
                  hoverStateEnabled
                  onRowClick={(e) => setSelectedSettlement(e.data)}
                  noDataText={
                    settlementsLoading ? "Loading…"
                    : d ? "No settlements for this deal."
                    : "Select a deal to view settlements."
                  }
                  height="100%"
                >
                  <Selection mode="single" />
                  <FilterRow visible />
                  <SearchPanel visible />
                  <Toolbar>
                    <Item location="before">
                      <Button icon="plus"  hint="New Settlement"        onClick={handleNewSettlement}     className="add-button" />
                    </Item>
                    <Item location="before">
                      <Button icon="check" hint="Confirm Settlement"    onClick={handleConfirmSettlement} disabled={!selectedSettlement} />
                    </Item>
                    <Item location="before">
                      <Button icon="close" hint="Reject Settlement"     onClick={handleRejectSettlement}  disabled={!selectedSettlement} />
                    </Item>
                    <Item name="searchPanel" />
                  </Toolbar>
                  <Scrolling mode="virtual" />
                  <Paging enabled={false} />
                  <Column dataField="valueDate"          caption="Value Date"     dataType="date"   width={110} />
                  <Column dataField="accountID"          caption="Account"        width={110} />
                  <Column dataField="balancingAccountID" caption="Balancing A/C"  width={130} />
                  <Column dataField="amount"             caption="Amount"         dataType="number" format={{ type: "fixedPoint", precision: 2 }} width={130} />
                  <Column dataField="reference"          caption="Reference"      width={160} />
                  <Column dataField="confirmed"          caption="Confirmed"      dataType="boolean" width={85} />
                  <Column dataField="confirmedDate"      caption="Confirmed Date" dataType="date"   width={120} />
                  <Column dataField="rejected"           caption="Rejected"       dataType="boolean" width={75} />
                  <Column dataField="creationDate"       caption="Created"        dataType="date"   width={100} />
                  <Summary>
                    <TotalItem column="amount" summaryType="sum" valueFormat={{ type: "fixedPoint", precision: 2 }} displayFormat="Total: {0}" />
                  </Summary>
                </DataGrid>
              </div>
               </div>
              
            </TabPanel>

            {/* ── Tab 3: View Options ── */}
            <TabPanel>
              <InLineCheckFieldsFields
                name="Show Confirmed Deals"
                checked={showConfirmed}
                onCheckedChange={setShowConfirmed}
                name2="Show Settled Deals"
                checked2={showSettled}
                onCheckedChange2={setShowSettled}
              />
              <div className="ml-48 mt-3 w-3xs">
                <InLineDatePickerFields name="From Date" value={fromDate} onDateChange={setFromDate} />
              </div>
              <div className="ml-48 mt-2 w-3xs">
                <InLineDatePickerFields name="To Date"   value={toDate}   onDateChange={setToDate} />
              </div>
              <div className="ml-40">
                <CheckBoxFields name="Apply Filters" checked={showFilter} onCheckedChange={setShowFilter} />
              </div>
            </TabPanel>
          </Tabs>
        </div>
      </SplitPane>

      {/* ═══════════════════════════════════════════════════
          MODAL — New Property Deal
      ═══════════════════════════════════════════════════ */}
      <Modal
        isOpen={modalOpen}
        onRequestClose={closeModal}
        style={MODAL_STYLE}
        contentLabel="Property Deal"
        ariaHideApp={false}
      >
        {/* title bar */}
        <div style={{ background: "#374151", color: "#fff", padding: "10px 16px", fontWeight: 700, fontSize: 14 }}>
          Property Deal
        </div>

        <div style={{ padding: "14px 16px" }}>

          {/* ─── Property Details ─── */}
          <div className="card-divider">Property Details</div>

          <div style={{ display: "flex", gap: 8, marginTop: 10, marginBottom: 6 }}>
            <input
              value={propSearch}
              onChange={e => setPropSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && searchProperties()}
              placeholder="Search property name…"
              style={{ flex: 1, padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }}
            />
            <button onClick={searchProperties}
              style={{ padding: "4px 12px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, fontSize: 12, cursor: "pointer" }}>
              🔍
            </button>
          </div>

          {/* property search results list */}
          {properties.length > 0 && !selectedProp && (
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 4, maxHeight: 120, overflowY: "auto", marginBottom: 8 }}>
              {properties.map(p => (
                <div key={p.iD ?? p.id ?? p.ID} onClick={() => selectProperty(p)}
                  style={{ padding: "5px 8px", fontSize: 12, cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f0f9ff"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span style={{ fontWeight: 600 }}>{p.name}</span>
                  <span style={{ color: "#94a3b8", marginLeft: 8, fontSize: 11 }}>{p.propertyTypeName}</span>
                </div>
              ))}
            </div>
          )}

          {/* selected property details */}
          {propDetail && (
            <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 160px 1fr", gap: "4px 12px", fontSize: 12, padding: "8px 0 10px" }}>
              <span style={{ color: "#6b7280" }}>Name</span>
              <span style={{ fontWeight: 600 }}>{propDetail.name}</span>
              <span style={{ color: "#6b7280" }}>Available Units</span>
              <span style={{ fontWeight: 600 }}>{propDetail.unallocatedUnits?.toFixed(2) ?? "—"}</span>

              <span style={{ color: "#6b7280" }}>Description</span>
              <span>{propDetail.description ?? "—"}</span>
              <span style={{ color: "#6b7280" }}>Unit Price</span>
              <span style={{ fontWeight: 600 }}>{fmt2(propDetail.currentUnitPrice)}</span>

              <span style={{ color: "#6b7280" }}>Property Type</span>
              <span>{propDetail.propertyTypeName ?? "—"}</span>
              <span style={{ color: "#6b7280" }}>Property Sector</span>
              <span>{propDetail.propertySectorName ?? "—"}</span>

              <span style={{ color: "#6b7280" }}>Property Manager</span>
              <span>{propDetail.propertyManager ?? "—"}</span>
              <span style={{ color: "#6b7280" }}>Active</span>
              <span>{propDetail.active ? "✓" : "—"}</span>
            </div>
          )}

          {/* ─── Allocation Details ─── */}
          <div className="card-divider" style={{ marginTop: 8 }}>Allocation Details</div>

          <div style={{ display: "flex", gap: 20, marginTop: 12 }}>

            {/* left: form inputs */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>

              {[
                { label: "Account ID", key: "accountID", type: "number" },
              ].map(({ label, key, type }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>{label}</label>
                  <input type={type} value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
                </div>
              ))}

              {/* Type dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Type</label>
                <select value={form.dealType}
                  onChange={e => setForm(f => ({ ...f, dealType: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }}>
                  {dealTypes.map(dt => <option key={dt.type} value={dt.type}>{dt.name}</option>)}
                </select>
              </div>

              {/* Value Date */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Value Date</label>
                <input type="date" value={form.valueDate}
                  onChange={e => setForm(f => ({ ...f, valueDate: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
              </div>

              {/* Amount */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Amount</label>
                <input type="number" value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
              </div>

              {/* Capital Gains Tax + Apply as Rate */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Capital Gains Tax</label>
                <input type="number" value={form.capitalGainsTax}
                  onChange={e => setForm(f => ({ ...f, capitalGainsTax: e.target.value }))}
                  style={{ width: 90, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
                <label style={{ fontSize: 12, display: "flex", gap: 4, alignItems: "center", cursor: "pointer" }}>
                  <input type="checkbox" checked={form.applyCapGainsAsRate}
                    onChange={e => setForm(f => ({ ...f, applyCapGainsAsRate: e.target.checked }))} />
                  Apply as Rate
                </label>
              </div>

              {/* Commission + Apply as Rate */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Commission</label>
                <input type="number" value={form.commission}
                  onChange={e => setForm(f => ({ ...f, commission: e.target.value }))}
                  style={{ width: 90, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
                <label style={{ fontSize: 12, display: "flex", gap: 4, alignItems: "center", cursor: "pointer" }}>
                  <input type="checkbox" checked={form.applyCommissionAsRate}
                    onChange={e => setForm(f => ({ ...f, applyCommissionAsRate: e.target.checked }))} />
                  Apply as Rate
                </label>
              </div>

              {/* Other Fees */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Other Fees</label>
                <input type="number" value={form.otherFees}
                  onChange={e => setForm(f => ({ ...f, otherFees: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
              </div>

              {/* Interest Payable */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Interest Payable</label>
                <input type="number" value={form.interestPayable}
                  onChange={e => setForm(f => ({ ...f, interestPayable: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
              </div>

              {/* Registration Fee */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Registration Fee</label>
                <input type="number" value={form.registrationFee}
                  onChange={e => setForm(f => ({ ...f, registrationFee: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
              </div>

              {/* Conveyor dropdown */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label style={{ width: 140, fontSize: 12, color: "#6b7280", flexShrink: 0 }}>Conveyor</label>
                <select value={form.conveyorAccountID}
                  onChange={e => setForm(f => ({ ...f, conveyorAccountID: e.target.value }))}
                  style={{ flex: 1, padding: "3px 6px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }}>
                  <option value="">— None —</option>
                  {conveyors.map(c => <option key={c.accountID} value={c.accountID}>{c.name}</option>)}
                </select>
              </div>

              {/* Bank account chips → balancing account */}
              {banks.length > 0 && (
                <div style={{ marginTop: 2 }}>
                  <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>Balancing Account — click to select:</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {banks.map(b => {
                      const bid    = b.iD ?? b.id ?? b.ID;
                      const active = String(form.balancingAccountID) === String(bid);
                      return (
                        <div key={bid} onClick={() => setForm(f => ({ ...f, balancingAccountID: bid }))}
                          style={{ padding: "3px 10px", fontSize: 11, borderRadius: 12, cursor: "pointer",
                            border: `1px solid ${active ? "#2563eb" : "#d1d5db"}`,
                            background: active ? "#dbeafe" : "#f9fafb",
                            color: active ? "#1d4ed8" : "#374151" }}>
                          {b.bankName} · {b.accountNo} · {b.currCode}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* right: live calculation panel */}
            <div style={{ width: 210, border: "1px solid #e2e8f0", borderRadius: 4, padding: "10px 14px",
              background: "#f8fafc", fontSize: 12, flexShrink: 0, alignSelf: "flex-start" }}>
              {[
                ["Amount",          calc.amt,     false],
                ["Capital Gains Tax", calc.cgt,   false],
                ["Commission",      calc.com,      false],
                ["Other Fees",      calc.oth,      false],
                ["Total Charges",   calc.total,    true],
                ["Deal Amount",     calc.dealAmt,  true],
              ].map(([label, val, bold]) => (
                <div key={label} style={{
                  display: "flex", justifyContent: "space-between", marginBottom: 6,
                  ...(bold ? { fontWeight: 700, borderTop: "1px solid #e2e8f0", paddingTop: 6 } : {}),
                }}>
                  <span style={{ color: "#6b7280" }}>{label}</span>
                  <span>{fmt2(val)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* save result feedback */}
          {saveResult && (
            <div style={{ marginTop: 10, padding: "6px 12px", borderRadius: 4, fontSize: 12,
              background: saveResult.status === "Ok" ? "#d1fae5" : "#fee2e2",
              color:      saveResult.status === "Ok" ? "#065f46" : "#991b1b" }}>
              {saveResult.status === "Ok" ? "Deal created successfully." : saveResult.message}
            </div>
          )}

          {/* footer buttons */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8,
            marginTop: 16, paddingTop: 12, borderTop: "1px solid #e5e7eb" }}>
            <button onClick={handleSaveDeal} disabled={saving || !selectedProp}
              style={{ padding: "6px 22px", fontSize: 13, background: "#2563eb", color: "#fff",
                border: "none", borderRadius: 4,
                cursor: saving || !selectedProp ? "not-allowed" : "pointer",
                opacity: saving || !selectedProp ? 0.7 : 1 }}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button onClick={closeModal}
              style={{ padding: "6px 22px", fontSize: 13, background: "#6b7280", color: "#fff",
                border: "none", borderRadius: 4, cursor: "pointer" }}>
              Cancel
            </button>
          </div>

        </div>
      </Modal>

      {/* ── Settlement Create Modal ── */}
      <Modal
        isOpen={settlementModalOpen}
        onRequestClose={() => setSettlementModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaMoneyCheck /> New Settlement — {selectedDeal?.propertyName ?? "Deal"}
          </h2>
          <button className="modal-close-btn" onClick={() => setSettlementModalOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          <div className="card-divider2">Settlement Details</div>
          <div className="flex flex-col gap-1.5 mb-4">
            <InLineDatePickerFields
              name="Value Date"
              value={settlementForm.valueDate}
              onDateChange={(d) => setSettlementForm(f => ({ ...f, valueDate: d ? d.toISOString().split("T")[0] : "" }))}
            />
            <InLineOrderDetailsDropdown
              name="Payment Type"
              value={settlementForm.paymentType}
              options={paymentTypes.map(pt => ({ label: pt.name ?? pt.Name, value: pt.id ?? pt.ID }))}
              onSelect={(v) => setSettlementForm(f => ({ ...f, paymentType: v }))}
            />
            <InLineOrderDetailsFields
              name="Amount"
              type="number"
              value={settlementForm.amount}
              onInput={(e) => setSettlementForm(f => ({ ...f, amount: e.target.value }))}
            />
            <InLineOrderDetailsFields
              name="Reference"
              value={settlementForm.reference}
              onInput={(e) => setSettlementForm(f => ({ ...f, reference: e.target.value }))}
            />
            <InLineOrderDetailsDropdown
              name="Balancing Account"
              value={settlementForm.balancingAccountID}
              options={settlementBanks.map(b => ({ label: `${b.accountNo ?? b.AccountNo} — ${b.currCode ?? b.CurrCode}`, value: b.id ?? b.ID }))}
              onSelect={(v) => setSettlementForm(f => ({ ...f, balancingAccountID: v }))}
            />
          </div>

          {settlementResult && (
            <div className={`px-3 py-2 rounded text-xs mb-3 ${settlementResult.status === "Ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
              {settlementResult.status === "Ok" ? "Settlement created successfully." : settlementResult.message}
            </div>
          )}

          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => setSettlementModalOpen(false)}
              disabled={settlementSaving}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={settlementSaving}
              onClick={handleSaveSettlement}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {settlementSaving ? "Saving…" : "Save"}
            </ShadcnButton>
          </div>

        </div>
      </Modal>
    </div>
  );
}
