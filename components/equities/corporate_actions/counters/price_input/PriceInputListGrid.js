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
  Selection,
  Toolbar,
  Item,
  Export,
} from "devextreme-react/data-grid";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import "./PriceInputListGrid.css";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import DatePickerFields from "@/components/orders/DatePickerFields";
import OrderDetailsFieldsDropdown from "@/components/orders/OrderDetailsFieldsDropDown";

const exportFormats = ["xlsx", "pdf"];

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("Price Input");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "PriceInput.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("PriceInput.pdf");
    });
  }
}

const labelStyle = {
  width: 110,
  textAlign: "right",
  paddingRight: 8,
  color: "#555",
  flexShrink: 0,
  fontSize: 12,
};

const inputStyle = {
  height: 24,
  fontSize: 12,
  border: "1px solid #aaa",
  padding: "0 4px",
  width: 180,
  boxSizing: "border-box",
};

const readonlyStyle = {
  ...inputStyle,
  background: "#f4f4f4",
  color: "#333",
  border: "1px solid #ccc",
};

const rowStyle = { display: "flex", alignItems: "center", marginBottom: 6 };

function PriceInputListGrid() {
  const [apiData, setApiData] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [isLoading, setIsLoading]   = useState(false);
  const [isSaving, setIsSaving]     = useState(false);
  const dataGridRef = useRef(null);

  // Filters
  const clientParams = useSelector((state) => state.clientparams);
  const tradingMarketOptions = (clientParams?.data?.EQTradingMarket || []).map((item) => ({
    label: item.name,
    value: item.id.toString(),
  }));
  const toLocalDateStr = (d) => {
    if (!d) return "";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const [fromDate, setFromDate] = useState(() => toLocalDateStr(new Date()));
  const [selectedMarket, setSelectedMarket] = useState("");

  useEffect(() => {
    if (selectedMarket === "" && tradingMarketOptions.length > 0) {
      setSelectedMarket(tradingMarketOptions[0].value);
    }
  }, [tradingMarketOptions.length]);

  // Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formPrice, setFormPrice]           = useState("");
  const [formBidPrice, setFormBidPrice]     = useState("");
  const [formOfferPrice, setFormOfferPrice] = useState("");
  const [formVolumeTraded, setFormVolumeTraded] = useState("");

  const handleOpenEditModal = () => {
    if (!selectedRow) return;
    setFormPrice(selectedRow.price?.toString() ?? "");
    setFormBidPrice(selectedRow.bidPrice?.toString() ?? "");
    setFormOfferPrice(selectedRow.offerPrice?.toString() ?? "");
    setFormVolumeTraded(selectedRow.volumeTraded?.toString() ?? "");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const payload = {
        valueDate: fromDate ? new Date(fromDate).toISOString() : new Date().toISOString(),
        tradingMarketID: selectedMarket ? Number(selectedMarket) : 1,
      };
      const response = await axios.post(getApiUrl(API_CONFIG.COUNTERS.EQ_COUNTER_PRICE_INPUT), payload);
      const data = response.data?.data ?? [];
      setApiData(data);
    } catch (error) {
      console.error("❌ Error fetching counter price input:", error);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, selectedMarket]);

  useEffect(() => {
    if (!selectedMarket) return;
    fetchData();
  }, [fetchData]);

  const handleSave = async () => {
    if (!selectedRow) return;
    setIsSaving(true);
    try {
      const payload = {
        counterID: selectedRow.counterID,
        date: selectedRow.date ? new Date(selectedRow.date).toISOString() : new Date().toISOString(),
        price: parseFloat(formPrice) || 0,
        bidPrice: parseFloat(formBidPrice) || 0,
        offerPrice: parseFloat(formOfferPrice) || 0,
        vol: parseFloat(formVolumeTraded) || 0,
      };
      const response = await axios.post(getApiUrl(API_CONFIG.COUNTERS.EQ_COUNTER_PRICE_SET), payload);
      if (response.data?.status === "Ok" || response.status === 200) {
        handleCloseModal();
        await fetchData();
      } else {
        alert(response.data?.message || "Save failed.");
      }
    } catch (err) {
      console.error("❌ Error saving price:", err);
      alert(err.response?.data?.message || err.message || "Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="App" style={{ position: "relative" }}>
      <LoadPanel
        visible={isLoading}
        message="Loading..."
        showIndicator={true}
        showPane={true}
        shading={true}
        shadingColor="rgba(0,0,0,0.5)"
      />

      <div className="flex gap-4 mb-4 items-end">
        <DatePickerFields
          name="Value Date"
          value={fromDate ? (() => { const [y, m, d] = fromDate.split("-").map(Number); return new Date(y, m - 1, d); })() : new Date()}
          onDateChange={(d) => setFromDate(toLocalDateStr(d))}
        />
        <OrderDetailsFieldsDropdown
          name="Market"
          value={selectedMarket}
          options={tradingMarketOptions}
          onSelect={setSelectedMarket}
          width={180}
        />
      </div>

      <DataGrid
        ref={dataGridRef}
        id="priceInputGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing={true}
        columnAutoWidth={false}
        allowColumnReordering={true}
        onExporting={exportGrid}
        onSelectionChanged={(e) => setSelectedRow(e.selectedRowsData[0] ?? null)}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 200px)"
      >
        <ColumnChooser enabled={true} mode="select" />
        <ColumnFixing enabled={true} />
        <FilterRow visible={true} />
        <SearchPanel visible={true} />
        <Selection mode="single" />

        <Column dataField="id"        visible={false} />
        <Column dataField="counterID" visible={false} />
        <Column dataField="counterName"   caption="Counter"        width={160} />
        <Column dataField="date"          caption="Date"           width={120} dataType="date" format="dd/MM/yyyy" />
        <Column dataField="price"         caption="Price"          width={120} format="#,##0.0000" customizeText={(e) => e.value == null ? "0.0000" : e.valueText} />
        <Column dataField="bidPrice"      caption="Bid Price"      width={120} format="#,##0.0000" customizeText={(e) => e.value == null ? "0.0000" : e.valueText} />
        <Column dataField="offerPrice"    caption="Offer Price"    width={120} format="#,##0.0000" customizeText={(e) => e.value == null ? "0.0000" : e.valueText} />
        <Column dataField="volumeTraded"  caption="Volume Traded"  width={130} format="#,##0"      customizeText={(e) => e.value == null ? "0" : e.valueText} />

        <Toolbar>
          <Item location="before">
            <Button icon="refresh" hint="Refresh" onClick={fetchData} />
          </Item>
          <Item location="before">
            <Button
              icon="edit"
              hint="Edit"
              disabled={!selectedRow}
              onClick={handleOpenEditModal}
            />
          </Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel"         location="before" />
        </Toolbar>

        <Export enabled={true} formats={exportFormats} />
      </DataGrid>

      {/* Edit Prices Modal */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        ariaHideApp={false}
        style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
      >
        {/* Title bar */}
        <div style={{ background: "linear-gradient(to bottom, #4a7ab5, #2b5a9e)", color: "#fff", padding: "4px 10px", fontWeight: "bold", fontSize: 13, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>Edit Price</span>
          <span onClick={handleCloseModal} style={{ cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</span>
        </div>

        <div style={{ padding: "10px 12px", background: "#fff", fontSize: 12 }}>
          {/* Read-only info */}
          <div style={rowStyle}>
            <span style={labelStyle}>Counter</span>
            <input type="text" readOnly value={selectedRow?.counterName ?? ""} style={readonlyStyle} />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Date</span>
            <input type="text" readOnly value={selectedRow?.date ? new Date(selectedRow.date).toLocaleDateString("en-GB") : ""} style={readonlyStyle} />
          </div>

          {/* Editable price fields */}
          <div style={rowStyle}>
            <span style={labelStyle}>Price</span>
            <input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} style={inputStyle} step="0.0001" min="0" placeholder="0.0000" autoFocus />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Bid Price</span>
            <input type="number" value={formBidPrice} onChange={(e) => setFormBidPrice(e.target.value)} style={inputStyle} step="0.0001" min="0" placeholder="0.0000" />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Offer Price</span>
            <input type="number" value={formOfferPrice} onChange={(e) => setFormOfferPrice(e.target.value)} style={inputStyle} step="0.0001" min="0" placeholder="0.0000" />
          </div>
          <div style={rowStyle}>
            <span style={labelStyle}>Volume Traded</span>
            <input type="number" value={formVolumeTraded} onChange={(e) => setFormVolumeTraded(e.target.value)} style={inputStyle} step="1" min="0" placeholder="0" />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, padding: "6px 10px", background: "#e8ecf0", borderTop: "1px solid #c0c8d0" }}>
          <ShadcnButton size="sm" variant="outline" className="border-gray-400 text-gray-700 hover:bg-gray-100" onClick={handleCloseModal} disabled={isSaving}>
            Cancel
          </ShadcnButton>
          <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </ShadcnButton>
        </div>
      </Modal>
    </div>
  );
}

export default PriceInputListGrid;
