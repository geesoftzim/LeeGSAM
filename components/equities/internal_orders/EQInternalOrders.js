import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./EQInternalOrders.css";

import IconRow from "../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../orders/ProgressBarItem1";
import ProgressBar from "@ramonak/react-progress-bar";

import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import EQInternalOrderAllocationItemListGrid from "./EQInternalOrderAllocationItemListGrid";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import EQInternalOrdersListGrid from "./EQInternalOrdersListGrid";
import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";
import { Button as ShadcnButton } from "@/components/ui/button";

const EQInternalOrders = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(false);
   const [isConfirmedAllocationChecked, setIsConfirmedAllocationChecked] = useState(false);
  const [isRejectedChecked, setIsRejectedChecked] = useState(false);
  const [isRejectedAllocationChecked, setIsRejectedAllocationChecked] = useState(false);
  const [isMaturedChecked, setIsMaturedChecked] = useState(false);
  const [isMaturedAllocationChecked, setIsMaturedAllocationChecked] = useState(false);
  const [isTerminatedChecked, setIsTerminatedChecked] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [analysisValueDate, setAnalysisValueDate] = useState(new Date().toISOString().split("T")[0]);
  const analysisTargetPercent = parseFloat(selectedOrder?.targetPercentage) || 0;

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
          <EQInternalOrdersListGrid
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
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Order Details</Tab>
              <Tab>Analysis</Tab>
              <Tab>View Options</Tab>
            </TabList>

            <TabPanel>
              <Tabs forceRenderTabPanel>

                <div className="">
                <div className="">
                  <div className="ml-10 mb-10">
    <OrderDetailsTexts2
                  name="Custodial group."
                  value={selectedOrder?.custodialGroupName
                        || "-"}
     
                />
                <OrderDetailsTexts2
                  name="Order type"
                  value={selectedOrder?.orderTypeName?.toString() || "-"}
                />


                <OrderDetailsTexts2
                  name="Counter"
                  value={selectedOrder?.counterName?.toString() || "-"}
                  name2="Expiry Date"
                  value2={selectedOrder?.expiryDate?.toString() || "-"}
                />

                <OrderDetailsTexts2
                  name="Required shares"
                  value={selectedOrder?.requiredQuantity?.toString() || ""}
                  name2="Allocated"
                  value2={selectedOrder?.orderAllocatedValue || count.currency}
                />
                <OrderDetailsTexts2
                  name="Required Value"
                  value={selectedOrder?.requiredValue || "0"}
                  name2="Allocated"
                  value2={selectedOrder?.orderAllocatedValue?.toString() || "0"}
                />
                <OrderDetailsTexts2
                  name="UnAllocated Value"
                  value={selectedOrder?.orderUnAllocatedValue || ""}
              
                />

                     <OrderDetailsTexts2
                  name="Fulfilled Quantity"
                  value={selectedOrder?.fulFilledQuantity || "0"}
                  name2="Fulfilled Value"
                  value2={selectedOrder?.fulfilledValue?.toString() || "0"}
                />
             
                <OrderDetailsTexts2
                              name="Broker"
                              value={selectedOrder?.stockBrokerName || ""}
                          
                            />
                  </div>
                  </div>
                      <div className="w-210 ">
                  <EQInternalOrderAllocationItemListGrid
                    onSelectOrder={setSelectedOrder}
                    selectedOrderId={selectedOrder?.id}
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
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
                  </div>
            
              

            

              </Tabs>
            </TabPanel>   

            <TabPanel>
              <div style={{ padding: "8px 10px", fontSize: "12px" }}>
                {/* Row 1: Counter + Run button */}
                <div style={{ display: "flex", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ width: "80px", color: "#6b7280", flexShrink: 0 }}>Counter</span>
                  <span style={{ fontWeight: "600", flex: 1 }}>{selectedOrder?.counterName || "-"}</span>
                  <ShadcnButton
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                    style={{ marginRight: "8px" }}
                    onClick={() => console.log("Run analysis")}
                  >
                    Run
                  </ShadcnButton>
                </div>

                {/* Row 2: Value Date + Target % */}
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ width: "80px", color: "#6b7280", flexShrink: 0 }}>Value Date</span>
                  <input
                    type="date"
                    value={analysisValueDate}
                    onChange={e => setAnalysisValueDate(e.target.value)}
                    style={{
                      height: "22px",
                      fontSize: "12px",
                      border: "1px solid #aaa",
                      padding: "0 4px",
                      boxSizing: "border-box",
                      width: "130px",
                    }}
                  />
                  <span style={{ color: "#6b7280", flexShrink: 0 }}>Target %</span>
                  <ProgressBar
                    animateOnRender={true}
                    baseBgColor="#e0e0de"
                    height="15px"
                    width={150}
                    completed={parseFloat(analysisTargetPercent) || 0}
                  />
                </div>

              
              </div>
            </TabPanel>
            
            <TabPanel>
              <Tabs forceRenderTabPanel>
                <div>
                  <InLineCheckFieldsFields
                    name="Show placed orders"
                    checked={isConfirmedChecked}
                    onCheckedChange={setIsConfirmedChecked}
                    name2="Show purchased orders"
                    checked2={isConfirmedAllocationChecked}
                    onCheckedChange2={setIsConfirmedAllocationChecked} 
                  />
                </div>

                   <div>
                  <InLineCheckFieldsFields
                    name="Show sell orders"
                    checked={isRejectedChecked}
                    onCheckedChange={setIsRejectedChecked} 
                    name2="Show expired orders"
                    checked2={isRejectedAllocationChecked}
                    onCheckedChange2={setIsRejectedAllocationChecked} 
                  />
                </div>

                <div className="ml-40">
                  <CheckBoxFields
                    name="Show only broker's notes for this custodial"
                    checked={isFilterChecked}
                    onCheckedChange={setIsFilterChecked} // Pass the setter
                  />
                </div>
               
                   <div>
                  <InLineCheckFieldsFields
                      name="Show My Deals Only"
                    checked={isMaturedAllocationChecked}
                    onCheckedChange={setIsMaturedAllocationChecked} 
                        name2="Show Terminated Allocations"
                    checked2={isTerminatedChecked}
                    onCheckedChange2={setIsTerminatedChecked} 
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
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default EQInternalOrders;
