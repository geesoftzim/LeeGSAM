import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
//import "./EQOrders.css";

import IconRow from "../../../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

import OrderDetailsTexts from "../../../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../../../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../../../../orders/OrderDetailsTexts3InRow";

import InLineCheckFieldsFields from "../../../../orders/InLineCheckFieldsFields";
import IndexesListGrid from "./IndexesListGrid";
import IndexesItemGrid from "./IndexesItemGrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";
import { Button as ShadcnButton } from "@/components/ui/button";
import { FaPrint } from "react-icons/fa";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";

const EQOrders = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
  const [isConfirmedAllocationChecked, setIsConfirmedAllocationChecked] =
    useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isRejectedAllocationChecked, setIsRejectedAllocationChecked] =
    useState(false);
  const [isMaturedChecked, setIsMaturedChecked] = useState(false);
  const [isMaturedAllocationChecked, setIsMaturedAllocationChecked] =
    useState(false);
  const [isTerminatedChecked, setIsTerminatedChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const today = new Date().toISOString().split("T")[0];
  const [reportStartDate, setReportStartDate] = useState(today);
  const [reportEndDate, setReportEndDate] = useState(today);
  const [showOnlyPending, setShowOnlyPending] = useState(false);

  const handlePrintOrdersForm = async () => {
    try {
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.ORDERS_FORM), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify({ id1: selectedOrder?.id ?? 0, id2: 0 }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const pdfBlob = await response.blob();

      if (pdfBlob.type !== "application/pdf") {
        const text = await pdfBlob.text();
        console.warn("Response is not a PDF:", text.substring(0, 200));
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
    } catch (err) {
      console.error("Orders Form error:", err);
      alert("Failed to load PDF: " + err.message);
    }
  };

  const handlePrintOrdersReport = async () => {
    try {
      const response = await fetch(getApiUrl2(API_CONFIG2.REPORTS.ORDERS_REPORT), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify({
          startDate: reportStartDate,
          endDate: reportEndDate,
          id: showOnlyPending ? 1 : 0,
        }),
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const pdfBlob = await response.blob();

      if (pdfBlob.type !== "application/pdf") {
        const text = await pdfBlob.text();
        console.warn("Response is not a PDF:", text.substring(0, 200));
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
    } catch (err) {
      console.error("Orders Report error:", err);
      alert("Failed to load PDF: " + err.message);
    }
  };

  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    // This will trigger MMPlacementListGrid to refetch with updated filters
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  return (
    <div className="orders-container">
      {/*<IconRow/>*/}
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <IndexesListGrid
            onSelectOrder={setSelectedOrder}
            filters={{
              showFilters: isFilterChecked,
              showConfirmed: isConfirmedChecked,
              showConfirmedAllocation: isConfirmedAllocationChecked,
              showRejected: isRejectedChecked,
              showRejectedAllocation: isRejectedAllocationChecked,
              showMatured: isMaturedChecked,
              showMaturedAllocation: isMaturedAllocationChecked,
              showTerminated: isTerminatedChecked,
              fromDate: fromDate,
              toDate: toDate,
            }}
          />
        </div>
       
        
          <div className="bg-white rounded-xl shadow-lg p-4 flex flex-col" style={{ height: "100%", overflow: "hidden" }}>

            {/* ── Selected Index Details ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 24px", fontSize: 12, padding: "4px 0 10px", borderBottom: "1px solid #e5e7eb", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#666", width: 60, textAlign: "right", flexShrink: 0 }}>Name</span>
                <strong style={{ color: "#1565c0" }}>{selectedOrder?.name || "—"}</strong>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={selectedOrder?.active ?? false}
                  readOnly
                  style={{ cursor: "default" }}
                />
                <span style={{ color: "#666", fontSize: 12 }}>Active</span>
              </div>
            </div>

            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-800">Index/Indicator History</h2>
              </div>
            </div>
            <div className="flex-1 overflow-auto" style={{ minHeight: 0 }}>
              <IndexesItemGrid selectedOrderId={selectedOrder?.id} parentRow={selectedOrder} />
            </div>
          </div>
       
      </SplitPane>
    </div>
  );
};

export default EQOrders;
