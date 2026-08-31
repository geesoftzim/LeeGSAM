// API Configuration
// This file contains all API endpoints and configuration values
//kkk pakashata ffff triedff
const API_CONFIG = {  
  // Base URLs
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "https://localhost:44356",// "https://taren-unordinary-dartingly.ngrok-free.dev",//"http://192.168.100.16:5000",//"https://localhost:44356",//"https://taren-unordinary-dartingly.ngrok-free.dev",//"https://localhost:44356",//"__NEXT_PUBLIC_API_BASE_URL_PLACEHOLDER__",
  BASE_URL2: process.env.REACT_APP_API_BASE_URL || "http://localhost:8300",
  // Authentication
  AUTH: {
    LOGIN: "/api/UserSetUp/Login",
  },

  ANALYTICS: {
    COUNTERDETAILS: "/api/Dashboard/CounterDetails",
    TRANSACTION: "/api/Dashboard/Transaction",
    CLIENTDETAILS: "/api/Dashboard/ClientDetails",

    SHAREMOVEMENT: "/api/Dashboard/ShareMovement",
    MATURITIESCASHMOVEMENT: "/api/Dashboard/MaturitiesCashMovement",
    PLACEMENTSCASHMOVEMENT: "/api/Dashboard/PlacementsCashMovement",

    CashForeCast: "/api/Dashboard/CashForeCast",
    CASHFLOW_FORECAST_DATA: "/api/Dashboard/CashFlowForecast_Data",
    MaturitiesActualCash: "/api/Dashboard/MaturitiesActualCash",
    TOP5_GAINS_LOSSES: "/api/Dashboard/Top5GainsAndLosses",
    FUNDS_UNDER_MANAGEMENT: "/api/Dashboard/FUNDSUNDERMANAGEMENT",
    FUNDS_UNDER_MANAGEMENT_DETAIL: "/api/Dashboard/FUNDSUNDERMANAGEMENT"
  },

  //Equities Portfolio
  EQUITIES_PORTFOLIO: {
    TAKEON_LIST: "/api/Equity/Portfolio/TakeonList",
    PERFOMANCE_LIST: "/api/Equity/Portfolio/PerformanceList",
    OTHER_ASSETS_LIST: "/api/Equity/Portfolio/OtherAssetsList",
    OUTSTANDING_DIVIDENDS_LIST: "/api/Equity/Portfolio/OutstandingDividendsList",
    EQAccountPortfolioWithSummary: "/api/Equity/Portfolio/EQAccountPortfolioWithSummary",
    EQCounterpartyPortfolio: "/api/Equity/Portfolio/EQCounterpartyPortfolio",
    EQModifiedDietzReturn: "/api/Equity/Portfolio/EQModifiedDietzReturn",
    EQUptakeDeals: "/api/Equity/Portfolio/EQUptakeDeals",
    EQ_DEAL_CREATE: "/api/Equity/Portfolio/EQDealCreate",
  },

  // EQ TRANS
  EQTRANSACTION: {
    CREATE: "/api/EQTransactions/Create",
    TRANS_CONFIRM: "/api/EQTransactions/ConfirmTransaction",
    TRANS_UNCONFIRM: "/api/EQTransactions/UnConfirmTransaction",
    TRANS_REJECT: "/api/EQTransactions/EQRejectTransaction",
    TRANS_UNREJECT: "/api/EQTransactions/EQUnRejectTransaction"

  },

  // TRANS
  TRANSACTION: {
    CREATE: "/api/transaction/Transactions/Create",
    TRANS_CONFIRM: "/api/transaction/Transactions/Confirm",
    TRANS_REJECT: "/api/transaction/Transactions/Reject",
    BALANCING_ACCOUNT: "/api/transaction/Transactions/BalancingAccountDetails",
  },



  // Orders
  ORDERS: {
    CREATE_ACCOUNT: "/api/MoneyMarket/OrderCreateAccount",
    ACCOUNT_SEARCH: "/api/transaction/Transactions/AccountSearch",
    ORDERLIST: "/api/MoneyMarket/OrderList_Old",
    ORDER_CONFIRM: "/api/MoneyMarket/OrderConfirm",
    ORDER_REJECT:  "/api/MoneyMarket/OrderReject",
    MMOrderCreate: "/api/MoneyMarket/OrderCreate",

  },

  PARAMS: {
    CLIENT_PARAMS: "/api/client/Params",
    BANK_DETAILS_PARAMS: "/api/client/Params/BankDetailsParams",
    ACCOUNT_PARAMS: "/api/client/Params/AccountParams",
    WORK_DATE: "/api/ApplicationParameters/Workdate",
    PERMISSIONS_PARAMS: "/api/client/Params/FormPermissions",
    PARAMS_COUNTER: "/api/ParamsCounter",
    CURRENCY_RATE: "/api/client/Params/CurrencyRate",
  },
  // Equities
  // Equities
  EQUITIES: {
    EQTRANS_LIST: "/api/Equity/TransactionsList",
    EQACCOUNT_DETAILS: "/api/Equity/Client/EQAccountDetails",
    SHARE_DEAL_CONFIRMATION: "/api/Equity/ShareDealConfirmation",
    SHARE_DEAL_REJECTION: "/api/Equity/ShareDealRejection",
    SHARE_DEAL_REVERSE_REJECTION: "/api/Equity/ShareDealRejection",
    EQORDERS_LIST: "/api/Equity/EQExternalOrdersListWithSummary",
    EQINTERNAL_ORDERS_LIST: "/api/Equity/EQInternalOrderList",
    EQCUSTODIAL_GROUP: "/api/Equity/EQCustodialGroup",
    STOCK_BROKERS: "/api/Equity/StockBrokers",

    EQORDER_CREATE: "/api/Equity/Orders/EQOrderCreate",
    EQINTERNALORDER_CREATE: "/api/Equity/Orders/EQInternalOrderCreate",
    EQInternalOrderView: "/api/Equity/InternalOrderView",
    EQInternalOrderAllocationView: "/api/Equity/InternalOrderAllocationView",
    GET_INTERNAL_ORDER_ITEMS: "/api/Equity/GetInternalOrderItems",
    EQ_INTERNAL_ORDER_ITEM_CREATE: "/api/Equity/EQInternalOrderItemCreate",
    EQ_INTERNAL_ORDER_ITEM_DELETE: "/api/Equity/EQInternalOrderItemDelete",
    EQ_PLACE_INTERNAL_ORDER: "/api/Equity/EQPlaceInternalOrder",
    EQ_DELETE_INTERNAL_ORDER: "/api/Equity/EQDeleteINternalOrder",
    STOCKBROKER_LIST: "/api/Equity/Stockbroker",
    EQ_EXTERNAL_ORDER_DELETE: "/api/Equity/EQExternalOrderDelete",
    EQ_EXTERNAL_ORDER_SET_PLACED: "/api/Equity/EQExternalOrderSetPlaced",
    EQ_EXTERNAL_ORDER_SET_CLOSED: "/api/Equity/EQExternalOrderSetClosed",
    EQ_ORDER_ITEM_BATCH: "/api/Equity/EQOrderItemBatch",
    EQ_EXTERNAL_ORDER_ITEMS_UPDATE: "/api/Equity/EQExternalOrderItemsUpdate",
    EQ_EXTERNAL_ORDER_ITEM_SET_CLOSED: "/api/Equity/EQExternalOrderItemSetClosed",
    EQ_EXTERNAL_ORDER_ITEMS_DELETE: "/api/Equity/EQExternalOrderItemsDelete",
    EQ_EXTERNAL_ORDER_ITEM_VIEW: "/api/Equity/EQExternalOrderItemView",
    EQ_CONFIRM_ORDER_ITEM: "/api/Equity/EQConfirmOrderItem",
    EQ_UNCONFIRM_ORDER_ITEM: "/api/Equity/EQUnConfirmOrderItem"
  },

  EQUITIES_BROKER: {
    BATCH_CREATE: "/api/EquitiesBrokers/BatchCreate",
    BROKERS_NOTES_BATCH_CREATE: "/api/EquitiesBrokers/BrokersNotes_BatchCreate",
    
    BROKERS_LIST: "/api/EquitiesBrokers/EQBatchListWithSummary",
    BROKERS_ITEM_LIST: "/api/EquitiesBrokers/EQBatchDealsList",
    BROKERS_TRANSACTIONS: "/api/EquitiesBrokers/EQBatchTransactions",
    BATCH_DETAILS: "/api/EquitiesBrokers/BatchDetails",
    FILTERED_BANK_ACCOUNTS: "/api/EquitiesBrokers/FilteredBankAccountDetails",
    SETTLE_BATCH: "/api/EquitiesBrokers/SettleBatch",
    SET_BATCH_SETTLED_STATUS: "/api/EquitiesBrokers/SetBatchSettledStatus",
    SETTLE_SHARE_DEAL: "/api/EquitiesBrokers/SettleShareDeal",
    BATCH_ALLOCATION_CREATE: "/api/EquitiesBrokers/BatchAllocationCreate",
    EQ_ALLOCATION_DEACTIVATE: "/api/EquitiesBrokers/EQAllocationDeactivate",
    EQ_UPDATE_REQUIRES_SCRIP: "/api/EquitiesBrokers/EQUpdateRequiresScrip",
    BATCH_SCRIPS: "/api/EquitiesBrokers/EQGetBatchScrips",
    DETACH_BATCH: "/api/EquitiesBrokers/DetachBatch",
    ALLOCATE_SHARES: "/api/EquitiesBrokers/AllocateShares",
    SET_REJECTION_REASON: "/api/EquitiesBrokers/SetRejectionReason",
    EQ_SET_ALLOCATION_REJECT_STATUS: "/api/EquitiesBrokers/EQSetAllocationRejectStatus",
    EQ_BATCH_REJECT: "/api/EquitiesBrokers/EQBatchReject",
    EQBatchCalculate:"/api/EquitiesBrokers/BatchCalculate",
    EQ_BROKER_ACCOUNT_LIST: "/api/EquitiesBrokers/EQBrokerAccountList",
    COUNTER_BY_CURRENCY: "/api/EquitiesBrokers/CounterByCurrency",
    EQ_BATCH_CONFIRM: "/api/EquitiesBrokers/EQBatchConfirm",
    EQ_CONFIRM_BATCH_SETTLEMENT: "/api/EquitiesBrokers/EQConfirmBatchSettlement",
    STOCKBROKER: "/api/EquitiesBrokers/Stockbroker",
    PARAMETERS_DEFAULTING: "/api/EquitiesBrokers/ParametersDefaulting",
  },

  // Money Market
  MONEYMARKET: {
    MMTRANS_LIST: "/api/MoneyMarket/TransactionList",
    ACCOUNT: "/api/transaction/Transactions/Account",
    CLIENT_ACCOUNT: "/api/MoneyMarket/MMClientAccountTransaction",
    ORDER_CREATE_ACCOUNT: "/api/MoneyMarket/OrderCreateAccount",
    PLACEMENT_LIST: "/api/money_market/MMOrderPlacements/placement_list",

    ORDER_ALLOCATION_LIST: "/api/MoneyMarket/MMAllocationOrderList",
    ORDER_ALLOCATION_ITEMLIST: "/api/MoneyMarket/MMAllocationOrderItemList",

    ORDER_ALLOCATIONITEMLIST_REJECT: "/api/MoneyMarket/AllocationOrderItemReject",
    ORDER_ALLOCATIONITEMLIST_CONFIRM: "/api/MoneyMarket/AllocationOrderItemConfirm",
    ALLOCATION_ORDER_CONFIRM:     "/api/MoneyMarket/AllocationOrderConfirm",
    ALLOCATION_ORDER_CREATE:      "/api/MoneyMarket/AllocationOrderCreate",
    ALLOCATION_ORDER_VIEW:        "/api/MoneyMarket/AllocationOrderView",
    ORDER_VIEW:                   "/api/MoneyMarket/OrderView",
    ALLOCATION_ACCOUNT_VIEW:      "/api/MoneyMarket/AllocationAccountView",
    ALLOCATION_ORDER_ITEM_CREATE: "/api/MoneyMarket/AllocationOrderItemCreate",
    ALLOCATION_ORDER_REJECT:      "/api/MoneyMarket/AllocationOrderReject",
    ALLOCATION_ORDER_UPDATE:      "/api/MoneyMarket/AllocationOrderUpdate",

    DEAL_VIEW: "/api/money_market/MMOrderPlacements/DealView",
    DEAL_TERMINATE: "/api/money_market/MMOrderPlacements/DealTerminate",
    DEAL_CONFIRM: "/api/money_market/MMOrderPlacements/DealConfirm",
    DEAL_SETTLE: "/api/money_market/MMOrderPlacements/DealSettle",
    DEAL_SETTLEMENT_CONFIRM: "/api/money_market/MMOrderPlacements/DealSettlementConfirm",
    DEAL_MATURE: "/api/money_market/MMOrderPlacements/DealMature",
    PLACEMENT_ALLOCATION_LIST: "/api/money_market/MMOrderPlacements/AllocationList",
    Account_Search: "api/MoneyMarket/AccountSearch",
    BANK_ACCOUNT_LIST: "/api/MoneyMarket/BankAccountList",
    MATURITIES: "/api/MoneyMarket/Maturities",
    ACCOUNT_LIST:    "/api/MoneyMarket/AccountList",
    PORTFOLIO_VIEW:  "/api/MoneyMarket/PortfolioView",
  },

  CLIENT: {
    CreateUpdate: "/api/client/CreateUpdate",
    CLIENT_LIST: "/api/Client/ClientList",
    COUNTERPARTY_LIST: "/api/Client/CounterpartyList",
    COUNTERPARTY_VIEW: "/api/Client/CounterpartyView",
    CREATE_COUNTERPARTY: "/api/Client/CreateCounterparty",
    CREATE_UPDATE_ACCOUNT: "/api/client/Account/CreateUpdateAccount",
    ACCOUNT_VIEW:          "/api/client/Account/AccountView",
    ACCOUNT_ACTIVATE:             "/api/client/Account/AccountActivate",
    ACCOUNT_BLOCK:                "/api/client/Account/AccountBlock",
    ACCOUNT_CREATE_MODULE_DEFAULT: "/api/client/Account/AccountCreateModuleDefault",
    ACCOUNT_CREATE_DEFAULT:        "/api/client/Account/AccountCreateDefault",
    CLIENT_RISK_ACCOUNTS: "/api/client/Account/AccountList2",
    CLIENT_SEARCH: "/api/client/Search",
    CLIENT_VIEW: "/api/client/View/ClientView",
    BASIC_ACCOUNT_DETAILS: "/api/transaction/Transactions/Account",
    CONTACT_CREATE_EX2: "/api/client/Contact/ContactCreateEx2",
    CONTACT_CREATE_EX22: "/api/client/Contact/ContactCreateEx22",
    COUNTERPARTY_CONTACT_LIST: "/api/client/Contact/CounterpartyContactList",
    GET_COUNTERPARTY_CONTACT_LIST: "/api/Client/GetCounterpartyContactList",
    PORT_MODEL_SECTOR_LIST: "/api/Client/PortModelSectorList",
    PORT_MODEL_SECTOR_UPDATE: "/api/Client/PortModelSectorUpdate",
    PORT_MODEL_SECTOR_DELETE: "/api/Client/PortModelSectorDelete",
    CLIENT_EDITED: "/api/Client/ClientEdited",
    CLIENT_EDITED_DETAILS: "/api/Client/ClientEditedDetails",
    SIGNATORY_LIST:   "/api/Client/SignatoryList",
    SIGNATORY_CREATE: "/api/Client/SignatoryCreate",
  },

  DASHBOARDS: {
    DEAL_NOTESLIST: "/api/MMDealNotes/DealNotes/List",
    SECURITIES_LIST: "/api/MMDashboard/Securities/List",
    DEAL_SECURED_LIST: "/api/MMDashboard/Securities/DEALSECUREDLIST",

    DEAL_UNSECURED_LIST: "/api/MMDashboard/Securities/DEALUNSECUREDLIST",
    SECURITIES_LIST: "/api/MMDashboard/Securities/List",

    RUNNING_DEAL_LIST: "/api/RunningDeals/RunningDealList",
  },

  SCHEDULE: {
    TRANSACTION_SCHEDULE_LIST: "/api/Schedule/TransactionScheduleList",
    TRANSACTION_SCHEDULE_AUTO_MERGE: "/api/Schedule/TransactionScheduleAutoMerge",
    TRANSACTION_SCHEDULE_SET_PAYMENT_NUMBER: "/api/Schedule/TransactionScheduleSetPaymentNumber",
  },

  BONDS: {
    DEAL_LIST:            "/api/Bonds/spMMBondDealList",
    DEAL_ALLOCATION_LIST: "/api/Bonds/spMMBondDealAllocationList",
    ISSUED_LIST:          "/api/Bonds/IssuedMMBondList",
    BOND_VIEW:            "/api/Bonds/MMBondView",
    BOND_PRICE_LIST:      "/api/Bonds/spMMBondPriceList",
    BOND_COUPON_LIST:     "/api/Bonds/MMBondCouponList",
    BOND_ALLOCATION_LIST:  "/api/Bonds/MMBondAllocationList",
    BOND_MATURE_UNMATURE:  "/api/Bonds/MMBondMature-UnMature",
    BOND_COUPON_SETTLE:    "/api/Bonds/MMBondCouponSettle",
    BOND_COUPON_VIEW:      "/api/Bonds/spMMBondCouponView",
    BOND_COUPON_REDEEM:    "/api/Bonds/MMBondCouponRedeem",
    BOND_COUPON_CREATE:    "/api/Bonds/MMBondCouponCreate",
    BOND_CREATE:           "/api/Bonds/MMBondCreate",
  },

  REPORTS: {
    DEAL_NOTES: "/v1/api/DealNotes",
  },

  COMPANY_SETUP: {
    COMPANY_VIEW: "/api/CompanySetUp/CompanyView",
    COMPANY_CREATE_EX: "/api/CompanySetUp/CompanyCreateEx",
    SYSTEM_ACCOUNT_LIST:   "/api/CompanySetUp/SystemAccountList",
    SYSTEM_ACCOUNT_VIEW:   "/api/CompanySetUp/SystemAccountView",
    SYSTEM_ACCOUNT_CREATE: "/api/CompanySetUp/SystemAccountCreate",
    BANK_ACCOUNT_LIST:     "/api/CompanySetUp/BankAccountList",
    BANK_ACCOUNT_CREATE:   "/api/CompanySetUp/BankAccountCreate",
    BRANCH_LIST:   "/api/CompanySetUp/BranchList",
    BRANCH_VIEW:   "/api/CompanySetUp/BranchView",
    BRANCH_CREATE: "/api/CompanySetUp/BranchCreate",
  },

  APPLICATION_SETUP: {
    SYSTEM_PARAMETERS: "/api/ApplicationSetup/SystemParameters",
    SYSTEM_PARAMETERS_UPDATE: "/api/ApplicationSetup/ParametersUpdate",
    DEFAULTS:          "/api/ApplicationSetup/Defaults",
    SET_DEFAULT:       "/api/ApplicationSetup/SetDefault",
    BANKS:             "/api/ApplicationSetup/Banks",
    UPDATE_BANK:       "/api/ApplicationSetup/UpdateBank",
    DIRECTORS:         "/api/ApplicationSetup/Directors",
    DIRECTOR_SAVE:     "/api/ApplicationSetup/Director",
    HOLIDAYS:          "/api/ApplicationSetup/Holidays",
    HOLIDAY_SAVE:      "/api/ApplicationSetup/Holiday",
    TYPE_LOOKUPS:      "/api/ApplicationSetup/TypeLookups",
    TYPE_SAVE:         "/api/ApplicationSetup/TypeSave",
    TYPE_DELETE:       "/api/ApplicationSetup/TypeDelete",
  },

  TOOLS: {
    JOURNAL_TRANSACTIONS: "/api/ToolsJournals/JournalTransactions",
    FUNDSUNDERMANAGEMENT: "/api/ToolsFum/FUNDSUNDERMANAGEMENT",
    BASIC_BANK_ACCOUNT_DETAILS: "/api/ToolsJournals/BasicBankAccountDetails",
    BASIC_BROKER_ACCOUNT_DETAILS: "/api/ToolsJournals/BasicBrokerAccountDetails",
    BASIC_CONTROL_ACCOUNT_DETAILS: "/api/ToolsJournals/BasicControlAccountDetails",
  },

  AUDIT_TRAIL: {
    AUDIT_TRAIL_ITEMS: "/api/AuditTrail/AuditTrailItems",
    AUDIT_TRAIL_RECORDS: "/api/AuditTrail/AuditTrailRecords",
    AUDIT_TRAIL_DETAILS: "/api/AuditTrail/AuditTrail",
  },

  COUNTERS: {
    EQ_COUNTER_PRICE_INPUT: "/api/Counters/spEQCounterPriceInput",
    EQ_INDEX: "/api/Counters/EQIndex",
    EQ_INDEX_VALUE_DETAILS: "/api/Counters/EQIndexValueDetails",
    EQ_INDEX_VALUE_CREATE: "/api/Counters/EQIndexValue",
    DELETE_EQ_INDEX: "/api/Counters/DeleteEQIndex",
    DELETE_EQ_INDEX_VALUE: "/api/Counters/DeleteEQIndexValue",
    EQ_COUNTER_PRICE_SET: "/api/Counters/EQCounterPriceSet",
    UPDATE_SHARES_VIEW_OPTIONS: "/api/ParamsCounter/UpdateSharesViewOptions",
    COUNTER_CREATE_UPDATE: "/api/Counters/CounterCreateUpdate",
  },

  USER_SETUP: {
    USER_LIST: "/api/UserSetUp/UserList",
    USER_ROLE_LIST: "/api/UserSetUp/UserRoleList",
    USER_CREATE: "/api/UserSetUp/UserCreate",
    USER_GROUPS_PARAMS: "/api/UserSetUp/UserGroups",
    USER_GROUPS2: "/api/UserSetUp/UserGroups2",
    USER_GROUP_CREATE: "/api/UserSetUp/UserGroupCreate",
    USER_GROUP_USER_LIST: "/api/UserSetUp/UserGroupUserList",
    USER_GROUP_ROLE_LIST: "/api/UserSetUp/UserGroupRoleList",
    USER_ROLES_LIST: "/api/UserSetUp/UserRoleList",
    USER_ROLE_ASSIGN: "/api/UserSetUp/UserRoleAssign",
    LICENSE_STATUS: "/api/License/status"
  },

  PROPERTY: {
    // Lookup / search
    PROPERTY_SEARCH:           "/api/Property/PropertySearch",
    PROPERTY_VIEW:             "/api/Property/PropertyView",
    PROPERTY_CREATE:           "/api/Property/PropertyCreate",
    TENANT_SEARCH:             "/api/Property/TenantSearch",
    TENANT_VIEW:               "/api/Property/TenantView",
    TENANT_CREATE:             "/api/Property/TenantCreate",
    TENANT_RENTED_PROPERTIES:  "/api/Property/TenantRentedProperties",
    TENANT_RENTALS:            "/api/Property/TenantRentDealList",
    CONVEYOR_LIST:             "/api/Property/ConveyorList",
    BANK_ACCOUNT_LIST:         "/api/Property/BankAccountList",
    LETTABLE_SECTION_LISTING:  "/api/Property/LettableSectionListing",
    LETTABLE_SECTION_CREATE:   "/api/Property/LettableSectionCreate",
    LEASE_VIEW:                "/api/Property/LeaseView",

    // Portfolio & transactions
    PORTFOLIO_VIEW:            "/api/Property/PortfolioView",
    JOURNAL_TRANSACTIONS:      "/api/Property/JournalTransactions",

    // Unit issues
    ISSUE_LISTING:             "/api/Property/IssueListing",
    UNIT_ISSUE_CREATE:         "/api/Property/UnitIssueCreate",
    UNIT_PRICE_LISTING:        "/api/Property/UnitPriceList",
    UNIT_PRICE_UPDATE:         "/api/Property/UnitPriceUpdate",
    UNIT_PRICE_DELETE:         "/api/Property/UnitPriceDelete",

    // Income distribution
    INCOME_DISTRIBUTION_CREATE:        "/api/Property/IncomeDistributionCreate",
    INCOME_DISTRIBUTION_LISTING:       "/api/Property/IncomeDistributionListing",
    INCOME_DISTRIBUTION_ALLOCATIONS:   "/api/Property/IncomeDistributionAllocations",
    INCOME_DISTRIBUTION_CONFIRM:       "/api/Property/IncomeDistributionConfirm",
    INCOME_DISTRIBUTION_REJECT:        "/api/Property/IncomeDistributionReject",

    // Deals
    PROPERTY_PURCHASE_DEAL_CREATE: "/api/Property/PropertyPurchaseDealCreate",

    // Lease management
    LEASE_CREATE:              "/api/Property/LeaseCreate",

    // Deal list + settlement listing
    PURCHASE_DEAL_LIST:                    "/api/Property/spPRPropertyPurchaseDealList",
    PURCHASE_SETTLEMENT_LISTING:           "/api/Property/PurchaseSettlementListing",
    SET_PURCHASE_CONFIRM_STATUS:           "/api/Property/SetPropertyPurchaseConfirmStatus",
    PURCHASE_SETTLEMENT_CREATE:            "/api/Property/PurchaseSettlementCreate",

    // Lookups
    DEAL_TYPES:                "/api/Property/DealTypes",
    PAYMENT_TYPES:             "/api/Property/PaymentTypes",

    // Allocations
    ALLOCATION_LISTING:        "/api/Property/AllocationListing",

    // Valuations
    VALUATION_LISTING:          "/api/Property/ValuationListing",
    VALUATION_CREATE:           "/api/Property/ValuationCreate",
    VALUATION_CONFIRM_REJECT:   "/api/Property/ValuationConfirmReject",
    EVALUATOR_LIST:             "/api/Property/EvaluatorList",

    // Unit Deals (tblPRDeal via spPRPropertyDealListing)
    PROPERTY_DEAL_LISTING:          "/api/Property/PropertyDealListing",
    PROPERTY_DEAL_CREATE:           "/api/Property/PropertyDealCreate",
    PROPERTY_DEAL_CONFIRM_REJECT:   "/api/Property/PropertyDealConfirmReject",
    PROPERTY_DEAL_CALCULATE:        "/api/Property/PropertyDealCalculate",
    DEAL_FILTER_SAVE:               "/api/Property/DealFilterSave",
    UNIT_DEAL_ACCOUNT_DETAILS:      "/api/Property/UnitDealAccountDetails",
    DEAL_CALCULATE:                 "/api/Property/DealCalculate",
    DEAL_CREATE:                    "/api/Property/DealCreate",
    DEAL_CONFIRM:                   "/api/Property/DealConfirm",
    DEAL_REJECT:                    "/api/Property/DealReject",

    // Expenses (tblPRPropertyExpense via spPRExpenseListAll)
    EXPENSE_LIST_ALL:          "/api/Property/ExpenseListAll",
    EXPENSE_DISTRIBUTION_ALLOCATIONS: "/api/Property/ExpenseDistributionAllocations",

    // Property Managers
    PROPERTY_MANAGER_LIST:       "/api/Property/PropertyManagerList",
    PROPERTY_MANAGER_VIEW:       "/api/Property/PropertyManagerView",
    PROPERTY_MANAGER_UPDATE:     "/api/Property/PropertyManagerUpdate",
    PROPERTY_MANAGER_PROPERTIES: "/api/Property/PropertyManagerProperties",
    CITY_LIST:                   "/api/Property/CityList",
    COUNTRY_LIST:                "/api/Property/CountryList",

    // Conveyors
    CONVEYOR_VIEW:   "/api/Property/ConveyorView",
    CONVEYOR_UPDATE: "/api/Property/ConveyorUpdate",

    // Evaluators
    EVALUATOR_VIEW:   "/api/Property/EvaluatorView",
    EVALUATOR_UPDATE: "/api/Property/EvaluatorUpdate",
  }
};
//api/MoneyMarket/AccountSearch
// Helper function to build full URLs
export const getApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to get endpoint by path
export const getEndpoint = (path) => {
  const keys = path.split(".");
  let value = API_CONFIG;

  for (let key of keys) {
    value = value[key];
    if (!value) {
      console.warn(`Endpoint not found: ${path}`);
      return null;
    }
  }

  return value;
};

export default API_CONFIG;
