import React, { useState, useEffect } from "react";

import SplitPane from "react-split-pane";
import "./PriceInput.css";

import IconRow from "../../../../buttons/IconRow";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import ProgressBarItem from "../../../../orders/ProgressBarItem";
import ProgressBarItem1 from "../../../../orders/ProgressBarItem1";

import OrderDetailsTexts from "../../../../orders/OrderDetailsTexts";
import InLineDatePickerFields from "../../../../orders/InLineDatePickerFields";
import OrderDetailsTexts2 from "../../../../orders/OrderDetailsTexts2";
import CheckBoxFields from "../../../../orders/CheckBoxFields";
import OrderDetailsTexts3InRow from "../../../../orders/OrderDetailsTexts3InRow";
import InLineCheckFieldsFields from "../../../../orders/InLineCheckFieldsFields";
import PriceInputListGrid  from "./PriceInputListGrid";

import { useSelector } from "react-redux";
import { is } from "zod/v4/locales";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const PriceInput = () => {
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

  // Refetch grid whenever filter checkbox changes
  useEffect(() => {
    // This will trigger MMPlacementListGrid to refetch with updated filters
    console.log("Filter checkbox changed:", isFilterChecked);
  }, [isFilterChecked]);

  return (
    <div className="orders-container">

          <Card className="shadow-lg">
             

              <CardContent className="space-y-4">
                              <div className="mt-3">
                          <PriceInputListGrid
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
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
       
    </div>
  );
};

export default PriceInput;
