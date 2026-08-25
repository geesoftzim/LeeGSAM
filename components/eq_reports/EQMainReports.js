import { useState, useCallback, useEffect } from "react";
import SplitPane from "react-split-pane";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import API_CONFIG2, { getApiUrl2 } from "@/config/apiConfig2";
import { Button } from "@/components/ui/button";
import { Button as ShadcnButton } from "@/components/ui/button";
import { FaPrint, FaSearch, FaTimes } from "react-icons/fa";
import { Loader2 } from "lucide-react";
import Modal from "react-modal";
import {
  DataGrid,
  Column,
  Selection,
  FilterRow,
  SearchPanel,
  Scrolling,
} from "devextreme-react/data-grid";

if (typeof window !== "undefined" && document.getElementById("__next")) {
  Modal.setAppElement("#__next");
}

// ── Report list ───────────────────────────────────────────────────────────────
const REPORTS = [
  "Account Balances Summary",
  "Allocations",
  "Broker Deals",
  "Capital Gains",
  "Client Holdings",
  "Client List",
  "Dividends",
  "History Report",
  "Management Fees",
  "NMI Rebates",
  "NMI Rebates By Broker",
  "Organisation Holdings",
  "Share Movement",
  "Take On",
  "Trial Balance",
  "Withdrawals & Deposits",
];

const today = new Date().toISOString().slice(0, 10);
const firstOfMonth = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
})();

