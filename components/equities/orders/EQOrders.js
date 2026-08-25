import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
//import "./EQOrders.css";

import IconRow from "../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../../orders/OrderDetailsTexts3InRow";

import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import EQOrdersListGrid from "./EQOrdersListGrid";
import EQOrderItemBatchGrid from "./EQOrderItemBatchGrid";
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
          <EQOrdersListGrid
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
       
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Orders</Tab>
              <Tab>View Options</Tab>
              <Tab>Orders Report</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                
                <OrderDetailsTexts2
                  name="Order No."
                  value={selectedOrder?.id || "-"}
                />
                <OrderDetailsTexts2
                  name="Broker"
                  value={selectedOrder?.brokerName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Order type"
                  value={selectedOrder?.counterpartyName?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Value Date"
                  value={selectedOrder?.valueDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Creation Date"
                  value={selectedOrder?.creationDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Custodial Group"
                  value={selectedOrder?.custodialGroupName?.toString() || "-"}
                />
              </Tabs>

             

          <div className="w-210 mt-10 ml-6">
           <h2 className="text-base font-semibold text-slate-800">Items and Batches</h2>
              <EQOrderItemBatchGrid selectedOrderId={selectedOrder?.id} parentRow={selectedOrder} />
             </div>


            </TabPanel>

            <TabPanel>
              <Tabs forceRenderTabPanel>
               <div className="ml-40 mt-3 w-3xs">
                
                  <CheckBoxFields
                    name="Show Closed  Orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked}
              
                  />
                </div>

               <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Placed Orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked}
          
                  />
                </div>

                <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Purchase Orders"
                    checked={isMaturedChecked}
                    onCheckedChange={setIsMaturedChecked}
          
                  />
                </div>

                 <div className="ml-40 mt-3 w-3xs">
                  <CheckBoxFields
                    name="Show Sell Orders"
                    checked={isMaturedAllocationChecked}
                    onCheckedChange={setIsMaturedAllocationChecked}
                  
                  />
                </div>

               <div className="ml-48 mt-3 w-3xs">
                  <InLineDatePickerFields
                    name="Value Date"
                    value={fromDate}
                    onDateChange={setFromDate}
                  />
                </div>

                <div className="ml-48 mt-2 w-3xs">
                  <InLineDatePickerFields
                    name="To Date"
                    value={toDate}
                    onDateChange={setToDate}
                  />
                </div>

                <div className="ml-40">
                  <CheckBoxFields
                    name="Apply Filters"
                    checked={isFilterChecked}
                    onCheckedChange={setIsFilterChecked} // Pass the setter
                  />
                </div>
              </Tabs>
            </TabPanel>

            <TabPanel>
                <Tabs forceRenderTabPanel>
 {/* ── Orders Report section ── */}
              <div style={{ background: '#b0b8c4', padding: '3px 8px', fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #8a94a0' }}>Orders Report</div>
              <div style={{ padding: '8px 16px', background: '#fff', fontSize: '12px' }}>
                {/* Start Date */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ width: '80px', color: '#555', flexShrink: 0 }}>Start Date</span>
                  <input
                    type="date"
                    value={reportStartDate}
                    onChange={e => setReportStartDate(e.target.value)}
                    style={{ height: '22px', fontSize: '12px', border: '1px solid #aaa', padding: '0 4px', boxSizing: 'border-box', width: '130px' }}
                  />
                </div>
                {/* End Date */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ width: '80px', color: '#555', flexShrink: 0 }}>End Date</span>
                  <input
                    type="date"
                    value={reportEndDate}
                    onChange={e => setReportEndDate(e.target.value)}
                    style={{ height: '22px', fontSize: '12px', border: '1px solid #aaa', padding: '0 4px', boxSizing: 'border-box', width: '130px' }}
                  />
                </div>
                {/* Show only pending */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', marginLeft: '84px' }}>
                  <input
                    type="checkbox"
                    id="showOnlyPending"
                    checked={showOnlyPending}
                    onChange={e => setShowOnlyPending(e.target.checked)}
                    style={{ marginRight: '6px' }}
                  />
                  <label htmlFor="showOnlyPending" style={{ fontSize: '12px', cursor: 'pointer' }}>Show only pending</label>
                </div>
                {/* Print button */}
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', marginLeft: '84px' }}>
                  <ShadcnButton size="sm" variant="outline" className="border-gray-400 text-gray-700 hover:bg-gray-100" onClick={handlePrintOrdersReport}>
                    <FaPrint className="w-3 h-3 mr-2" /> Print
                  </ShadcnButton>
                </div>
              </div>

              {/* ── Orders Form section ── */}
              <div style={{ background: '#b0b8c4', padding: '3px 8px', fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #8a94a0', marginTop: '8px' }}>Orders Form</div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px', marginLeft: '84px',marginTop:'5px' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '4px' }}>
                  <ShadcnButton size="sm" variant="outline" className="border-gray-400 text-gray-700 hover:bg-gray-100" onClick={handlePrintOrdersForm}>
                    <FaPrint className="w-3 h-3 mr-2" /> Print
                  </ShadcnButton>
                </div>
              </div>
                </Tabs>
             
            </TabPanel>
          </Tabs>
       
      </SplitPane>
    </div>
  );
};

export default EQOrders;
