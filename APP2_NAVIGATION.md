# App2 Navigation Guide

## The Problem We Solved

The original `App2.js` had **30+ boolean state variables** to control which screen was visible:

```js
// OLD — one variable per screen
const [showEQPortfolio, setShowEQPortfolio] = useState(false);
const [showEQOrders, setShowEQOrders] = useState(false);
const [showMMPlacement, setShowMMPlacement] = useState(false);
// ... 27 more
```

Every click handler had to set one `true` and all others `false`.
Adding a new screen meant touching 5+ places. It was easy to forget one and cause a ghost screen.

---

## The Solution: One String

```js
const [activeScreen, setActiveScreen] = useState(null);
```

`null` = nothing shown. Any string = that screen is shown. Only one screen can ever be active.

---

## The navigate() Function

```js
const navigate = (screen) => {
  setActiveScreen(screen);
  if (screen !== "eq_reports") store.dispatch(fetchEQReportsShowParams(false));
};
```

This is the **only** function that changes which screen is visible.
Every toolbar click, dropdown item, and back-button calls `navigate("some_key")` or `navigate(null)`.

---

## Screen Keys — Naming Convention

All keys are lowercase strings with underscores. The prefix tells you which tab they belong to.

| Prefix   | Tab           |
|----------|---------------|
| `eq_`    | Equities      |
| `mm_`    | Money Market  |
| `ut_`    | Unit Trust    |
| `prop_`  | Property      |
| `setup_` | Setup (any tab) |
| `tools_` | Tools (any tab) |

### Full list of current screen keys

```
Equities
  eq_clients          ClientsAdd (new or existing client)
  eq_clients_edit     ClientEdit (editing a specific client)
  eq_clients_list     ClientList
  eq_portfolio        EQPortfolio
  eq_transactions     Transactions
  eq_internal_orders  EQInternalOrders
  eq_orders           EQOrders
  eq_brokers_notes    EquitiesBrokers
  eq_schedule         Schedule
  eq_reports          EQMainReports
  eq_view_client      EQViewClientTransactions
  eq_view_broker      EQViewBrokerTransactions
  eq_view_bank        EQViewBankTransactions
  eq_counters         EQCounters
  eq_dividends        (placeholder — coming soon)
  eq_swaps            (placeholder — coming soon)
  eq_splits           (placeholder — coming soon)
  eq_rights           (placeholder — coming soon)

Money Market
  mm_clients              ClientsAdd (MM context)
  mm_clients_list         ClientList (MM context)
  mm_counterparties       MMCounterparties
  mm_transactions         MMTransactions
  mm_order_allocation     MMOrderAllocation
  mm_order                Orders
  mm_placement            MMPlacement
  mm_view_client          MMViewClientTransactions
  mm_view_counterparty    MMViewCounterpartyTransactions
  mm_view_bank            MMViewBankTransactions
  mm_dashboard_deal_notes     MMDealNotes
  mm_dashboard_securities     MMSecurities
  mm_dashboard_running_deals  MMRunningDeals
  mm_bonds_issued         IssuedBonds
  mm_bonds_order          Bonds
  mm_bonds                Bonds

Setup (shared across tabs)
  setup_users             Users
  setup_user_groups       UsersGroups
  setup_company           Company
  setup_application       Application

Tools (shared across tabs)
  tools_journals          Journals
  tools_fum               Fum
  tools_eod               End Of Day (inline form)
  tools_eom               (placeholder — coming soon)
  tools_audit_trail       AuditTrail
```

---

## renderActiveScreen()

This `switch` in `App2` maps every key to its component:

```js
const renderActiveScreen = () => {
  switch (activeScreen) {
    case "eq_portfolio": return <EQPortfolio key="eq_portfolio" />;
    case "mm_placement": return <MMPlacement key="mm_placement" />;
    // ...
    default: return null;
  }
};
```

The result is stored in `activeContent` and rendered once at the bottom of the JSX.
Always give the component the same `key` as the screen key — this makes React remount cleanly when you switch screens.

---

## How to Add a New Screen (step by step)

Suppose you're adding a Unit Trust Portfolio screen.

### Step 1 — Choose a key
```
ut_portfolio
```

### Step 2 — Add the case to renderActiveScreen()
```js
case "ut_portfolio":
  return <UnitTrustPortfolio key="ut_portfolio" />;
```

### Step 3 — Wire the toolbar button
In the Unit Trust `<TabPanel>` in App2's JSX:
```jsx
<Modules
  imagez={portfolio}
  name="Portfolio"
  category="Unit Trust"
  onClick={() => navigate("ut_portfolio")}
/>
```

That is everything. `navigate()` and `renderActiveScreen()` handle the rest.

---

## How to Add a New Dropdown Menu Item

Dropdown menus live inside the `Modules` component. Each dropdown item calls `nav(screenKey)` which calls `onNavigate(screenKey)` which is `navigate` from App2.

Example — adding "Rights Issue" to Corporate Actions:
```jsx
{open && name === "Corporate Actions" && (
  <DropdownPortal ...>
    <div className="dropdown-content"><ul>
      <li onClick={() => nav("eq_counters")}>Counters</li>
      <li onClick={() => nav("eq_rights")}>Right Issue</li>  {/* already here */}
      {/* Add new item: */}
      <li onClick={() => nav("eq_bonus_issues")}>Bonus Issues</li>
    </ul></div>
  </DropdownPortal>
)}
```

Then add the case in `renderActiveScreen()`:
```js
case "eq_bonus_issues":
  return <BonusIssues key="eq_bonus_issues" />;
```

---

## The Modules Component

```jsx
<Modules
  imagez={someImage}
  name="My Module"
  category="Equities"        // controls dropdown behaviour (Equities vs MM)
  onClick={() => navigate("eq_myscreen")}   // for direct-action modules
  onNavigate={navigate}                      // for dropdown modules
/>
```

Pass either `onClick` **or** `onNavigate`, not both:
- `onClick` — module navigates directly when clicked (Portfolio, Orders, etc.)
- `onNavigate` — module opens a dropdown; items inside call `onNavigate(key)` (View Transactions, Dashboard, Tools, Setup, Corporate Actions)

The `Modules` component knows which names are dropdowns:
```js
const isDropdown = (
  ["View Transactions", "Dashboard", "Corporate Actions", "Setup", "Tools"].includes(name) ||
  (name === "Reports" && category !== "Equities")
);
```

---

## Client Navigation Special Case

Client screens also need `editingClient` state (the actual client data object).
Use these patterns, not `navigate()` directly:

```jsx
// Open new client form (blank)
onClick={() => { setEditingClient(null); navigate("eq_clients"); }}

// Open client edit (from ClientList row click)
setEditingClient={setEditingClient}
setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
```

The `editingClient` state stays in App2 and is passed down as a prop to `ClientEdit` / `ClientsAdd`.

---

## Switching Tabs Clears the Screen

```js
const handleTabChange = (index) => {
  navigate(null); // always clear when switching tabs
  // ... fetch workdate etc.
};
```

This prevents an Equities screen showing while you're on the Money Market tab.
