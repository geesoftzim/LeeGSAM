import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  TreeList,
  Column,
  ColumnChooser,
  ColumnFixing,
  FilterRow,
  SearchPanel,
  Selection,
  Toolbar,
  Item,
} from "devextreme-react/tree-list";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import Modal from "react-modal";
import { Button as ShadcnButton } from "@/components/ui/button";
import ContextMenu from "devextreme-react/context-menu";
import { FaClipboardCheck, FaClipboardList, FaFileAlt, FaTimes, FaBan, FaSave } from "react-icons/fa";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import { X } from "lucide-react";
import { useSelector } from "react-redux";
import InLineOrderDetailsDropdown from "@/components/orders/InLineOrderDetailsDropdown";
import InLineOrderDetailsFields from "@/components/orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "@/components/orders/InLineDatePickerFields";


const exportFormats = ["xlsx", "pdf"];

const today = new Date().toISOString().split("T")[0];

const ORDER_ITEM_STATUS = {
  PLACED: 1,
  CLOSED: 5,
};

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Order Batch");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "OrderBatch.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("OrderBatch.pdf");
    });
  }
}

const labelStyle = {
  width: "112px",
  textAlign: "right",
  paddingRight: "8px",
  color: "#555",
  flexShrink: 0,
  fontSize: "12px",
};

const inputStyle = {
  height: "22px",
  fontSize: "12px",
  border: "1px solid #aaa",
  padding: "0 4px",
  boxSizing: "border-box",
  width: "180px",
};

const rowStyle = {
  display: "flex",
  alignItems: "center",
  marginBottom: "4px",
};

