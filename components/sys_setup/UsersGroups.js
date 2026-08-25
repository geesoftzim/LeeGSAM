import { useState } from "react";
import SplitPane from "react-split-pane";
import "./UsersListgrid.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import OrderDetailsTexts2 from "../orders/OrderDetailsTexts2";
import InLineCheckFieldsFields from "../orders/InLineCheckFieldsFields";
import UsersGroupsListgrid from "./UsersGroupsListgrid";
import UsersGroupsPermissonsListgrid from "./UsersGroupsPermissonsListgrid";
import UsersGroupsUserListgrid from "./UsersGroupsUserListgrid";

const UsersGroups = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);

  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={350}>
        <div className="left-pane-grid">
          <UsersGroupsListgrid onSelectOrder={setSelectedOrder} />
        </div>
        <div>
          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>User Group Details</Tab>
              <Tab>Permissions</Tab>
              <Tab>Group Users</Tab>
            </TabList>

            <TabPanel>
              <OrderDetailsTexts2 name="Name"        value={selectedOrder?.name        || "-"} />
              <OrderDetailsTexts2 name="Description" value={selectedOrder?.description || "-"} />
              <OrderDetailsTexts2 name="Limit"       value={selectedOrder?.limit       ?? "-"} />
              <OrderDetailsTexts2 name="Max Placements" value={selectedOrder?.maximumTotalPlacements ?? "-"} />
              <OrderDetailsTexts2 name="Status"      value={selectedOrder?.status      ?? "-"} />

              <InLineCheckFieldsFields
                name="Active"     checked={selectedOrder?.active              || false}
                name2="Admin"     checked2={selectedOrder?.admin              || false}
              />
              <InLineCheckFieldsFields
                name="Equities"   checked={selectedOrder?.equities            || false}
                name2="Money Market" checked2={selectedOrder?.moneyMarket     || false}
              />
              <InLineCheckFieldsFields
                name="Unit Trusts" checked={selectedOrder?.uniTrusts          || false}
                name2="Sec. Admin" checked2={selectedOrder?.securityAdministrator || false}
              />
              <InLineCheckFieldsFields
                name="Orphan"     checked={selectedOrder?.orphan              || false}
              />
            </TabPanel>

            <TabPanel>
              <div className="w-210 mt-3 ml-3">
                <UsersGroupsPermissonsListgrid
                  userGroupID={selectedOrder?.id}
                />
              </div>
            </TabPanel>

            <TabPanel>
              <div className="w-210 mt-3 ml-3">
                <UsersGroupsUserListgrid
                  userGroupID={selectedOrder?.id}
                />
              </div>
            </TabPanel>
          </Tabs>
        </div>
      </SplitPane>
    </div>
  );
};

export default UsersGroups;
