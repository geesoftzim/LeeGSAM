import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import "./Journals.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import JournalsListGrid from "./JournalsListGrid";
import JournalsAdd from "./JournalsAdd";
import { useSelector } from "react-redux";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Journals = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const count = useSelector((state) => state.counter.value);

  const [isFilterChecked, setIsFilterChecked] = useState(true);
  const [isConfirmedChecked, setIsConfirmedChecked] = useState(true);
  const [isRejectedChecked, setIsRejectedChecked] = useState(true);
  const [isUnsettledChecked, setIsUnsettledChecked] = useState(false);
  const [isSettledChecked, setIsSettledChecked] = useState(false);
  const [clientTypeValue, setClientTypeValue] = useState("");
  const [custodialGroupValue, setCustodialGroupValue] = useState("");
  const [isDateRangeChecked, setIsDateRangeChecked] = useState(false);
  const [fromDate, setFromDate] = useState(new Date().toISOString().split("T")[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split("T")[0]);
  const [isLastDaysChecked, setIsLastDaysChecked] = useState(false);
  const [lastDays, setLastDays] = useState(5);

  if (showAdd) {
    return (
      <JournalsAdd onClose={() => setShowAdd(false)} />
    );
  }

  return (
    <div className="transactions-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={750}>
        <div className="left-pane-grid">

          
          

          {/*<Card className="shadow-lg">
              <CardHeader>
                <CardTitle>TRANSACTIONS</CardTitle>
               
              </CardHeader>

              <CardContent className="space-y-4">
              
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>*/}
             <JournalsListGrid
            onSelectOrder={setSelectedOrder}
            selectedOrder={selectedOrder}
            onNew={() => setShowAdd(true)}
            filters={{
              applyFilter: isFilterChecked,
              showConfirmed: isConfirmedChecked,
              showRejected: isRejectedChecked,
              showUnsettled: isUnsettledChecked,
              showSettled: isSettledChecked,
              fromDate: fromDate,
              toDate: toDate
            }}
          />
          
        </div>
        <div>

            <Tabs  defaultIndex={0}>
                      <TabList>
                        <Tab>Details</Tab>
                        <Tab>View Options</Tab>
                      </TabList>
                      <TabPanel>
                        <Tabs forceRenderTabPanel>
                              <div className="right-pane-section">
           
            <div className="transaction-details-scroll">
              <OrderDetailsTexts name="Transaction Type"       value={selectedOrder?.transctionTypeName    || "N/A"} />
              <OrderDetailsTexts name="Amount"                 value={selectedOrder?.amount?.toString()    || "0"} />
              <OrderDetailsTexts name="Credit Amount"          value={selectedOrder?.creditAmount?.toString() || "0"} />
              <OrderDetailsTexts name="Debit Amount"           value={selectedOrder?.debitAmount?.toString()  || "0"} />
              <OrderDetailsTexts name="Source Acc. Name"       value={selectedOrder?.longName              || "N/A"} />
              <OrderDetailsTexts name="Source Acc. No."        value={selectedOrder?.accountNo             || "N/A"} />
              <OrderDetailsTexts name="Bal. Acc. No."          value={selectedOrder?.longAccountNo         || "N/A"} />
              <OrderDetailsTexts name="User Name"              value={selectedOrder?.userName              || "N/A"} />
              <OrderDetailsTexts name="Confirmed"              value={selectedOrder?.confirmed ? "Yes" : "No"} />
              <OrderDetailsTexts name="Rejected"               value={selectedOrder?.rejected  ? "Yes" : "No"} />
              <OrderDetailsTexts name="Payment Type"           value={selectedOrder?.paymentTypeName       || "N/A"} />
              <OrderDetailsTexts name="Value Date"             value={selectedOrder?.valueDate             || "N/A"} />
              <OrderDetailsTexts name="Source Acc. Type"       value={selectedOrder?.accountTypeName       || "N/A"} />
              <OrderDetailsTexts name="Source Client No."      value={selectedOrder?.clientNo              || "N/A"} />
              <OrderDetailsTexts name="Bal. Acc. Client No."   value={selectedOrder?.balancingAccountClientNo || "N/A"} />
              <OrderDetailsTexts name="Bal. Acc. Type"         value={selectedOrder?.balancingAccountTypeName || "N/A"} />
              <OrderDetailsTexts name="Creation Date"          value={selectedOrder?.date                  || "N/A"} />
              <OrderDetailsTexts name="No."                    value={selectedOrder?.id?.toString()        || "N/A"} />
              <OrderDetailsTexts name="Comment"                value={selectedOrder?.instruction           || "N/A"} />
            </div>
          </div>
                        </Tabs>
                      </TabPanel>
                      <TabPanel>
                        <div style={{ fontSize: '12px' }}>
                          {/* Filter Options section */}
                          <div style={{ background: '#b0b8c4', padding: '3px 8px', fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #8a94a0' }}>Filter Options</div>
                          <div style={{ padding: '6px 12px', background: '#fff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                id="showConfirmed"
                                checked={isConfirmedChecked}
                                onChange={e => setIsConfirmedChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="showConfirmed" style={{ cursor: 'pointer' }}>Show confirmed transactions</label>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                id="showRejected"
                                checked={isRejectedChecked}
                                onChange={e => setIsRejectedChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="showRejected" style={{ cursor: 'pointer' }}>Show rejected transactions</label>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                id="showUnsettled"
                                checked={isUnsettledChecked}
                                onChange={e => setIsUnsettledChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="showUnsettled" style={{ cursor: 'pointer', marginRight: '6px', whiteSpace: 'nowrap' }}>Show only transactions for this client type</label>
                              <input
                                type="text"
                                value={clientTypeValue}
                                onChange={e => setClientTypeValue(e.target.value)}
                                style={{ height: '20px', fontSize: '11px', border: '1px solid #aaa', padding: '0 4px', width: '100px', boxSizing: 'border-box' }}
                              />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                id="showSettled"
                                checked={isSettledChecked}
                                onChange={e => setIsSettledChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="showSettled" style={{ cursor: 'pointer', marginRight: '6px', whiteSpace: 'nowrap' }}>Show only transactions for this custodial group</label>
                              <input
                                type="text"
                                value={custodialGroupValue}
                                onChange={e => setCustodialGroupValue(e.target.value)}
                                style={{ height: '20px', fontSize: '11px', border: '1px solid #aaa', padding: '0 4px', width: '100px', boxSizing: 'border-box' }}
                              />
                            </div>
                          </div>

                          {/* Transaction dates section */}
                          <div style={{ background: '#b0b8c4', padding: '3px 8px', fontWeight: 'bold', fontSize: '12px', borderBottom: '1px solid #8a94a0' }}>Transaction dates</div>
                          <div style={{ padding: '6px 12px', background: '#fff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px', flexWrap: 'wrap', gap: '4px' }}>
                              <input
                                type="checkbox"
                                id="dateRange"
                                checked={isDateRangeChecked}
                                onChange={e => setIsDateRangeChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="dateRange" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>Show transactions with value dates between</label>
                              <input
                                type="date"
                                value={fromDate}
                                onChange={e => setFromDate(e.target.value)}
                                disabled={!isDateRangeChecked}
                                style={{ height: '20px', fontSize: '11px', border: '1px solid #aaa', padding: '0 4px', width: '120px', boxSizing: 'border-box' }}
                              />
                              <span style={{ whiteSpace: 'nowrap', color: '#555' }}>and...</span>
                              <input
                                type="date"
                                value={toDate}
                                onChange={e => setToDate(e.target.value)}
                                disabled={!isDateRangeChecked}
                                style={{ height: '20px', fontSize: '11px', border: '1px solid #aaa', padding: '0 4px', width: '120px', boxSizing: 'border-box' }}
                              />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                              <input
                                type="checkbox"
                                id="lastDays"
                                checked={isLastDaysChecked}
                                onChange={e => setIsLastDaysChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="lastDays" style={{ cursor: 'pointer', whiteSpace: 'nowrap', marginRight: '6px' }}>Show transactions with value dates in the last</label>
                              <input
                                type="number"
                                value={lastDays}
                                onChange={e => setLastDays(Number(e.target.value))}
                                disabled={!isLastDaysChecked}
                                min={1}
                                style={{ height: '20px', fontSize: '11px', border: '1px solid #aaa', padding: '0 4px', width: '48px', boxSizing: 'border-box' }}
                              />
                              <span style={{ marginLeft: '4px', color: '#555' }}>days</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginTop: '6px' }}>
                              <input
                                type="checkbox"
                                id="applyFilter"
                                checked={isFilterChecked}
                                onChange={e => setIsFilterChecked(e.target.checked)}
                                style={{ marginRight: '6px' }}
                              />
                              <label htmlFor="applyFilter" style={{ cursor: 'pointer', fontWeight: 'bold' }}>Apply Filter</label>
                            </div>
                          </div>
                        </div>
                      </TabPanel>
                    </Tabs>

     

        </div>
      </SplitPane>
    </div>
  );
};

export default Journals;