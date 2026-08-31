import React, { useCallback, useEffect, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  FilterRow,
  SearchPanel,
  Selection,
  Scrolling,
  Paging,
} from "devextreme-react/data-grid";
import axios from "axios";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

// Props:
//   inputed  — search string (triggers fetch when it changes)
//   onSelect — called with the selected row object when a row is clicked

function MMPlacementCounterSearchGrid({ inputed, onSelect }) {
  const [apiData,       setApiData]       = useState([]);
  const [isVisible,     setIsVisible]     = useState(true);

  useEffect(() => {
    if (!inputed?.trim()) return;
    setIsVisible(true);

    const fetchData = async () => {
      try {
        const payload = {
          searchString:      inputed,
          valueDate:         new Date().toISOString(),
          mmAllowAllocation: true,
          currencyID:        0,
        };
        const response = await axios.post(
          getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH),
          payload,
          { headers: { "Content-Type": "application/json" } }
        );
        setApiData(response.data?.data || []);
      } catch (e) {
        console.error("MMPlacementCounterSearchGrid fetch error:", e);
      }
    };

    fetchData();
  }, [inputed]);

  const onSelectionChanged = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((row) => {
      setIsVisible(false);
      if (onSelect) onSelect(row);
    });
  }, [onSelect]);

  if (!isVisible) return null;

  return (
    <DataGrid
      dataSource={apiData}
      keyExpr="id"
      showBorders={false}
      hoverStateEnabled
      height={200}
      allowColumnResizing
      columnAutoWidth
      onSelectionChanged={onSelectionChanged}
      style={{ fontSize: 12, marginTop: 4 }}
    >
      <Selection mode="single" />
      <Scrolling mode="virtual" />
      <Paging enabled={false} />
      <FilterRow visible />
      <SearchPanel visible />
      <ColumnFixing enabled />
      <ColumnChooser enabled mode="select" />
      <Column dataField="accountNo"       caption="Account No."  width={120} />
      <Column dataField="name"            caption="Name" />
      <Column dataField="currCode"        caption="Currency"     width={80} />
      <Column dataField="accountTypeName" caption="Type"         width={100} />
      <Column dataField="actualBalance"   caption="Actual Bal."  width={110} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
      <Column dataField="availableBalance" caption="Avail. Bal." width={110} dataType="number" format={{ type: "fixedPoint", precision: 2 }} />
    </DataGrid>
  );
}

export default MMPlacementCounterSearchGrid;