function IndexesItemGrid({ selectedOrderId, parentRow }) {
  const [apiData, setApiData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const dataGridRef = useRef(null);
  const contextMenuRef = useRef(null);

  // Selection
  const [selectedRow, setSelectedRow] = useState(null);
  const editingRowRef = useRef(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteIndexValue = async () => {
    if (!selectedRow?.iD2) return;
    setIsDeleting(true);
    try {
      const response = await axios.post(getApiUrl(API_CONFIG.COUNTERS.DELETE_EQ_INDEX_VALUE), { id: selectedRow.iD2 });
      if (response.data?.status === "Ok" || response.status === 200) {
        setIsDeleteModalOpen(false);
        setSelectedRow(null);
        await refetchGridData();
      } else {
        alert(response.data?.message || "Delete failed.");
      }
    } catch (err) {
      console.error("❌ Error deleting index value:", err);
      alert(err.response?.data?.message || err.message || "Delete failed.");
    } finally {
      setIsDeleting(false);
    }
  };
  const [formValueDate, setFormValueDate] = useState(today);
  const [formExpiryDate, setFormExpiryDate] = useState(today);
  const [isNoneExpiry, setIsNoneExpiry] = useState(false);
  const [formCounter, setFormCounter] = useState("");
  const [formQuantity, setFormQuantity] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formPriceLimit, setFormPriceLimit] = useState("");
  const [formDate, setFormDate] = useState(today);
  const [formValue, setFormValue] = useState("");

  // Confirm modal state
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmItemDetails, setConfirmItemDetails] = useState(null);
  const [confirmDate, setConfirmDate] = useState(today);
  const [confirmedQuantity, setConfirmedQuantity] = useState("");
  const [confirmedPrice, setConfirmedPrice] = useState("");
  const [confirmedBy, setConfirmedBy] = useState("");
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  // Counter dropdown data
  const [counterRawData, setCounterRawData] = useState([]);

  useEffect(() => {
    const fetchCounters = async () => {
      try {
        const response = await fetch(getApiUrl(API_CONFIG.PARAMS.PARAMS_COUNTER), {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        if (!response.ok) return;
        const data = await response.json();
        const arr = Array.isArray(data) ? data : data?.data || [];
        setCounterRawData(arr);
      } catch (err) {
        console.error("❌ Error fetching counters:", err);
      }
    };
    fetchCounters();
  }, []);

  const bnCounterOptions = useMemo(
    () =>
      counterRawData
        .filter((item) => !parentRow?.currencyID || item.currencyID === Number(parentRow.currencyID))
        .map((item) => ({
          label: item.shortName || item.name || `Counter ${item.id}`,
          value: item.id?.toString() ?? "",
        })),
    [counterRawData, parentRow?.currencyID]
  );

  const refetchGridData = useCallback(async () => {
    if (!selectedOrderId) {
      setApiData([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.COUNTERS.EQ_INDEX_VALUE_DETAILS),
        { indexID: selectedOrderId, filter: true }
      );
      const rows = response.data?.data ?? response.data ?? [];
      setApiData(Array.isArray(rows) ? rows : []);
    } catch (error) {
      console.error("❌ Error fetching index value details:", error);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedOrderId]);

  useEffect(() => {
    refetchGridData();
  }, [refetchGridData]);

  const toDateInputValue = (val) => {
    if (!val) return new Date().toISOString().split("T")[0];
    const d = new Date(val);
    if (isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
    return d.toISOString().split("T")[0];
  };

  const handleOpenModal = () => {
    setIsEditMode(false);
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormValue("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = () => {
    if (!selectedRow) return;
    editingRowRef.current = selectedRow;
    setIsEditMode(true);
    setFormDate(toDateInputValue(selectedRow.date));
    setFormValue(selectedRow.value?.toString() ?? "");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    editingRowRef.current = null;
  };

  const handleSetClosed = useCallback(async (rowData, closed) => {
    try {
      await axios.post(getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_ITEM_SET_CLOSED), {
        id: rowData.id,
        closed,
      });
      await refetchGridData();
    } catch (error) {
      console.error("❌ Error setting closed status:", error);
    }
  }, [refetchGridData]);

  const handleOpenConfirmModal = useCallback(async (rowData) => {
    setIsConfirmLoading(true);
    setConfirmItemDetails(null);
    setConfirmDate(today);
    setConfirmedQuantity("");
    setConfirmedPrice("");
    setConfirmedBy("");
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_ITEM_VIEW),
        { orderItemID: rowData.id }
      );
      const detail = (response.data?.data ?? response.data ?? [])[0] ?? null;
      setConfirmItemDetails(detail);
      setIsConfirmModalOpen(true);
    } catch (error) {
      console.error("❌ Error fetching order item details:", error);
    } finally {
      setIsConfirmLoading(false);
    }
  }, []);

  const handleConfirmSave = useCallback(async () => {
    if (!confirmItemDetails) return;
    setIsConfirmLoading(true);
    try {
      const payload = {
        orderItemID: confirmItemDetails.itemID,
        confirmedBy,
        confirmedDate: confirmDate ? new Date(confirmDate).toISOString() : new Date().toISOString(),
        confirmedQuantity: parseFloat(confirmedQuantity) || 0,
        confirmedPrice: parseFloat(confirmedPrice) || 0,
      };

      console.log("📤 Confirm Order Item payload:", payload);
      console.log("📤 Confirm Order Item payload:", confirmItemDetails);
      const response = await axios.post(getApiUrl(API_CONFIG.EQUITIES.EQ_CONFIRM_ORDER_ITEM), payload);
      if (response.data?.status === "Ok" || response.status === 200) {
        setIsConfirmModalOpen(false);
        await refetchGridData();
      } else {
        alert(response.data?.message || "Failed to confirm order item.");
      }
    } catch (err) {
      console.error("❌ Error confirming order item:", err);
      alert("An error occurred while confirming the order item.");
    } finally {
      setIsConfirmLoading(false);
    }
  }, [confirmItemDetails, confirmedBy, confirmDate, confirmedQuantity, confirmedPrice, refetchGridData]);

  const [isUnConfirmModalOpen, setIsUnConfirmModalOpen] = useState(false);
  const [unConfirmRow, setUnConfirmRow] = useState(null);
  const [isUnConfirmLoading, setIsUnConfirmLoading] = useState(false);

  const handleOpenUnConfirmModal = useCallback((rowData) => {
    setUnConfirmRow(rowData);
    setIsUnConfirmModalOpen(true);
  }, []);

  const handleUnConfirmSave = useCallback(async () => {
    if (!unConfirmRow) return;
    setIsUnConfirmLoading(true);
    try {
      const response = await axios.post(getApiUrl(API_CONFIG.EQUITIES.EQ_UNCONFIRM_ORDER_ITEM), {
        orderItemID: unConfirmRow.id,
      });
      if (response.data?.status === "Ok" || response.status === 200) {
        setIsUnConfirmModalOpen(false);
        setUnConfirmRow(null);
        await refetchGridData();
      } else {
        alert(response.data?.message || "Failed to un-confirm order item.");
      }
    } catch (err) {
      console.error("❌ Error un-confirming order item:", err);
      alert("An error occurred while un-confirming the order item.");
    } finally {
      setIsUnConfirmLoading(false);
    }
  }, [unConfirmRow, refetchGridData]);

  const handleDeleteItem = useCallback(async (rowData) => {
    try {
      await axios.post(getApiUrl(API_CONFIG.EQUITIES.EQ_EXTERNAL_ORDER_ITEMS_DELETE), {
        id: rowData.id,
      });
      await refetchGridData();
    } catch (error) {
      console.error("❌ Error deleting order item:", error);
    }
  }, [refetchGridData]);

  // ── Brokers Note Modal ──────────────────────────────────────────────────
  const [isBrokersNoteModalOpen, setIsBrokersNoteModalOpen] = useState(false);
  const [brokersNoteRow, setBrokersNoteRow] = useState(null);
  const [bnSelectedOtherAssetType, setBnSelectedOtherAssetType] = useState("");
  const [bnSelectedCurrency, setBnSelectedCurrency] = useState(null);
  const [bnSelectedBroker, setBnSelectedBroker] = useState(null);
  const [bnSelectedCustodialGroup, setBnSelectedCustodialGroup] = useState(null);
  const [bnSelectedExternalOrderType, setBnSelectedExternalOrderType] = useState(null);
  const [bnOrderQuantity, setBnOrderQuantity] = useState("");
  const [bnPriceLimit, setBnPriceLimit] = useState("");
  const [bnValueDate, setBnValueDate] = useState(new Date());
  const [bnBrokersCommission, setBnBrokersCommission] = useState("");
  const [bnBrokersNoteNo, setBnBrokersNoteNo] = useState("");
  const [bnNoteQuantity, setBnNoteQuantity] = useState("");
  const [bnNotePrice, setBnNotePrice] = useState("");
  const [bnNoteOtherFees, setBnNoteOtherFees] = useState("");
  const [bnBookOver, setBnBookOver] = useState(false);
  const [bnRequiresScrip, setBnRequiresScrip] = useState(false);
  const [bnBrokersFees, setBnBrokersFees] = useState(true);
  const [bnTaxCharge, setBnTaxCharge] = useState(true);
  const [bnStampDuty, setBnStampDuty] = useState(true);
  const [bnVatCharge, setBnVatCharge] = useState(false);
  const [bnTransactionCharge, setBnTransactionCharge] = useState(false);
  const [bnSecuritiesCommissionLevy, setBnSecuritiesCommissionLevy] = useState(false);
  const [bnInvestorProtectionLevy, setBnInvestorProtectionLevy] = useState(false);
  const [bnZseLevy, setBnZseLevy] = useState(false);
  const [bnCsdLevy, setBnCsdLevy] = useState(false);
  const [bnStockExchangeCommission, setBnStockExchangeCommission] = useState(false);
  const [bnSecuritiesExchangeCommission, setBnSecuritiesExchangeCommission] = useState(false);
  const [bnNmi, setBnNmi] = useState(false);
  const [bnCalculationData, setBnCalculationData] = useState(null);
  const [bnIsCalculating, setBnIsCalculating] = useState(false);
  const [bnIsCreateSaving, setBnIsCreateSaving] = useState(false);
  const [brokersRawData, setBrokersRawData] = useState([]);

  const clientParamsState = useSelector((state) => state.clientparams);
  const currencyRawData = clientParamsState?.data?.Currency || [];
  const custodialGroupRawData = clientParamsState?.data?.CustodialGroup || [];
  const externalOrderTypeRawData = clientParamsState?.data?.ExternalOrderType || [];

  const bnCurrencyOptions = useMemo(
    () => currencyRawData.map((item) => ({ label: item.reason, value: item.id })),
    [currencyRawData]
  );
  const bnCustodialGroupOptions = useMemo(
    () => custodialGroupRawData.map((item) => ({ label: item.name, value: item.id })),
    [custodialGroupRawData]
  );
  const bnExternalOrderTypeOptions = useMemo(
    () => externalOrderTypeRawData.map((item) => ({ label: item.name, value: item.type })),
    [externalOrderTypeRawData]
  );
  const brokersOptions = useMemo(
    () => brokersRawData.map((item) => ({
      label: item.shortName || item.name || `Broker ${item.id}`,
      value: item.id.toString(),
    })),
    [brokersRawData]
  );

  const selectedBrokerObj = useMemo(
    () => brokersRawData.find((b) => b.id === Number(bnSelectedBroker)) ?? null,
    [brokersRawData, bnSelectedBroker]
  );

  const brokerCommissionDisplay = selectedBrokerObj
    ? (selectedBrokerObj.commission ?? selectedBrokerObj.commissionRate ?? selectedBrokerObj.commissionPercentage ?? null)
    : null;

  const formatCurrency = (value) => {
    if (!value && value !== 0) return "0.00";
    return Number(value).toFixed(2);
  };

  useEffect(() => {
    const fetchBrokers = async () => {
      try {
        const response = await fetch(getApiUrl(API_CONFIG.EQUITIES.STOCK_BROKERS), {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        if (!response.ok) return;
        const data = await response.json();
        setBrokersRawData(Array.isArray(data) ? data : data?.data || []);
      } catch (err) {
        console.error("❌ Error fetching brokers:", err);
      }
    };
    fetchBrokers();
  }, []);

  useEffect(() => {
    const qty = parseFloat(bnNoteQuantity);
    const price = parseFloat(bnNotePrice);
    if (!qty || !price || isNaN(qty) || isNaN(price)) return;
    const timer = setTimeout(async () => {
      setBnIsCalculating(true);
      try {
        const payload = {
          brokerID: Number(bnSelectedBroker) || 0,
          itemType: Number(bnSelectedExternalOrderType) || 0,
          subTotal: 0,
          quantity: qty,
          price: price,
          brokerCommission: parseFloat(bnBrokersCommission) || 0,
          bookOver: bnBookOver,
          noTax: !bnTaxCharge,
          noStampDuty:!bnStampDuty,
          noBrokerFees: !bnBrokersFees,
          noCharge: false,
          otherFees: parseFloat(bnNoteOtherFees) || 0,
          applyAsDealTotal: false,
          currencyID: Number(bnSelectedCurrency) || 0,
        };
        console.log("**********************");
        console.log(payload);
        console.log("**********************");
        const res = await fetch(getApiUrl("/api/EquitiesBrokers/BatchCalculate"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json();
        if (result.status === "Ok" && result.data?.[0]) {
          setBnCalculationData(result.data[0]);
        }
      } catch (err) {
        console.error("❌ BatchCalculate error:", err);
      } finally {
        setBnIsCalculating(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [bnNoteQuantity, bnNotePrice, bnBrokersCommission, bnBookOver, bnTaxCharge, bnBrokersFees, bnStampDuty, bnNoteOtherFees, bnSelectedBroker, bnSelectedExternalOrderType, bnSelectedCurrency]);

  const handleOpenBrokersNoteModal = useCallback((rowData) => {
    setBrokersNoteRow(rowData);
    setBnSelectedOtherAssetType(rowData.counterID ? rowData.counterID.toString() : "");
    setBnSelectedCurrency(parentRow?.currencyID ? Number(parentRow.currencyID) : null);
    const brokerObj = brokersRawData.find((b) => b.id === Number(rowData.brokerID)) ?? null;
    setBnSelectedBroker(rowData.brokerID ? rowData.brokerID : null);
    setBnSelectedCustodialGroup(parentRow?.custodialGroup ? Number(parentRow.custodialGroup) : null);
    setBnSelectedExternalOrderType(rowData.orderType ? rowData.orderType : null);
    setBnOrderQuantity(rowData.quantity?.toString() ?? "");
    setBnPriceLimit(rowData.pricelimit?.toString() ?? "");
    setBnValueDate(rowData.valueDate ? new Date(rowData.valueDate) : new Date());
    const initCommission = brokerObj?.commission ?? brokerObj?.commissionRate ?? brokerObj?.commissionPercentage ?? "";
    setBnBrokersCommission(initCommission !== "" ? initCommission.toString() : "");
    setBnBrokersNoteNo("");
    setBnNoteQuantity(rowData.quantity?.toString() ?? "");
    setBnNotePrice(rowData.amount?.toString() ?? "");
    setBnNoteOtherFees("");
    setBnBookOver(false);
    setBnRequiresScrip(false);
    setBnBrokersFees(true);
    setBnTaxCharge(true);
    setBnStampDuty(true);
    setBnVatCharge(false);
    setBnTransactionCharge(false);
    setBnSecuritiesCommissionLevy(false);
    setBnInvestorProtectionLevy(false);
    setBnZseLevy(false);
    setBnCsdLevy(false);
    setBnStockExchangeCommission(false);
    setBnSecuritiesExchangeCommission(false);
    setBnNmi(false);
    setBnCalculationData(null);
    setIsBrokersNoteModalOpen(true);
  }, [parentRow, brokersRawData]);

  const handleBrokersNoteCreate = useCallback(async () => {
    if (!bnCalculationData) return;
    setBnIsCreateSaving(true);
    try {
      const payload = {
        orderItemID: Number(brokersNoteRow?.id) || 0,
        batchType: Number(bnSelectedExternalOrderType) || 0,
        brokerID: Number(bnSelectedBroker) || 0,
        accountID: Number(parentRow?.accountID) || 0,
        batchNo: bnBrokersNoteNo || "",
        valueDate: (() => { const d = bnValueDate instanceof Date ? bnValueDate : new Date(bnValueDate); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; })(),
        counterID: Number(bnSelectedOtherAssetType) || 0,
        quantity: parseFloat(bnNoteQuantity) || 0,
        price: parseFloat(bnNotePrice) || 0,
        tax: bnCalculationData.tax || 0,
        vat: bnCalculationData.vat || 0,
        tranCharge: bnCalculationData.tranCharge || 0,
        brokersFee: bnCalculationData.brokersFees || 0,
        nmi: bnCalculationData.nmi || 0,
        requiresScrip: bnRequiresScrip,
        category: Number(bnSelectedCustodialGroup) || 0,
        otherFees: bnCalculationData.otherFees || 0,
        stampDuty: bnCalculationData.stampDuty || 0,
        securityLevy: bnCalculationData.securitiesCommisionLevy || 0,
        investorLevy: bnCalculationData.investorProtectionLevy || 0,
        zseLevy: bnCalculationData.zseLevy || 0,
        csdLevy: bnCalculationData.csdLevy || 0,
        stockExchangeCommission: bnCalculationData.stockExchangeCommission || 0,
        securitiesExchangeCommission: bnCalculationData.securitiesExchangeCommission || 0,
        currencyID: Number(bnSelectedCurrency) || 0,
      };
      console.log('***********************************');
      console.log('Batch Create Payload:', payload);
      console.log('***********************************');
      const res = await fetch(getApiUrl(API_CONFIG.EQUITIES_BROKER.BATCH_CREATE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.status === "Ok") {
        setIsBrokersNoteModalOpen(false);
        await refetchGridData();
      } else {
        alert(result.message || "Failed to create broker's note.");
      }
    } catch (err) {
      console.error("❌ BatchCreate error:", err);
      alert("An error occurred while creating the broker's note.");
    } finally {
      setBnIsCreateSaving(false);
    }
  }, [bnCalculationData, brokersNoteRow, bnSelectedExternalOrderType, bnSelectedBroker, bnSelectedOtherAssetType, bnSelectedCustodialGroup, bnSelectedCurrency, bnBrokersNoteNo, bnValueDate, bnNoteQuantity, bnNotePrice, bnRequiresScrip, parentRow, refetchGridData]);

  const handleDetachBrokersNote = useCallback(async (rowData) => {
    if (!window.confirm("Detach this broker's note?")) return;
    try {
      const detachUrl = getApiUrl(API_CONFIG.EQUITIES_BROKER.DETACH_BATCH);
      const detachBody = { batchID: rowData.id };
      console.log("🔗 DetachBatch URL:", detachUrl);
      console.log("📦 DetachBatch body:", detachBody);
      const response = await axios.post(detachUrl, detachBody);
      if (response.data?.status === "Ok") {
        refetchGridData();
      } else {
        alert(response.data?.message || "Detach failed.");
      }
    } catch (err) {
      console.error("❌ DetachBatch error:", err);
      alert("An error occurred while detaching the broker's note.");
    }
  }, [refetchGridData]);

  const onContextMenuPreparing = useCallback((e) => {
    if (!e.items) e.items = [];
    if (e.row && (e.row.rowType === "data" || e.row.rowType === "detail")) {
      const data = e.row.data;
      const isConfirmed = data.confirmed === true;
      const isClosed = data.closed === true;
      const isPlaced = data.status === ORDER_ITEM_STATUS.PLACED;
      const isStatusFive = data.status === ORDER_ITEM_STATUS.CLOSED;
      

      setSelectedRow(data);

      e.items.push(
        { text: "New",    icon: "plus",  onClick: () => handleOpenModal() },
        { text: "Edit",   icon: "edit",  onClick: () => { setSelectedRow(data); handleOpenEditModal(); } },
        { text: "Delete", icon: "trash", onClick: () => { setSelectedRow(data); setIsDeleteModalOpen(true); } },
      );
    }
  }, [handleOpenModal, handleOpenEditModal, handleSetClosed, handleDeleteItem, handleOpenConfirmModal, handleOpenBrokersNoteModal, handleDetachBrokersNote]);

  const handleSave = async () => {
    if (!selectedOrderId) { console.warn("handleSave: no selectedOrderId"); return; }
    if (!formDate) { alert("Please select a Date"); return; }
    if (!formValue) { alert("Please enter a Value"); return; }
    setIsSaving(true);
    try {
      const payload = {
        indexID: selectedOrderId,
        date: new Date(formDate).toISOString(),
        value: parseFloat(formValue),
        isUpdate: isEditMode,
      };
      console.log("📤 EQIndexValueCreate payload:", payload);
      await axios.post(getApiUrl(API_CONFIG.COUNTERS.EQ_INDEX_VALUE_CREATE), payload);
      handleCloseModal();
      await refetchGridData();
    } catch (error) {
      console.error("❌ Error saving index value:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ position: "relative" }}>
      <LoadPanel
        visible={isLoading}
        message="Loading..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.4)"
      />

      <TreeList
        id="eqOrderItemBatchGrid"
        ref={dataGridRef}
        dataSource={apiData}
        keyExpr="iD2"
        parentIdExpr="parentID"
        rootValue={0}
        autoExpandAll={true}
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onExporting={exportGrid}
        onSelectionChanged={(e) => setSelectedRow(e.selectedRowsData[0] ?? null)}
        onContextMenuPreparing={onContextMenuPreparing}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 320px)"
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        <Column dataField="id" visible={false} />
         <Column dataField="iD2" visible={true} />
        <Column dataField="name" caption="Name" allowHiding={true} />
        <Column dataField="date" caption="Date" width={120} allowHiding={true} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="value" caption="Value" width={120} allowHiding={true} dataType="number" format="#,##0.0000" />
        <Column dataField="previousValue" caption="Previous Value" width={130} allowHiding={true} dataType="number" format="#,##0.0000" customizeText={(e) => e.value == null ? "0.0000" : e.valueText} />
        <Column dataField="percentageDiffrence" caption="% Change" width={100} allowHiding={false} dataType="number" format="#,##0.00" />
        <Column dataField="movement" caption="Movement" width={100} allowHiding={true} />

        <Toolbar>
          <Item location="before">
            <Button icon="refresh" hint="Refresh" onClick={refetchGridData} />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="file"
              hint="New"
              onClick={handleOpenModal}
            />
          </Item>
          <Item location="before">
            <Button
              className="add-button"
              icon="edit"
              hint="Edit"
              disabled={!selectedRow || selectedRow?.expired || parentRow?.placed || parentRow?.closed}
              onClick={handleOpenEditModal}
            />
          </Item>
          <Item location="before">
            <Button
              icon="trash"
              hint="Delete"
              disabled={!selectedRow}
              onClick={() => setIsDeleteModalOpen(true)}
            />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

      </TreeList>

      <ContextMenu
        ref={contextMenuRef}
        target="#eqOrderItemBatchGrid"
        showEvent="none"
        hideOnOutsideClick={true}
      />

      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        ariaHideApp={false}
        style={{
          overlay: { zIndex: 99999 },
          content: { zIndex: 99999 },
        }}
      >
        {/* Title bar */}
        <div
          style={{
            background: "linear-gradient(to bottom, #4a7ab5, #2b5a9e)",
            color: "#fff",
            padding: "4px 10px",
            fontWeight: "bold",
            fontSize: "13px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{isEditMode ? "Edit Index" : "New Index"}</span>
          <span
            onClick={handleCloseModal}
            style={{ cursor: "pointer", fontSize: "16px", lineHeight: 1 }}
          >
            ×
          </span>
        </div>

       

        {/* Form body */}
        <div style={{ padding: "8px 12px", background: "#fff", fontSize: "12px" }}>

          {/* Date */}
          <div style={rowStyle}>
            <span style={labelStyle}>Date</span>
            <input
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Value */}
          <div style={rowStyle}>
            <span style={labelStyle}>Value</span>
            <input
              type="number"
              value={formValue}
              onChange={(e) => setFormValue(e.target.value)}
              style={inputStyle}
              step="0.0001"
              min="0"
              placeholder="0.0000"
            />
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "6px",
            padding: "6px 10px",
            background: "#e8ecf0",
            borderTop: "1px solid #c0c8d0",
          }}
        >
          <ShadcnButton
            size="sm"
            variant="outline"
            className="border-gray-400 text-gray-700 hover:bg-gray-100"
            onClick={handleCloseModal}
            disabled={isSaving}
          >
            Cancel
          </ShadcnButton>
          <ShadcnButton
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (isEditMode ? "Updating..." : "Saving...") : (isEditMode ? "Update" : "Save")}
          </ShadcnButton>
        </div>
      </Modal>

      {/* ── Confirm Order Item Modal ── */}
      <Modal
        isOpen={isConfirmModalOpen}
        onRequestClose={() => setIsConfirmModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        {/* Title bar */}
        <div style={{ background: "linear-gradient(to bottom, #4a7ab5, #2b5a9e)", color: "#fff", padding: "4px 10px", fontWeight: "bold", fontSize: "13px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Confirm Order Item</span>
          <span onClick={() => setIsConfirmModalOpen(false)} style={{ cursor: "pointer", fontSize: "16px", lineHeight: 1 }}>×</span>
        </div>

        {/* Order Item Details section */}
        <div style={{ background: "#b0b8c4", padding: "3px 8px", fontWeight: "bold", fontSize: "12px", borderBottom: "1px solid #8a94a0" }}>Order Item Details</div>
        <div style={{ padding: "6px 12px", background: "#fff", fontSize: "12px" }}>
          <div style={rowStyle}>
            <span style={labelStyle}>Counter</span>
            <span style={{ color: "#1a56db", fontWeight: "500" }}>{confirmItemDetails?.counter ?? "-"}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Broker</span>
            <span style={{ color: "#1a56db", fontWeight: "500" }}>{confirmItemDetails?.brokerName ?? "-"}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Value Date</span>
            <span>{confirmItemDetails?.valueDate ? new Date(confirmItemDetails.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</span>
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Order Type</span>
            <span>{confirmItemDetails?.orderTypeName ?? "-"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", marginBottom: "4px", gap: "16px" }}>
            <span style={labelStyle}>Quantity</span>
            <span style={{ color: "#1a56db", fontWeight: "500", width: "60px" }}>{confirmItemDetails?.quantity ?? "-"}</span>
            <span style={{ color: "#555", fontSize: "12px" }}>Value</span>
            <span style={{ color: "#1a56db", fontWeight: "500", marginLeft: "8px" }}>{confirmItemDetails?.amount?.toFixed(2) ?? "-"}</span>
          </div>
        </div>

        {/* Confirmation Details section */}
        <div style={{ background: "#b0b8c4", padding: "3px 8px", fontWeight: "bold", fontSize: "12px", borderBottom: "1px solid #8a94a0" }}>Confirmation Details</div>
        <div style={{ padding: "8px 12px", background: "#fff", fontSize: "12px" }}>
          <div style={rowStyle}>
            <span style={labelStyle}>Confirmation Date</span>
            <input type="date" value={confirmDate} onChange={e => setConfirmDate(e.target.value)} style={inputStyle} />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Confirmed Quantity</span>
            <input type="number" value={confirmedQuantity} onChange={e => setConfirmedQuantity(e.target.value)} style={inputStyle} min="0" />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Confirmed Price</span>
            <input type="number" value={confirmedPrice} onChange={e => setConfirmedPrice(e.target.value)} style={inputStyle} step="0.01" min="0" />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Confirmed By</span>
            <input type="text" value={confirmedBy} onChange={e => setConfirmedBy(e.target.value)} style={inputStyle} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "6px", padding: "6px 10px", background: "#e8ecf0", borderTop: "1px solid #c0c8d0" }}>
          <ShadcnButton size="sm" variant="outline" className="border-gray-400 text-gray-700 hover:bg-gray-100" onClick={() => setIsConfirmModalOpen(false)}>
            Cancel
          </ShadcnButton>
          <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isConfirmLoading} onClick={handleConfirmSave}>
            {isConfirmLoading ? "Saving..." : "Save"}
          </ShadcnButton>
        </div>
      </Modal>

      {/* ── Create Brokers Note Modal ── */}
      <Modal
        isOpen={isBrokersNoteModalOpen}
        onRequestClose={() => setIsBrokersNoteModalOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            <FaFileAlt /> Create Brokers Note
          </h2>
          <button className="modal-close-btn" onClick={() => setIsBrokersNoteModalOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">
          {/* ── Order Item Details ── */}
          <div className="card-divider2">Order Item Details</div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
            <div>
              <InLineOrderDetailsDropdown name="Currency" value={bnSelectedCurrency || ""} options={bnCurrencyOptions} onSelect={(v) => setBnSelectedCurrency(Number(v))} />
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Internal Order</span>
            </div>

            <div>
              <InLineOrderDetailsDropdown name="Counter" value={bnSelectedOtherAssetType || ""} options={bnCounterOptions} onSelect={(v) => setBnSelectedOtherAssetType(v)} />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Commission</span>
              <span className="font-medium text-blue-600">
                {brokerCommissionDisplay !== null ? brokerCommissionDisplay : "—"}
              </span>
            </div>

            <div className="col-span-2">
              <InLineOrderDetailsDropdown name="Custodial Group" value={bnSelectedCustodialGroup || ""} options={bnCustodialGroupOptions} onSelect={(v) => setBnSelectedCustodialGroup(Number(v))} />
            </div>

            <div className="col-span-2">
              <InLineOrderDetailsDropdown
                name="Broker"
                value={bnSelectedBroker || ""}
                options={brokersOptions}
                onSelect={(v) => {
                  setBnSelectedBroker(Number(v));
                  const b = brokersRawData.find((x) => x.id === Number(v)) ?? null;
                  const c = b?.commission ?? b?.commissionRate ?? b?.commissionPercentage ?? "";
                  setBnBrokersCommission(c !== "" ? c.toString() : "");
                }}
              />
            </div>

            <div className="col-span-2">
              <InLineOrderDetailsDropdown name="Order Type" value={bnSelectedExternalOrderType || ""} options={bnExternalOrderTypeOptions} onSelect={(v) => setBnSelectedExternalOrderType(Number(v))} />
            </div>

            <div>
              <InLineOrderDetailsFields name="Quantity" value={bnOrderQuantity} onInput={(e) => setBnOrderQuantity(e.target.value)} placeholder="" />
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Value</span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="w-32 text-right text-slate-500">Shares Actioned</span>
              <span className="text-slate-700">{brokersNoteRow?.actionedQuantity ?? "—"}</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Outstanding: {brokersNoteRow?.outstandingQuantity ?? "—"}</span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="w-32 text-right text-slate-500">Amount Actioned</span>
              <span className="text-slate-700">{brokersNoteRow?.actionedAmount ?? "—"}</span>
            </div>
            <div className="flex items-center">
              <span className="text-xs text-blue-600">Outstanding: {brokersNoteRow?.outstandingAmount ?? "—"}</span>
            </div>

            <div className="col-span-2">
              <InLineOrderDetailsFields name="Price Limit" value={bnPriceLimit} onInput={(e) => setBnPriceLimit(e.target.value)} placeholder="" />
            </div>
          </div>

          {/* ── Broker's Note Details ── */}
          <div className="card-divider2 mt-3">Broker's Note Details</div>

          <div className="flex gap-4">
            <div className="flex-1 min-w-0 space-y-1.5">
              <InLineDatePickerFields name="Value Date" value={bnValueDate} onDateChange={setBnValueDate} dateFormat="yyyy-MM-dd" />
              <InLineOrderDetailsFields name="Broker's Commission" value={bnBrokersCommission} onInput={(e) => setBnBrokersCommission(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Broker's Note No." value={bnBrokersNoteNo} onInput={(e) => setBnBrokersNoteNo(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Quantity" value={bnNoteQuantity} onInput={(e) => setBnNoteQuantity(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Price" value={bnNotePrice} onInput={(e) => setBnNotePrice(e.target.value)} placeholder="" />
              <InLineOrderDetailsFields name="Other Fees" value={bnNoteOtherFees} onInput={(e) => setBnNoteOtherFees(e.target.value)} placeholder="" />

              <div className="flex items-center gap-2 pl-34 pt-1">
                <input type="checkbox" id="bnBookOver" checked={bnBookOver} onChange={(e) => setBnBookOver(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                <label htmlFor="bnBookOver" className="text-xs cursor-pointer">Book Over</label>
              </div>
              <div className="flex items-center gap-2 pl-34">
                <input type="checkbox" id="bnRequiresScrip" checked={bnRequiresScrip} onChange={(e) => setBnRequiresScrip(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                <label htmlFor="bnRequiresScrip" className="text-xs cursor-pointer">Requires Scrip</label>
              </div>

              <div className="pl-34 pt-1">
                <div className="text-xs font-semibold text-slate-600 mb-1">Optional Charges</div>
                {[
                  ["bnBrokersFees",                 "Broker's Fees",                  bnBrokersFees,                 setBnBrokersFees],
                  ["bnTaxCharge",                   "Tax",                            bnTaxCharge,                   setBnTaxCharge],
                  ["bnStampDuty",                   "Stamp Duty",                     bnStampDuty,                   setBnStampDuty],
               
   
                ].map(([id, label, val, setter]) => (
                  <div key={id} className="flex items-center gap-2 mb-0.5">
                    <input type="checkbox" id={id} checked={val} onChange={(e) => setter(e.target.checked)} className="w-3.5 h-3.5 cursor-pointer" />
                    <label htmlFor={id} className="text-xs cursor-pointer">{label}</label>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-56 border border-slate-200 rounded overflow-y-auto" style={{ maxHeight: 420 }}>
              {bnIsCalculating && (
                <div className="text-xs text-slate-500 text-center py-2">Calculating...</div>
              )}
              {[
                ["Subtotal",                       bnCalculationData?.subtotal],
                ["Quantity",                       bnCalculationData?.quantity],
                ["Broker Commission",              bnCalculationData?.brokerCommission],
                ["Brokers Fees",                   bnCalculationData?.brokersFees],
                ["Tax",                            bnCalculationData?.tax],
                ["VAT",                            bnCalculationData?.vat],
                ["Transaction Charge",             bnCalculationData?.tranCharge],
                ["Stamp Duty",                     bnCalculationData?.stampDuty],
                ["Securities Commission Levy",     bnCalculationData?.securitiesCommisionLevy],
                ["Investor Protection Levy",       bnCalculationData?.investorProtectionLevy],
                ["ZSE Levy",                       bnCalculationData?.zseLevy],
                ["CSD Levy",                       bnCalculationData?.csdLevy],
                ["Other Fees",                     bnCalculationData?.otherFees],
                ["Stock Exchange Commission",      bnCalculationData?.stockExchangeCommission],
                ["Securities Exchange Commission", bnCalculationData?.securitiesExchangeCommission],
                ["Deal Amount",                    bnCalculationData?.netAmount],
                ["NMI",                            bnCalculationData?.nmi],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between items-center px-2 py-0.5 border-b border-slate-100 text-xs">
                  <span className="text-slate-600">{label}</span>
                  <span className="text-slate-800 font-medium ml-2 min-w-15 text-right">
                    {val !== undefined && val !== null ? formatCurrency(val) : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Action Buttons ── */}
          <div className="modal-actions flex gap-2 justify-end mt-4">
            <ShadcnButton
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={() => setIsBrokersNoteModalOpen(false)}
            >
              <FaBan className="w-4 h-4 mr-2" />
              Cancel
            </ShadcnButton>
            <ShadcnButton
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={bnIsCreateSaving || !bnCalculationData}
              onClick={handleBrokersNoteCreate}
            >
              <FaSave className="w-4 h-4 mr-2" />
              {bnIsCreateSaving ? "Saving..." : "Save"}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── UnConfirm Warning Modal ── */}
      {isUnConfirmModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
          <div style={{ background: "#fff", borderRadius: 4, boxShadow: "0 4px 24px rgba(0,0,0,0.2)", minWidth: 360, maxWidth: 440, overflow: "hidden" }}>
            <div style={{ background: "#f0f0f0", padding: "6px 14px", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Warning</span>
              <span onClick={() => setIsUnConfirmModalOpen(false)} style={{ cursor: "pointer", fontSize: 16 }}>×</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px 14px" }}>
              <span style={{ fontSize: 32, color: "#f5a623" }}>⚠</span>
              <span style={{ fontSize: 13 }}>Are you sure you want to undo this order item's confirmation?</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 16px 14px" }}>
              <ShadcnButton size="sm" variant="outline" disabled={isUnConfirmLoading} onClick={handleUnConfirmSave}>
                {isUnConfirmLoading ? "Processing..." : "Yes"}
              </ShadcnButton>
              <ShadcnButton size="sm" variant="outline" disabled={isUnConfirmLoading} onClick={() => setIsUnConfirmModalOpen(false)}>
                No
              </ShadcnButton>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Index Value Confirmation Modal ── */}
      {isDeleteModalOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
          <div style={{ background: "#fff", borderRadius: 4, boxShadow: "0 4px 24px rgba(0,0,0,0.25)", minWidth: 340, maxWidth: 420, overflow: "hidden" }}>
            <div style={{ background: "#f0f0f0", padding: "6px 14px", borderBottom: "1px solid #ddd", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Warning</span>
              <span onClick={() => setIsDeleteModalOpen(false)} style={{ cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px 14px" }}>
              <span style={{ fontSize: 34, color: "#f5a623", lineHeight: 1 }}>⚠</span>
              <span style={{ fontSize: 13 }}>Are you sure you want to permanently delete this record?</span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "8px 16px 14px" }}>
              <ShadcnButton size="sm" variant="outline" disabled={isDeleting} onClick={handleDeleteIndexValue}>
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

export default IndexesItemGrid;
