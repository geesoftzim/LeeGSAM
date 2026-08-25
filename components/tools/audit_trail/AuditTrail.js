import React, { useState } from "react";

import SplitPane from "react-split-pane";
import "./AuditTrail.css";

import IconRow from "../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../orders/ProgressBarItem1";

import OrderDetailsTexts from "../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../../orders/OrderDetailsTexts3InRow";
import InLineCheckFieldsFields from "../../orders/InLineCheckFieldsFields";
import AuditTrailListGrid  from "./AuditTrailListGrid";
import AuditTrailDetailsListGrid  from "./AuditTrailDetailsListGrid";


import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

const AuditTrail = () => {
  const [selectedOrder, setSelectedOrder] = React.useState(null);
  const count = useSelector((state) => state.counter.value);

  const today = new Date().toISOString().split("T")[0];
  const fiveYearsAgo = new Date(new Date().setFullYear(new Date().getFullYear() - 5)).toISOString().split("T")[0];
  const [auditStartDate, setAuditStartDate] = useState(fiveYearsAgo);
  const [auditEndDate, setAuditEndDate] = useState(today);
  const [auditSelectedItem, setAuditSelectedItem] = useState(null);

  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <AuditTrailListGrid
            onSelectOrder={setSelectedOrder}
            startDate={auditStartDate}
            endDate={auditEndDate}
            selectedItem={auditSelectedItem}
          />
        </div>
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>Audit Trail Details</Tab>
            </TabList>
            <TabPanel>
              <AuditTrailDetailsListGrid
                onSelectOrder={setSelectedOrder}
                selectedOrder={selectedOrder}
                startDate={auditStartDate}
                endDate={auditEndDate}
                selectedItem={auditSelectedItem}
                onStartDateChange={setAuditStartDate}
                onEndDateChange={setAuditEndDate}
                onItemSelect={setAuditSelectedItem}
              />
            </TabPanel>
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default AuditTrail;
