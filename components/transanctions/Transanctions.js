import React, { useState, useEffect } from "react";
import SplitPane from "react-split-pane";
import "./Transanctions.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts from "../orders/OrderDetailsTexts";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import EQTransListGrid from "./EQTransListGrid";
import { useSelector } from "react-redux";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Transanctions = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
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
             <EQTransListGrid
            onSelectOrder={setSelectedOrder}
            selectedOrder={selectedOrder}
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
                        <Tab>Order Details</Tab>
                        <Tab>View Options</Tab>
                      </TabList>
                      <TabPanel>
                        <Tabs forceRenderTabPanel>
                              <div className="right-pane-section">
           
            <div className="transaction-details-scroll">
              <OrderDetailsTexts
                value={selectedOrder?.id || "N/A"}
                name="Transaction ID"
              />
              <OrderDetailsTexts
                value={selectedOrder?.date || "N/A"}
                name="Date"
              />
              <OrderDetailsTexts
                value={selectedOrder?.transactionTypeName || "N/A"}
                name="Transaction Type"
              />
              <OrderDetailsTexts2
                name="Debit Amount"
                value={selectedOrder?.debitAmount?.toString() || "0"}
                name2="Credit Amount"
                value2={selectedOrder?.creditAmount?.toString() || "0"}
              />
              <OrderDetailsTexts
                value={selectedOrder?.currCode || "N/A"}
                name="Currency"
              />
              <OrderDetailsTexts2
                name="Currency Debit Amount"
                value={selectedOrder?.currencyDebitAmount?.toString() || "0"}
                name2="Currency Credit Amount"
                value2={selectedOrder?.currencyCreditAmount?.toString() || "0"}
              />
              <OrderDetailsTexts
                value={selectedOrder?.currencyConversionRate?.toString() || "0"}
                name="Currency Conversion Rate"
              />
              <OrderDetailsTexts
                value={selectedOrder?.amount?.toString() || "0"}
                name="Amount"
              />
              <OrderDetailsTexts
                value={selectedOrder?.longName || "N/A"}
                name="Client Name"
              />
              <OrderDetailsTexts2
                name="Client No."
                value={selectedOrder?.clientNo || "N/A"}
                name2="Search Name"
                value2={selectedOrder?.searchName || "N/A"}
              />
              <OrderDetailsTexts2
                name="Account ID"
                value={selectedOrder?.accountID || "N/A"}
                name2="Account No."
                value2={selectedOrder?.accountNo || "N/A"}
              />
              <OrderDetailsTexts2
                name="Balancing Account ID"
                value={selectedOrder?.balancingAccountID || "N/A"}
                name2="Balancing Account Name"
                value2={selectedOrder?.balancingAccountName || "N/A"}
              />
              <OrderDetailsTexts2
                name="Balancing Account No."
                value={selectedOrder?.balAccountNo || "N/A"}
                name2="Balancing Bank"
                value2={selectedOrder?.balBank || "N/A"}
              />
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

export default Transanctions;