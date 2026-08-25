import React, { useState, useEffect, useCallback } from "react";

import SplitPane from "react-split-pane";

import IconRow from "../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../orders/ProgressBarItem";
import ProgressBarItem1 from "../orders/ProgressBarItem1";
import "./MMOrderAllocation.css";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import MMPlacementListGrid from "./MMOrderAllocationListGrid";
import MMOrderAllocationItemListGrid from "./MMOrderAllocationItemListGrid";
import { useSelector } from "react-redux";
import MMOrderAllocationListGrid from "./MMOrderAllocationListGrid";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const fmt2 = (v) => v != null ? Number(v).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-";

const MMOrderAllocation = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [orderDetail,   setOrderDetail]   = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const count = useSelector((state) => state.counter.value);

  const loadOrderDetail = useCallback(async (id) => {
    if (!id) return;
    setLoadingDetail(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.MONEYMARKET.ALLOCATION_ORDER_VIEW), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ AllocationOrderID: id }),
      });
  
      const json = await res.json();
      setOrderDetail(json?.data?.[0] ?? null);
    } catch (e) {
      console.error("❌ AllocationOrderView error:", e);
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedOrder?.id) loadOrderDetail(selectedOrder.id);
    else setOrderDetail(null);
  }, [selectedOrder?.id, loadOrderDetail]);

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
          <MMOrderAllocationListGrid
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
              <Tab>Allocation Order Details</Tab>

              <Tab>View Options</Tab>
            </TabList>
            <TabPanel>
              <div className="">
                <div className="">
                  <div style={{ padding: "8px 12px", fontSize: 12 }}>
                    {loadingDetail && <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>Loading…</div>}

                    {/* Row 1: Order No. | Bond */}
                    <div style={{ display: "flex", marginBottom: 3 }}>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 90, color: "#555", flexShrink: 0 }}>Order No.</span>
                        <span style={{ fontWeight: 600 }}>{orderDetail?.orderNo || "-"}</span>
                      </div>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 110, color: "#555", flexShrink: 0 }}>Bond</span>
                        <span>{orderDetail?.bondID || "-"}</span>
                      </div>
                    </div>

                    {/* Row 2: Counterparty — full width */}
                    <div style={{ display: "flex", marginBottom: 3 }}>
                      <span style={{ width: 90, color: "#555", flexShrink: 0 }}>Counterparty</span>
                      <span style={{ fontWeight: 600 }}>
                        {orderDetail ? `${orderDetail.counterpartyName || ""} - ${orderDetail.orderNo || ""}` : "-"}
                      </span>
                    </div>

                    {/* Row 3: Value Date | Confirmed Amt. */}
                    <div style={{ display: "flex", marginBottom: 3 }}>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 90, color: "#555", flexShrink: 0 }}>Value Date</span>
                        <span>
                          {orderDetail?.valueDate
                            ? new Date(orderDetail.valueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                            : "-"}
                        </span>
                      </div>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 110, color: "#555", flexShrink: 0 }}>Confirmed Amt.</span>
                        <span>{fmt2(orderDetail?.confirmedRequiredAmount)}</span>
                      </div>
                    </div>

                    {/* Row 4: Deal Type | Total Amount */}
                    <div style={{ display: "flex", marginBottom: 3 }}>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 90, color: "#555", flexShrink: 0 }}>Deal Type</span>
                        <span>{orderDetail?.dealType != null ? orderDetail.dealType : "-"}</span>
                      </div>
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 110, color: "#555", flexShrink: 0 }}>Total Amount</span>
                        <span>{fmt2(orderDetail?.assetValue)}</span>
                      </div>
                    </div>

                    {/* Row 5: (empty) | Currency */}
                    <div style={{ display: "flex", marginBottom: 3 }}>
                      <div style={{ flex: 1 }} />
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 110, color: "#555", flexShrink: 0 }}>Currency</span>
                        <span style={{ fontWeight: 600 }}>{selectedOrder?.currCode || "-"}</span>
                      </div>
                    </div>

                    {/* Row 6: (empty) | Arr. Fee Rate */}
                    <div style={{ display: "flex", marginBottom: 8 }}>
                      <div style={{ flex: 1 }} />
                      <div style={{ flex: 1, display: "flex" }}>
                        <span style={{ width: 110, color: "#555", flexShrink: 0 }}>Arr. Fee Rate</span>
                        <span>{fmt2(selectedOrder?.arrangementFeeRate)}</span>
                      </div>
                    </div>

                    {/* Checkboxes */}
                    <div style={{ display: "flex", gap: 20, marginTop: 6 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <input type="checkbox" checked={orderDetail?.placed || false} readOnly /> Placed
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <input type="checkbox" checked={orderDetail?.confirmed || false} readOnly /> Confirmed
                      </label>
                      <label style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <input type="checkbox" checked={orderDetail?.rejected || false} readOnly /> Rejected
                      </label>
                    </div>
                  </div>
                </div>

                <div className="w-210 ">
                  <MMOrderAllocationItemListGrid
                    onSelectOrder={setSelectedOrder}
                    selectedOrder={orderDetail ?? selectedOrder}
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
            </TabPanel>

            <TabPanel>
              <Tabs forceRenderTabPanel>
                <div className="ml-36">
                  <div>
                    <CheckBoxFields
                      name="Show Confirmed Deals"
                      checked={isConfirmedChecked}
                      onCheckedChange={setIsConfirmedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show Rejected Deals"
                      checked={isRejectedChecked}
                      onCheckedChange={setIsRejectedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show Matured Deals"
                      checked={isMaturedChecked}
                      onCheckedChange={setIsMaturedChecked}
                    />
                  </div>

                  <div>
                    <CheckBoxFields
                      name="Show My Deals Only"
                      checked={isMaturedAllocationChecked}
                      onCheckedChange={setIsMaturedAllocationChecked}
                    />
                  </div>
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

export default MMOrderAllocation;