// ── Filter field definitions per report ──────────────────────────────────────
// type: "select-all" | "date" | "radio" | "checkbox"
const REPORT_FILTER_CONFIGS = {
  "Client List": [
    { type: "select-all", label: "Portfolio",       field: "portfolio",      allField: "allPortfolio",      optKey: "CounterpartyType" },
    { type: "select-all", label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "date",       label: "Start Date",      field: "startDate" },
    { type: "date-extra", label: "End Date",         field: "endDate",        extraField: "useCreationDate", extraLabel: "Use Creation Date" },
    { type: "radio",      label: "Order",            field: "order",          options: ["Last Name", "Client No"] },
  ],
  "Account Balances Summary": [
    { type: "select-all", label: "Portfolio",       field: "portfolio",      allField: "allPortfolio",      optKey: "CounterpartyType" },
    { type: "select-all", label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "select-all", label: "Account Type",    field: "accountType",    allField: "allAccountType",    optKey: "AccountType" },
    { type: "select-all", label: "Currency",        field: "currency",       allField: "allCurrency",       optKey: "Currency" },
    { type: "date",       label: "Start Date",      field: "startDate" },
    { type: "date",       label: "End Date",        field: "endDate" },
  ],
  "Allocations": [
    { type: "date",  label: "Value Date", field: "valueDate" },
    { type: "radio", label: "Type",       field: "type", options: ["All Allocations", "Outstanding", "Pending", "Settled"] },
  ],
  "Broker Deals": [
    { type: "select-all",   label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "select-all",   label: "Broker",          field: "broker",         allField: "allBroker",         optKey: "StockBroker" },
    { type: "select-all",   label: "Counter",         field: "counter",        allField: "allCounter",        optKey: "ParamsCounter" },
    { type: "select-all",   label: "Deal Type",       field: "dealType",       allField: "allDealType",       optKey: "ExternalOrderType" },
    { type: "date",         label: "Start Date",      field: "startDate",      defaultValue: firstOfMonth },
    { type: "date",         label: "End Date",        field: "endDate" },
    { type: "radio",        label: "Order By",        field: "orderBy",        options: ["Value Date", "Posting Date"] },
    { type: "checkbox-row", items: [
      { field: "showConfirmed",     label: "Show Confirmed",      defaultChecked: true },
      { field: "showUnconfirmed",   label: "Show Unconfirmed",    defaultChecked: true },
      { field: "showUnsettledOnly", label: "Show unsettled only", defaultChecked: false },
    ]},
  ],
  "Withdrawals & Deposits": [
    { type: "date",   label: "Start Date", field: "startDate", defaultValue: firstOfMonth },
    { type: "date",   label: "End Date",   field: "endDate" },
    { type: "select", label: "Currency",   field: "currency",  optKey: "Currency" },
  ],
  "Take On": [
    { type: "select-all",  label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "select-all",  label: "Counter",         field: "counter",        allField: "allCounter",        optKey: "ParamsCounter" },
    { type: "checkbox-row", items: [
      { field: "showTakeOns",          label: "Show Take Ons",          defaultChecked: true  },
      { field: "showMinusCertificates",label: "Show Minus Certificates", defaultChecked: false },
    ]},
    { type: "date",   label: "Start Date", field: "startDate", defaultValue: firstOfMonth },
    { type: "date",   label: "End Date",   field: "endDate" },
    { type: "select", label: "Currency",   field: "currency",  optKey: "Currency" },
  ],
  "Share Movement": [
    { type: "select-all", label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "select-all", label: "Counter",         field: "counter",        allField: "allCounter",        optKey: "ParamsCounter" },
    { type: "date",       label: "Start Date",      field: "startDate",      defaultValue: firstOfMonth },
    { type: "date",       label: "End Date",        field: "endDate" },
    { type: "checkbox",   label: "",                field: "groupByClient",  checkLabel: "Group by client" },
  ],
  "Organisation Holdings": [
    { type: "select-all", label: "Portfolio",       field: "portfolio",      allField: "allPortfolio",      optKey: "CounterpartyType" },
    { type: "select-all", label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "date",       label: "Value Date",      field: "valueDate" },
    { type: "checkbox",   label: "",                field: "groupBySector",  checkLabel: "Group by sector" },
  ],
  "NMI Rebates By Broker": [
    { type: "select-all", label: "Broker",      field: "broker",     allField: "allBroker",     optKey: "StockBroker" },
    { type: "date",       label: "Start Date",  field: "startDate",  defaultValue: firstOfMonth },
    { type: "date",       label: "End Date",    field: "endDate" },
    { type: "select",     label: "Currency",    field: "currency",   optKey: "Currency" },
  ],
  "NMI Rebates": [
    { type: "date",   label: "Start Date", field: "startDate", defaultValue: firstOfMonth },
    { type: "date",   label: "End Date",   field: "endDate" },
    { type: "select", label: "Currency",   field: "currency",  optKey: "Currency" },
  ],
  "Dividends": [
    { type: "date",   label: "Start Date",    field: "startDate",    defaultValue: firstOfMonth },
    { type: "date",   label: "End Date",       field: "endDate" },
    { type: "select", label: "Dividend Type",  field: "dividendType", optKey: "ShareDividendType" },
  ],
  "Capital Gains": [
    {
      type: "client-picker", label: "Client", field: "clientID",
      searchUrl: getApiUrl(API_CONFIG.ORDERS.ACCOUNT_SEARCH),
      buildSearchPayload: (term) => ({
        accountTypeName: "",
        searchString:    term,
        valueDate:       new Date().toISOString(),
        eqAllowAllocation:   false,
        eqAllowTransaction:  true,
        eqAllowSettlement:   false,
        mmAllowPlacement:    false,
        mmAllowAllocation:   false,
        mmAllowTransaction:  false,
        mmAllowSettlement:   false,
        utAllowAllocation:   false,
        utAllowTransaction:  false,
        positiveBalances:    false,
        useCustodialGroup:   false,
        custodialGroup:      0,
        currencyID:          0,
        eqAllowStatement:    false,
        mmAllowStatement:    false,
        utAllowStatement:    false,
        prAllowAllocation:   false,
        prAllowTransaction:  false,
        prAllowSettlement:   false,
        prAllowStatement:    false,
        usedOnly:            false,
      }),
      searchColumns: [
        { field: "accountNo",      caption: "Account No" },
        { field: "name",           caption: "Name" },
        { field: "accountTypeName",caption: "Type" },
        { field: "currency",       caption: "Currency" },
        { field: "actualBalance",  caption: "Balance" },
      ],
    },
    { type: "date",          label: "Start Date", field: "startDate", defaultValue: firstOfMonth },
    { type: "date",          label: "End Date",   field: "endDate" },
    { type: "select-all",    label: "Deal Type",  field: "dealType",  allField: "allDealType",  optKey: "ExternalOrderType" },
    { type: "select",        label: "Currency",   field: "currency",                            optKey: "Currency" },
  ],
  "Client Holdings": [
    { type: "select-all", label: "Portfolio",       field: "portfolio",      allField: "allPortfolio",      optKey: "Portfolio" },
    { type: "select-all", label: "Custodial Group", field: "custodialGroup", allField: "allCustodialGroup", optKey: "CustodialGroup" },
    { type: "select-all", label: "Counter",         field: "counter",        allField: "allCounter",        optKey: "ParamsCounter" },
    { type: "date",       label: "Value Date",      field: "valueDate" },
    { type: "radio",      label: "Order",           field: "order",          options: ["By Counter", "By Client Name", "By Client No."] },
    { type: "radio",      label: "Counter Type",    field: "counterType",    options: ["All", "Listed", "Unlisted"] },
    { type: "select",     label: "Currency",        field: "currency",       optKey: "Currency" },
  ],
};

const DEFAULT_FILTER_CONFIG = [
  { type: "date", label: "Start Date", field: "startDate" },
  { type: "date", label: "End Date",   field: "endDate" },
];

const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
// Parse "YYYY-MM-DD" as local date to avoid UTC-midnight timezone shift
const fmtDate = (iso) => {
  if (!iso) return "";
  const [year, month, day] = iso.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

function buildDefaultValues(config) {
  const vals = {};
  config.forEach((f) => {
    if (f.type === "select-all") { vals[f.field] = ""; vals[f.allField] = false; }
    else if (f.type === "date")       vals[f.field] = f.defaultValue ?? today;
    else if (f.type === "date-extra") { vals[f.field] = f.defaultValue ?? today; vals[f.extraField] = false; }
    else if (f.type === "radio")        vals[f.field] = f.options[0];
    else if (f.type === "checkbox")     vals[f.field] = false;
    else if (f.type === "checkbox-row")  f.items.forEach((item) => { vals[item.field] = item.defaultChecked ?? false; });
    else if (f.type === "client-picker") { vals[f.field] = ""; vals[`${f.field}Name`] = ""; }
    else if (f.type === "select")        vals[f.field] = "";
  });
  return vals;
};

// ── Styles ────────────────────────────────────────────────────────────────────
const S = {
  container:    { display: "flex", height: "100%", overflow: "hidden", fontFamily: "Segoe UI, Arial, sans-serif", fontSize: 12 },
  leftPane:     { height: "100%", overflowY: "auto", borderRight: "1px solid #ccc", background: "#fff" },
  listItem:     { display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", cursor: "pointer", userSelect: "none", borderBottom: "1px solid #f0f0f0" },
  listItemSel:  { background: "#ddeeff" },
  icon:         { fontSize: 14, flexShrink: 0 },
  rightPane:    { flex: 1, padding: "14px 20px", background: "#f5f5f5", overflowY: "auto" },
  filterRow:    { display: "flex", alignItems: "center", gap: 8, marginBottom: 10, minHeight: 26 },
  label:        { width: 120, textAlign: "right", color: "#2a5298", flexShrink: 0, fontSize: 12 },
  select:       { width: 200, height: 24, fontSize: 12, border: "1px solid #aaa", background: "#fff", padding: "1px 4px" },
  input:        { width: 130, height: 22, fontSize: 12, border: "1px solid #aaa", background: "#fff", padding: "1px 4px" },
  chkLabel:     { display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer", color: "#333" },
  radioGroup:   { display: "flex", gap: 16 },
  radioLabel:   { display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer" },
  noReport:     { color: "#999", padding: 20, fontSize: 12 },
};

// ── Client picker modal ───────────────────────────────────────────────────────
const MS = {
  overlay:   { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" },
  modal:     { background: "#fff", borderRadius: 8, width: 620, maxWidth: "95vw", maxHeight: "80vh", display: "flex", flexDirection: "column", boxShadow: "0 8px 32px rgba(0,0,0,0.22)", outline: "none" },
  header:    { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid #e5e7eb", background: "#2a5298", borderRadius: "8px 8px 0 0" },
  title:     { color: "#fff", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 8 },
  closeBtn:  { background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 16, lineHeight: 1 },
  body:      { padding: 14, display: "flex", flexDirection: "column", gap: 10, flex: 1, overflow: "hidden" },
  searchRow: { display: "flex", gap: 8 },
  searchIn:  { flex: 1, height: 28, fontSize: 12, border: "1px solid #aaa", borderRadius: 4, padding: "0 8px" },
  searchBtn: { height: 28, padding: "0 14px", fontSize: 12, background: "#2a5298", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" },
  gridWrap:  { flex: 1, overflow: "hidden", minHeight: 0 },
};

const DEFAULT_CLIENT_SEARCH_COLUMNS = [
  { field: "id",                caption: "ID",             width: 60 },
  { field: "name",              caption: "Name" },
  { field: "custodialGroupName",caption: "Custodial Group" },
  { field: "emailAddress",      caption: "Email" },
  { field: "phoneNo",           caption: "Phone" },
];

function ClientPickerModal({ isOpen, onClose, onSelect, searchUrl, buildSearchPayload, searchColumns }) {
  const [inputValue, setInputValue]   = useState("");
  const [results, setResults]         = useState([]);
  const [searching, setSearching]     = useState(false);

  const doSearch = async (e) => {
    e?.preventDefault();
    const term = inputValue.trim();
    if (!term) return;
    setSearching(true);
    try {
      const url     = searchUrl || getApiUrl(API_CONFIG.CLIENT.CLIENT_SEARCH);
      const payload = buildSearchPayload
        ? buildSearchPayload(term)
        : {
            searchString:      term,
            client:            true,
            counterparty:      false,
            agent:             false,
            stockbroker:       false,
            bank:              false,
            transferSecretary: false,
            gratuityEmployer:  false,
            propertyManager:   false,
            evaluator:         false,
            conveyor:          false,
            custodian:         false,
          };
      const res = await fetch(url, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });
      const data = await res.json();
      setResults(Array.isArray(data?.data) ? data.data : []);
    } catch { setResults([]); }
    finally { setSearching(false); }
  };

  const handleClose = () => {
    setInputValue("");
    setResults([]);
    onClose();
  };

  const handleSelection = (e) => {
    const item = e.selectedRowsData?.[0];
    if (!item) return;
    onSelect({ id: item.id, name: item.name });
    handleClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      style={{ overlay: MS.overlay, content: MS.modal }}
      closeTimeoutMS={200}
    >
      <div style={MS.header}>
        <span style={MS.title}><FaSearch /> Client Search</span>
        <button style={MS.closeBtn} onClick={handleClose}><FaTimes /></button>
      </div>
      <div style={MS.body}>
        <form style={MS.searchRow} onSubmit={doSearch}>
          <input
            autoFocus
            style={MS.searchIn}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by name or ID…"
          />
          <button type="submit" style={MS.searchBtn} disabled={searching}>
            {searching ? "Searching…" : "Search"}
          </button>
        </form>
        {results.length > 0 && (
          <div style={MS.gridWrap}>
            <DataGrid
              dataSource={results}
              keyExpr="id"
              height={320}
              allowColumnResizing
              columnAutoWidth
              onSelectionChanged={handleSelection}
            >
              <Selection mode="single" />
              <FilterRow visible />
              <SearchPanel visible />
              <Scrolling mode="virtual" />
              {(searchColumns || DEFAULT_CLIENT_SEARCH_COLUMNS).map((col) => (
                <Column key={col.field} dataField={col.field} caption={col.caption} width={col.width} />
              ))}
            </DataGrid>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ── Filter panel ──────────────────────────────────────────────────────────────
function FilterPanel({ report }) {
  const params  = useSelector((state) => state.clientparams?.data || {});
  const config  = REPORT_FILTER_CONFIGS[report] || DEFAULT_FILTER_CONFIG;
  const [values, setValues] = useState(() => buildDefaultValues(config));
  const [loading, setLoading]             = useState(false);
  const [clientPickerOpen, setClientPickerOpen] = useState(false);
  const [activePickerConfig, setActivePickerConfig] = useState(null);
  const [accountParams, setAccountParams] = useState({});
  const [currencyList, setCurrencyList]   = useState([]);
  const [stockBrokers, setStockBrokers]   = useState([]);
  const [counterList, setCounterList]     = useState([]);

  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.PARAMS.ACCOUNT_PARAMS))
      .then((r) => r.json())
      .then((data) => setAccountParams(data?.data || {}))
      .catch(() => {});

    fetch(getApiUrl(API_CONFIG.PARAMS.CURRENCY_RATE))
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
        setCurrencyList(list);
      })
      .catch(() => {});

    fetch(getApiUrl(API_CONFIG.EQUITIES.STOCK_BROKERS))
      .then((r) => r.json())
      .then((data) => setStockBrokers(Array.isArray(data?.data) ? data.data : []))
      .catch(() => {});

    fetch(getApiUrl(API_CONFIG.PARAMS.PARAMS_COUNTER))
      .then((r) => r.json())
      .then((data) => setCounterList(Array.isArray(data?.data) ? data.data : []))
      .catch(() => {});
  }, []);

  const mergedParams = {
    ...params,
    ...accountParams,
    Currency:     currencyList.length  ? currencyList  : (params.Currency    || []),
    StockBroker:  stockBrokers.length  ? stockBrokers  : (params.StockBroker || []),
    ParamsCounter: counterList,
  };

  const set = useCallback((field, val) => setValues((p) => ({ ...p, [field]: val })), []);

  const getOpts = (optKey) => {
    if (!optKey || !mergedParams[optKey]) return [];
    return mergedParams[optKey];
  };

  const handleRun = async () => {
    const RUNNERS = {
      "Allocations": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_ALLOCATIONS),
        body: () => ({ allocations: "ALLOCATIONS", valueDate: fmtDate(values.valueDate) }),
      },
      "Broker Deals": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_BROKER_DEALS),
        body: () => ({
          brokerID:        values.allBroker         ? 0 : Number(values.broker)         || 0,
          counterID:       0,
          counterpartyType:values.allCounter        ? 0 : Number(values.counter)        || 0,
          custodialGroup:  values.allCustodialGroup  ? 0 : Number(values.custodialGroup) || 0,
          startDate:       fmtDate(values.startDate),
          endDate:         fmtDate(values.endDate),
          isValueDate:     values.orderBy === "Value Date",
          orderType:       values.allDealType        ? 0 : Number(values.dealType)       || 0,
          showConfirmed:   values.showConfirmed    ?? true,
          showUnconfirmed: values.showUnconfirmed  ?? true,
          unSettled:       values.showUnsettledOnly ?? false,
        }),
      },
      "Withdrawals & Deposits": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_WITHDRAWAL_DEPOSITS),
        body: () => ({
          currencyID: Number(values.currency) || 0,
          startDate:  values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:    values.endDate   ? `${values.endDate}T00:00:00`   : "",
        }),
      },
      "Take On": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_TAKE_ON),
        body: () => ({
          counterID:           values.allCounter        ? 0 : Number(values.counter)        || 0,
          currencyID:          Number(values.currency)  || 0,
          custodialGroup:      values.allCustodialGroup ? 0 : Number(values.custodialGroup) || 0,
          startDate:           values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:             values.endDate   ? `${values.endDate}T00:00:00`   : "",
          isShowMinus:         values.showMinusCertificates ?? false,
          isShowTakeOn:        values.showTakeOns            ?? true,
          isTakeOn:            true,
          isUseCounter:        !values.allCounter,
          isUseCustodialGroup: !values.allCustodialGroup,
        }),
      },
      "Share Movement": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_SHARE_MOVEMENT),
        body: () => ({
          counterID:       values.allCounter        ? 0 : Number(values.counter)        || 0,
          custodialGroup:  values.allCustodialGroup ? 0 : Number(values.custodialGroup) || 0,
          startDate:       values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:         values.endDate   ? `${values.endDate}T00:00:00`   : "",
          orderByClient:   values.groupByClient ?? false,
          orderByValueDate: true,
        }),
      },
      "Organisation Holdings": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_ORGANISATION_HOLDINGS),
        body: () => ({
          counterpartyType: values.allPortfolio      ? 0 : Number(values.portfolio)      || 0,
          custodialGroup:   values.allCustodialGroup ? 0 : Number(values.custodialGroup) || 0,
          groupBySector:    values.groupBySector ?? false,
          valueDate:        values.valueDate ? `${values.valueDate}T00:00:00` : "",
        }),
      },
      "NMI Rebates": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_NMI_REBATES),
        body: () => ({
          currency:  Number(values.currency) || 0,
          startDate: values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:   values.endDate   ? `${values.endDate}T00:00:00`   : "",
        }),
      },
      "Dividends": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_DIVIDEND),
        body: () => ({
          accountID:    0,
          dividendType: Number(values.dividendType) || 0,
          startDate:    values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:      values.endDate   ? `${values.endDate}T00:00:00`   : "",
        }),
      },
      "Client List": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_CLIENT_LIST),
        body: () => ({
          counterpartyType: values.allPortfolio      ? 0 : Number(values.portfolio)      || 0,
          custodialGroup:   values.allCustodialGroup ? 0 : Number(values.custodialGroup) || 0,
          startDate:        values.startDate ? `${values.startDate}T00:00:00` : "",
          endDate:          values.endDate   ? `${values.endDate}T00:00:00`   : "",
          orderBy:          values.order,
          useDates:         values.useCreationDate ?? false,
        }),
      },
      "Client Holdings": {
        url:  getApiUrl2(API_CONFIG2.REPORTS.RPT_CLIENT_HOLDINGS),
        body: () => {
          const ORDER_MAP = {
            "By Counter":     "Counter",
            "By Client Name": "Client Name",
            "By Client No.":  "Client No.",
          };
          const listedMap = { "Listed": true, "Unlisted": false, "All": null };
          return {
            counterID:       values.allCounter        ? 0 : Number(values.counter)        || 0,
            counterpartyType:values.allPortfolio      ? 0 : Number(values.portfolio)      || 0,
            currencyID:      values.currency          ? Number(values.currency)           || 0 : 0,
            custodialGroup:  values.allCustodialGroup ? 0 : Number(values.custodialGroup) || 0,
            listed:          listedMap[values.counterType] ?? null,
            orderBy:         ORDER_MAP[values.order] ?? "",
            valueDate:       values.valueDate ? `${values.valueDate}T00:00:00` : "",
          };
        },
      },
    };

    const runner = RUNNERS[report];
    if (!runner) { console.log("No runner for report:", report, values); return; }

    setLoading(true);
    try {
      const res = await fetch(runner.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/pdf" },
        body: JSON.stringify(runner.body()),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const pdfBlob = await res.blob();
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
      console.error("Error running report:", err);
      alert("Failed to load report: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={S.rightPane}>
      {config.map((f, i) => {
        if (f.type === "select-all") {
          const opts = getOpts(f.optKey);
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <select
                style={S.select}
                value={values[f.field]}
                disabled={values[f.allField]}
                onChange={(e) => set(f.field, e.target.value)}
              >
                <option value="">-- Select --</option>
                {opts.map((o) => <option key={o.id ?? o.type} value={o.id ?? o.type}>{o.name ?? o.reason}</option>)}
              </select>
              <label style={S.chkLabel}>
                <input type="checkbox" checked={values[f.allField]} onChange={(e) => set(f.allField, e.target.checked)} />
                All
              </label>
            </div>
          );
        }

        if (f.type === "date") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <input type="date" style={S.input} value={values[f.field]} onChange={(e) => set(f.field, e.target.value)} />
            </div>
          );
        }

        if (f.type === "date-extra") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <input type="date" style={S.input} value={values[f.field]} onChange={(e) => set(f.field, e.target.value)} />
              <label style={{ ...S.chkLabel, marginLeft: 24 }}>
                <input type="checkbox" checked={values[f.extraField]} onChange={(e) => set(f.extraField, e.target.checked)} />
                {f.extraLabel}
              </label>
            </div>
          );
        }

        if (f.type === "radio") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <div style={S.radioGroup}>
                {f.options.map((opt) => (
                  <label key={opt} style={S.radioLabel}>
                    <input type="radio" name={`${report}-${f.field}`} value={opt} checked={values[f.field] === opt} onChange={() => set(f.field, opt)} />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          );
        }

        if (f.type === "checkbox") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <label style={S.chkLabel}>
                <input type="checkbox" checked={values[f.field]} onChange={(e) => set(f.field, e.target.checked)} />
                {f.checkLabel}
              </label>
            </div>
          );
        }

        if (f.type === "checkbox-row") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label} />
              {f.items.map((item) => (
                <label key={item.field} style={{ ...S.chkLabel, marginRight: 20 }}>
                  <input type="checkbox" checked={values[item.field]} onChange={(e) => set(item.field, e.target.checked)} />
                  {item.label}
                </label>
              ))}
            </div>
          );
        }

        if (f.type === "client-picker") {
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <input
                readOnly
                type="text"
                style={{ ...S.input, width: 180, background: "#f9f9f9", cursor: "default" }}
                value={values[`${f.field}Name`] || ""}
                placeholder="— all clients —"
              />
              <button
                style={{
                  marginLeft: 4, width: 28, height: 24, cursor: "pointer",
                  border: "1px solid #2a5298", borderRadius: 3, background: "#2a5298",
                  display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13,
                }}
                title="Search client"
                onClick={() => { setActivePickerConfig(f); setClientPickerOpen(true); }}
              >
                <FaSearch />
              </button>
              {values[f.field] && (
                <button
                  style={{ marginLeft: 2, width: 22, height: 24, cursor: "pointer", border: "1px solid #ccc", borderRadius: 3, background: "#f5f5f5", fontSize: 11 }}
                  title="Clear"
                  onClick={() => { set(f.field, ""); set(`${f.field}Name`, ""); }}
                >
                  <FaTimes />
                </button>
              )}
            </div>
          );
        }

        if (f.type === "select") {
          const opts = getOpts(f.optKey);
          return (
            <div key={i} style={S.filterRow}>
              <span style={S.label}>{f.label}</span>
              <select
                style={S.select}
                value={values[f.field]}
                onChange={(e) => set(f.field, e.target.value)}
              >
                <option value="">-- Select --</option>
                {opts.map((o) => <option key={o.id ?? o.type} value={o.id ?? o.type}>{o.name ?? o.reason}</option>)}
              </select>
            </div>
          );
        }

        return null;
      })}
      {report === "Broker Deals" && (
        <div style={{ marginTop: 14 }}>
          <ShadcnButton size="sm" variant="outline" onClick={() => console.log("Print All Broker Statements", values)}>
            Print All Broker Statements
          </ShadcnButton>
        </div>
      )}
      {/* <Button size="sm" variant="default" className="mt-4" onClick={handleRun}>Run</Button>*/}
      
      <ShadcnButton
        size="sm"
        variant="secondary"
        className="hover:bg-blue-300 text-black mt-4"
        onClick={handleRun}
        disabled={loading}
      >
        {loading
          ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Loading report...</>
          : <><FaPrint className="w-4 h-4 mr-2" />Print</>}
      </ShadcnButton>

      <ClientPickerModal
        isOpen={clientPickerOpen}
        searchUrl={activePickerConfig?.searchUrl}
        buildSearchPayload={activePickerConfig?.buildSearchPayload}
        searchColumns={activePickerConfig?.searchColumns}
        onClose={() => setClientPickerOpen(false)}
        onSelect={(item) => {
          if (activePickerConfig) {
            set(activePickerConfig.field, item.id);
            set(`${activePickerConfig.field}Name`, item.name);
          }
          setClientPickerOpen(false);
          setActivePickerConfig(null);
        }}
      />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
const EQMainReports = () => {
  const [selectedReport, setSelectedReport] = useState(null);

  return (
    <div className="orders-container">
      <SplitPane className="split-pane-wrapper" split="vertical" minSize={200} defaultSize={220}>

        {/* Left — report list */}
        <div style={S.leftPane}>
          {REPORTS.map((name) => {
            const isSelected = name === selectedReport;
            return (
              <div
                key={name}
                style={{ ...S.listItem, ...(isSelected ? S.listItemSel : {}) }}
                onClick={() => setSelectedReport(name)}
              >
                <span style={S.icon}>{isSelected ? "🔴" : "✅"}</span>
                <span>{name}</span>
              </div>
            );
          })}
        </div>

        {/* Right — filter panel */}
        <div style={{ height: "100%", overflow: "hidden" }}>
          {selectedReport
            ? <FilterPanel key={selectedReport} report={selectedReport} />
            : <div style={S.noReport}>Select a report from the list to configure its filters.</div>
          }
        </div>

      </SplitPane>
    </div>
  );
};

export default EQMainReports;
