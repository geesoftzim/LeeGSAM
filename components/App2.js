"use client";

import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "./App2.css";
import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import axios from "axios";
import {
  Briefcase, Clipboard, Hand, Handshake,
  Landmark, LockKeyhole, Menu, Search,
  User2, UserRoundCog, X,
  BookOpen, BarChart2, CalendarCheck, CalendarDays, ScrollText,
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";

import client_details from "./client_details.png";
import trans         from "./trans.png";
import portfolio     from "./portfolio.png";
import settings      from "./settings.png";
import tools         from "./tools.png";
import order         from "./order.png";
import placements    from "./placements.png";
import dashboard     from "./dashboard.png";
import target        from "./target.png";
import corporate     from "./corporate.png";
import list          from "./list.png";
import pr_manage     from "./pr_manage.png";

import Orders                          from "./orders/Orders";
import Transactions                    from "./transanctions/Transanctions";
import MMTransanctions                  from "./mm_transanctions/MMTransanctions";
import EQMainReports                   from "./eq_reports/EQMainReports";
import EQCounters                      from "./equities/corporate_actions/counters/EQCounters";
import EQPortfolio                     from "./equities/portfolio/EQPortfolio";
import EQOrders                        from "./equities/orders/EQOrders";
import EQInternalOrders                from "./equities/internal_orders/EQInternalOrders";
import MMPlacement                     from "./mm_placement/MMPlacement";
import Users                           from "./sys_setup/Users";
import UsersGroups                     from "./sys_setup/UsersGroups";
import Company                         from "./sys_setup/company/Company";
import Application                     from "./sys_setup/application/Application";
import MMDealNotes                     from "./mm_dashboards/deal_notes/MMDealNotes";
import MMSecurities                    from "./mm_dashboards/securities/MMSecurities";
import MMRunningDeals                  from "./mm_dashboards/running_deal/MMRunningDeals";
import MMAccountBalances               from "./mm_dashboards/account_balances/MMAccountBalances";
import MMRunningBondDeals              from "./mm_dashboards/running_bond_deal/MMRunningBondDeals";
import MMPortfolio                     from "./mm_portfolio/MMPortfolio";
import MMMaturities                    from "./mm_dashboards/maturities/MMMaturities";
import MMViewClientTransanctions       from "./mm_transanctions/MMViewClientTransanctions";
import MMViewCounterpartyTransanctions from "./mm_transanctions/MMViewCounterpartyTransanctions";
import MMViewBankTransanctions         from "./mm_transanctions/MMViewBankTransanctions";
import MMOrderAllocation               from "./mm_order_allocation/MMOrderAllocation";
import ClientList                      from "./client/ClientList";
import ClientEdit                      from "./client/ClientEdit";
import ClientsAdd                      from "./client/ClientsAdd";
import EquitiesBrokers                 from "./equities/brokers_notes/EquitiesBrokers";
import Schedule                        from "./equities/schedule/Schedule";
import MMCounterparties                from "./mm_counterparties/MMCounterparties";
import Bonds                           from "./bonds/bond/Bonds";
import IssuedBonds                     from "./bonds/issued/IssuedBonds";
import EQViewClientTransanctions       from "./equities/eq_transanctions/EQViewClientTransanctions";
import EQViewCounterpartyTransanctions from "./equities/eq_transanctions/EQViewBrokerTransanctions";
import EQViewBankTransanctions         from "./equities/eq_transanctions/EQViewBankTransanctions";
import Journals                        from "./tools/journals/Journals";
import Fum                             from "./tools/fum/Fum";
import AuditTrail                      from "./tools/audit_trail/AuditTrail";

import PRClients                       from "./property/PRClients";
import PRTransactions                  from "./property/PRTransactions";
import PRPortfolio                     from "./property/PRPortfolio";
import PRDeals                         from "./property/deals/PRDeals";
import PRUnitDeals                     from "./property/PRUnitDeals";
import PRExpenses                      from "./property/PRExpenses";
import PRIncomeDistribution            from "./property/PRIncomeDistribution";
import PRManage                        from "./property/PRManage";
import PRTenants                       from "./property/PRTenants";
import PRAssociates                    from "./property/PRAssociates";
import Conveyors                       from "./property/associates/conveyors/Conveyors";
import Evaluators                      from "./property/associates/evaluators/Evaluators";
import Tenants                         from "./property/tenants/Tenants";
import Manage                         from "./property/manage/Manage";

import PropertyManagers               from "./property/associates/property_managers/PropertyManagers";
import IncomeDistribution        from "./property/income_distribution/IncomeDistribution";
import PRTargetAnalysis                from "./property/PRTargetAnalysis";

import { store }                    from "@/components/reduxtuto/store";
import { fetchWorkDateParams }      from "@/components/reduxtuto/params/WorkDateParamsSlice";
import { fetchMainTabsParams }      from "@/components/reduxtuto/navigation/MainTabsParamsSlice";
import { fetchEQReportsShowParams } from "@/components/reduxtuto/navigation/EQReportsSlice";
import { useSelector }              from "react-redux";
import API_CONFIG, { getApiUrl }    from "@/config/apiConfig";

/* ─────────────────────────────────────────────────────────────
   DropdownPortal — renders menu outside the scrollable toolbar
   ───────────────────────────────────────────────────────────── */
function DropdownPortal({ children, triggerRect, onClose }) {
  const portalRef = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (portalRef.current && !portalRef.current.contains(e.target) && triggerRect)
        onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [triggerRect, onClose]);

  if (!triggerRect) return null;
  return createPortal(
    <div
      ref={portalRef}
      className="dropdown-portal"
      style={{
        position: "absolute",
        top:  triggerRect.bottom + window.scrollY,
        left: triggerRect.left  + window.scrollX,
        zIndex: 9999,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

/* ─────────────────────────────────────────────────────────────
   Modules — a single toolbar icon / dropdown trigger

   Props
   ─────
   onClick     called when a direct-action module is clicked
   onNavigate  (screenKey: string) => void   used by dropdown items
               Pass navigate() from App2 directly.
   ───────────────────────────────────────────────────────────── */
function Modules({
  imagez,
  name,
  category,
  isActive  = false,
  visible   = true,
  width     = 40,
  height    = 40,
  onClick,
  onNavigate,
}) {
  const [open, setOpen]       = useState(false);
  const triggerRef            = useRef(null);
  const [rect, setRect]       = useState(null);

  // Modules that open a dropdown instead of navigating directly
  const isDropdown = (
    ["View Transactions", "Dashboard", "Corporate Actions", "Associates", "Setup", "Tools"].includes(name) ||
    (name === "Reports" && category !== "Equities")
  );

  const handleClick = () => {
    if (isDropdown) { setOpen((v) => !v); return; }
    onClick?.();
  };

  useEffect(() => {
    if (open && triggerRef.current) setRect(triggerRef.current.getBoundingClientRect());
    else setRect(null);
  }, [open]);

  // nav: called by every dropdown list item
  const nav = (screenKey) => { onNavigate?.(screenKey); setOpen(false); };

  if (!visible) return null;

  return (
    <>
      <div
        ref={triggerRef}
        className={`column ${isActive ? "module-active" : ""}`}
        style={{ cursor: "pointer" }}
        onClick={handleClick}
      >
        <div className="icon-container">
          <Image src={imagez} className="icon" alt={name} width={width} height={height} />
        </div>
        <p>{name}</p>
      </div>

      {/* ── View Transactions ── */}
      {open && name === "View Transactions" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            {category === "Equities" ? (<>
              <li onClick={() => nav("eq_view_client")}>
                <div className="inline-flex"><User2 width="16" style={{ color: "#000" }} className="mr-3" />Client</div>
              </li>
              <li onClick={() => nav("eq_view_broker")}>
                <div className="inline-flex"><Briefcase width="16" style={{ color: "#C1C720" }} className="mr-3" />Broker</div>
              </li>
              <li onClick={() => nav("eq_view_bank")}>
                <div className="inline-flex"><Landmark width="16" style={{ color: "#27F531" }} className="mr-3" />Bank</div>
              </li>
            </>) : category === "Property" ? (<>
              <li onClick={() => nav("prop_view_client")}>
                <div className="inline-flex"><User2      width="16" style={{ color: "#000" }}    className="mr-3" />Client</div>
              </li>
              <li onClick={() => nav("prop_view_bank")}>
                <div className="inline-flex"><Landmark   width="16" style={{ color: "#27F531" }} className="mr-3" />Bank</div>
              </li>
              <li onClick={() => nav("prop_view_property")}>
                <div className="inline-flex"><Briefcase  width="16" style={{ color: "#6366f1" }} className="mr-3" />Property</div>
              </li>
              <li onClick={() => nav("prop_view_tenant")}>
                <div className="inline-flex"><Hand       width="16" style={{ color: "#C1C720" }} className="mr-3" />Tenant</div>
              </li>
              <li onClick={() => nav("prop_view_manager")}>
                <div className="inline-flex"><UserRoundCog width="16" style={{ color: "#10b981" }} className="mr-3" />Property Manager</div>
              </li>
              <li onClick={() => nav("prop_view_conveyor")}>
                <div className="inline-flex"><ScrollText width="16" style={{ color: "#f59e0b" }} className="mr-3" />Conveyor</div>
              </li>
              <li onClick={() => nav("prop_view_evaluator")}>
                <div className="inline-flex"><BarChart2  width="16" style={{ color: "#ef4444" }} className="mr-3" />Evaluator</div>
              </li>
              <li onClick={() => nav("prop_view_other")}>
                <div className="inline-flex"><Search     width="16" style={{ color: "#8b5cf6" }} className="mr-3" />Other</div>
              </li>
            </>) : (<>
              <li onClick={() => nav("mm_view_client")}>
                <div className="inline-flex"><User2 width="16" style={{ color: "#000" }} className="mr-3" />Client</div>
              </li>
              <li onClick={() => nav("mm_view_counterparty")}>
                <div className="inline-flex"><Hand width="16" style={{ color: "#C1C720" }} className="mr-3" />CounterParty</div>
              </li>
              <li onClick={() => nav("mm_view_bank")}>
                <div className="inline-flex"><Landmark width="16" style={{ color: "#27F531" }} className="mr-3" />Bank</div>
              </li>
            </>)}
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Reports dropdown (Money Market) ── */}
      {open && name === "Reports" && category === "Money Market" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li onClick={() => nav("mm_view_client")}>
              <div className="inline-flex"><User2 width="16" style={{ color: "#000" }} className="mr-3" />Client</div>
            </li>
            <li onClick={() => nav("mm_view_counterparty")}>
              <div className="inline-flex"><Hand width="16" style={{ color: "#C1C720" }} className="mr-3" />CounterParty</div>
            </li>
            <li onClick={() => nav("mm_view_bank")}>
              <div className="inline-flex"><Landmark width="16" style={{ color: "#27F531" }} className="mr-3" />Bank</div>
            </li>
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Reports dropdown (Property) ── */}
      {open && name === "Reports" && category === "Property" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li onClick={() => nav("prop_reports_portfolio")}>
              <div className="inline-flex"><BookOpen width="16" style={{ color: "#6366f1" }} className="mr-3" />Portfolio Report</div>
            </li>
            <li onClick={() => nav("prop_reports_income")}>
              <div className="inline-flex"><BarChart2 width="16" style={{ color: "#10b981" }} className="mr-3" />Income Statement</div>
            </li>
            <li onClick={() => nav("prop_reports_expenses")}>
              <div className="inline-flex"><ScrollText width="16" style={{ color: "#ef4444" }} className="mr-3" />Expenses Report</div>
            </li>
            <li onClick={() => nav("prop_reports_tenant")}>
              <div className="inline-flex"><User2 width="16" style={{ color: "#f59e0b" }} className="mr-3" />Tenant Statement</div>
            </li>
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Dashboard (Money Market) ── */}
      {open && name === "Dashboard" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li onClick={() => nav("mm_dashboard_account_balances")}>
              <div className="inline-flex"><Search width="16" style={{ color: "#27B0F5" }} className="mr-3" />Account Balances</div>
            </li>
            <li onClick={() => nav("mm_dashboard_deal_notes")}>
              <div className="inline-flex"><Clipboard width="16" style={{ color: "#27B0F5" }} className="mr-3" />Deal Notes</div>
            </li>
            <li onClick={() => nav("mm_dashboard_running_deals")}>
              <div className="inline-flex"><Handshake width="16" style={{ color: "#054C70" }} className="mr-3" />Running Deals</div>
            </li>
            <li onClick={() => nav("mm_dashboard_securities")}>
              <div className="inline-flex"><LockKeyhole width="16" style={{ color: "#DDF527" }} className="mr-3" />Securities</div>
            </li>
            <li onClick={() => nav("mm_dashboard_running_bond_deals")}>
              <div className="inline-flex"><Briefcase width="16" style={{ color: "#f59e0b" }} className="mr-3" />Running Bond Deals</div>
            </li>
            <li onClick={() => nav("mm_dashboard_maturities")}>
              <div className="inline-flex"><CalendarCheck width="16" style={{ color: "#10b981" }} className="mr-3" />Maturities</div>
            </li>
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Corporate Actions (Equities) ── */}
      {open && name === "Corporate Actions" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li onClick={() => nav("eq_counters")}><div className="inline-flex">Counters</div></li>
            <li onClick={() => nav("eq_dividends")}><div className="inline-flex">Dividends</div></li>
            <li onClick={() => nav("eq_swaps")}><div className="inline-flex">Swaps / Conversions</div></li>
            <li onClick={() => nav("eq_splits")}><div className="inline-flex">Splits / Consolidations</div></li>
            <li onClick={() => nav("eq_rights")}><div className="inline-flex">Right Issue</div></li>
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Associates (Property) ── */}
      {open && name === "Associates" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li onClick={() => nav("prop_assoc_managers")}>
              <div className="inline-flex"><Briefcase width="16" style={{ color: "#6366f1" }} className="mr-3" />Property Managers</div>
            </li>
            <li onClick={() => nav("prop_assoc_conveyors")}>
              <div className="inline-flex"><ScrollText width="16" style={{ color: "#10b981" }} className="mr-3" />Conveyors</div>
            </li>
            <li onClick={() => nav("prop_assoc_evaluators")}>
              <div className="inline-flex"><BarChart2 width="16" style={{ color: "#f59e0b" }} className="mr-3" />Evaluators</div>
            </li>
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Tools ── */}
      {open && name === "Tools" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            {[
              { label: "Journals",               screen: "tools_journals",    icon: <BookOpen      width="16" style={{ color: "#6366f1" }} className="mr-3" /> },
              { label: "Funds Under Management", screen: "tools_fum",         icon: <BarChart2     width="16" style={{ color: "#10b981" }} className="mr-3" /> },
              ...(category !== "Equities" ? [
                { label: "End Of Day",   screen: "tools_eod", icon: <CalendarCheck width="16" style={{ color: "#f59e0b" }} className="mr-3" /> },
                { label: "End Of Month", screen: "tools_eom", icon: <CalendarDays  width="16" style={{ color: "#3b82f6" }} className="mr-3" /> },
              ] : []),
              { label: "Audit Trail", screen: "tools_audit_trail", icon: <ScrollText width="16" style={{ color: "#ef4444" }} className="mr-3" /> },
            ].map(({ label, screen, icon }) => (
              <li key={label} onClick={() => nav(screen)}>
                <div className="inline-flex">{icon}{label}</div>
              </li>
            ))}
          </ul></div>
        </DropdownPortal>
      )}

      {/* ── Setup ── */}
      {open && name === "Setup" && (
        <DropdownPortal triggerRect={rect} onClose={() => setOpen(false)}>
          <div className="dropdown-content"><ul>
            <li style={{ padding: "4px 12px 2px", fontSize: 10, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", cursor: "default", userSelect: "none" }}>
              Security
            </li>
            <li onClick={() => nav("setup_users")}>
              <div className="inline-flex"><UserRoundCog width="16" style={{ color: "#27B0F5" }} className="mr-3" />Users</div>
            </li>
            <li onClick={() => nav("setup_user_groups")}>
              <div className="inline-flex"><Clipboard width="16" style={{ color: "#27B0F5" }} className="mr-3" />User Groups</div>
            </li>
            <li style={{ padding: "6px 12px 2px", fontSize: 10, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", cursor: "default", userSelect: "none", borderTop: "1px solid #e5e7eb", marginTop: 4 }}>
              System
            </li>
            <li onClick={() => nav("setup_company")}>
              <div className="inline-flex"><Landmark width="16" style={{ color: "#6366f1" }} className="mr-3" />Company</div>
            </li>
            <li onClick={() => nav("setup_application")}>
              <div className="inline-flex"><Landmark width="16" style={{ color: "#10b981" }} className="mr-3" />Application</div>
            </li>
          </ul></div>
        </DropdownPortal>
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   App2 — main layout
   ───────────────────────────────────────────────────────────── */
function App2() {
  // ── Single source of truth for which screen is visible ──────
  // null means nothing is shown (landing / blank state)
  const [activeScreen,     setActiveScreen]     = useState(null);
  // editingClient carries the client data object when editing
  const [editingClient,    setEditingClient]     = useState(null);
  // EOD form data lives here (not in a screen component)
  const [eodProcessingDate, setEodProcessingDate] = useState("");
  const [eodIgnoreErrors,   setEodIgnoreErrors]   = useState(false);

  const workdate        = useSelector((state) => state.workdateparams?.workdate ?? "");
  const showReportsState = useSelector((state) => state.eqreportsparams.data);
  const { toggleSidebar, state } = useSidebar();

  /* ── navigate ───────────────────────────────────────────────
     The ONLY function that changes which screen is visible.
     Every toolbar click, dropdown item, and back-button
     calls this with a screen key string (or null to clear).
  ─────────────────────────────────────────────────────────── */
  const navigate = useCallback((screen) => {
    setActiveScreen(screen);
    // Keep EQ reports Redux flag in sync
    if (screen !== "eq_reports") store.dispatch(fetchEQReportsShowParams(false));
  }, []);

  // When EQ Reports is triggered externally via Redux (e.g. from within a report)
  useEffect(() => {
    if (showReportsState) navigate("eq_reports");
  }, [showReportsState, navigate]);

  /* ── Tab switching ──────────────────────────────────────── */
  const handleTabChange = (index) => {
    const tabNames = ["Equities", "Money Market", "Unit Trust", "Property"];
    store.dispatch(fetchMainTabsParams(tabNames[index]));
    navigate(null); // clear screen when switching tabs
    if (tabNames[index] === "Money Market") {
      fetchWorkdate();
    } else {
      const formattedDate = new Date(Date.now())
        .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        .replace(/ /g, "-");
      store.dispatch(fetchWorkDateParams(formattedDate));
    }
  };

  const fetchWorkdate = async () => {
    try {
      const response = await axios.get(getApiUrl(API_CONFIG.PARAMS.WORK_DATE));
      if (response.data.status === "Ok" && response.data.data) {
        const wd = response.data.data[0].workdate;
        const formatted = new Date(wd)
          .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          .replace(/ /g, "-");
        store.dispatch(fetchWorkDateParams(formatted));
      }
    } catch (error) {
      console.error("❌ Error fetching workdate:", error);
    }
  };

  /* ── renderActiveScreen ─────────────────────────────────────
     Maps every screen key to its component.

     HOW TO ADD A NEW SCREEN:
       1. Add a case here returning the component.
       2. Add a toolbar Modules onClick / dropdown nav() call
          that passes the same string key.
     That is all — no other files need changing.
  ─────────────────────────────────────────────────────────── */
  const renderActiveScreen = () => {
    switch (activeScreen) {

      // ── Equities: Client management ─────────────────────────
      case "eq_clients_edit":
        return (
          <ClientEdit
            key="eq_clients_edit"
            editingClient={editingClient}
            setShowClientEdit={(v) => { if (!v) navigate(null); }}
            setEditingClient={setEditingClient}
            setShowClientsMain={(v) => { if (v) navigate("eq_clients"); }}
          />
        );
      case "eq_clients":
        return (
          <ClientsAdd
            key="eq_clients"
            editingClient={editingClient}
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setEditingClient={setEditingClient}
            setShowClientsMain={(v) => { if (v) navigate("eq_clients"); }}
          />
        );
      case "eq_clients_list":
        return (
          <ClientList
            key="eq_clients_list"
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setShowClientsMain={(v) => { if (v) navigate("eq_clients"); }}
            setEditingClient={setEditingClient}
          />
        );

      // ── Equities: Pages ──────────────────────────────────────
      case "eq_portfolio":       return <EQPortfolio                      key="eq_portfolio" />;
      case "eq_transactions":    return <Transactions                      key="eq_transactions" />;
      case "eq_internal_orders": return <EQInternalOrders                  key="eq_internal_orders" />;
      case "eq_orders":          return <EQOrders                          key="eq_orders" />;
      case "eq_brokers_notes":   return <EquitiesBrokers                   key="eq_brokers_notes" />;
      case "eq_schedule":        return <Schedule                          key="eq_schedule" />;
      case "eq_reports":         return <EQMainReports                     key="eq_reports" />;
      case "eq_view_client":     return <EQViewClientTransanctions         key="eq_view_client" />;
      case "eq_view_broker":     return <EQViewCounterpartyTransanctions   key="eq_view_broker" />;
      case "eq_view_bank":       return <EQViewBankTransanctions           key="eq_view_bank" />;
      case "eq_counters":        return <EQCounters                        key="eq_counters" />;
      // Corporate Actions (not yet implemented — add component here when ready)
      case "eq_dividends":
      case "eq_swaps":
      case "eq_splits":
      case "eq_rights":
        return <div key={activeScreen} style={{ padding: 24 }}>{activeScreen.replace("eq_", "").replace(/_/g, " ")} — coming soon</div>;

      // ── Money Market: Client management ─────────────────────
      case "mm_clients":
        return (
          <ClientsAdd
            key="mm_clients"
            editingClient={editingClient}
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setEditingClient={setEditingClient}
            setShowClientsMain={(v) => { if (v) navigate("mm_clients"); }}
          />
        );
      case "mm_clients_list":
        return (
          <ClientList
            key="mm_clients_list"
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setShowClientsMain={(v) => { if (v) navigate("mm_clients"); }}
            setEditingClient={setEditingClient}
          />
        );

      // ── Money Market: Pages ──────────────────────────────────
      case "mm_counterparties":          return <MMCounterparties                 key="mm_counterparties" />;
      case "mm_portfolio":               return <MMPortfolio                      key="mm_portfolio" />;
      case "mm_transactions":            return <MMTransanctions                  key="mm_transactions" />;
      case "mm_order_allocation":        return <MMOrderAllocation                key="mm_order_allocation" />;
      case "mm_order":                   return <Orders                           key="mm_order" />;
      case "mm_placement":               return <MMPlacement                      key="mm_placement" />;
      case "mm_view_client":             return <MMViewClientTransanctions        key="mm_view_client" />;
      case "mm_view_counterparty":       return <MMViewCounterpartyTransanctions  key="mm_view_counterparty" />;
      case "mm_view_bank":               return <MMViewBankTransanctions          key="mm_view_bank" />;
      case "mm_dashboard_account_balances":    return <MMAccountBalances              key="mm_dashboard_account_balances" />;
      case "mm_dashboard_running_bond_deals":  return <MMRunningBondDeals             key="mm_dashboard_running_bond_deals" />;
      case "mm_dashboard_maturities":          return <MMMaturities                   key="mm_dashboard_maturities" />;
      case "mm_dashboard_deal_notes":    return <MMDealNotes                      key="mm_dashboard_deal_notes" />;
      case "mm_dashboard_securities":    return <MMSecurities                     key="mm_dashboard_securities" />;
      case "mm_dashboard_running_deals": return <MMRunningDeals                   key="mm_dashboard_running_deals" />;
      case "mm_bonds_issued":            return <IssuedBonds                      key="mm_bonds_issued" />;
      case "mm_bonds_order":             return <Bonds                            key="mm_bonds_order" />;
      case "mm_bonds":                   return <Bonds                            key="mm_bonds" />;

      // ── Setup ────────────────────────────────────────────────
      case "setup_users":         return <Users       key="setup_users" />;
      case "setup_user_groups":   return <UsersGroups key="setup_user_groups" />;
      case "setup_company":       return <Company     key="setup_company" />;
      case "setup_application":   return <Application key="setup_application" />;

      // ── Property: Client management ─────────────────────────
      case "prop_clients":
        return (
          <ClientsAdd
            key="prop_clients"
            editingClient={editingClient}
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setEditingClient={setEditingClient}
            setShowClientsMain={(v) => { if (v) navigate("prop_clients"); }}
          />
        );
      case "prop_clients_list":
        return (
          <ClientList
            key="prop_clients_list"
            setShowClientEdit={(v) => { if (v) navigate("eq_clients_edit"); }}
            setShowClientsMain={(v) => { if (v) navigate("prop_clients"); }}
            setEditingClient={setEditingClient}
          />
        );

      // ── Property: Pages ──────────────────────────────────────
      case "prop_transactions":          return <PRTransactions       key="prop_transactions" />;
      case "prop_portfolio":             return <PRPortfolio          key="prop_portfolio" />;
      case "prop_property_deals":        return <PRDeals              key="prop_property_deals" />;
      case "prop_unit_deals":            return <PRUnitDeals          key="prop_unit_deals" />;
      case "prop_expenses":              return <PRExpenses           key="prop_expenses" />;
      case "prop_income_distribution":   return <IncomeDistribution key="prop_income_distribution" />;
      case "prop_manage":                return <Manage             key="prop_manage" />;
      case "prop_tenants":               return <Tenants            key="prop_tenants" />;
      case "prop_assoc_managers":        return <PropertyManagers     key="prop_assoc_managers" />;
      case "prop_assoc_conveyors":       return <Conveyors         key="prop_assoc_conveyors" />;
      case "prop_assoc_evaluators":      return <Evaluators         key="prop_assoc_evaluators" />;
      case "prop_target_analysis":       return <PRTargetAnalysis     key="prop_target_analysis" />;

      // ── Property: View Transactions sub-screens ──────────────
      case "prop_view_client":
      case "prop_view_bank":
      case "prop_view_property":
      case "prop_view_tenant":
      case "prop_view_manager":
      case "prop_view_conveyor":
      case "prop_view_evaluator":
      case "prop_view_other":
        return (
          <div key={activeScreen} style={{ padding: 24 }}>
            {activeScreen.replace("prop_view_", "").replace(/_/g, " ")} transactions — coming soon
          </div>
        );

      // ── Property: Reports sub-screens ───────────────────────
      case "prop_reports_portfolio":
      case "prop_reports_income":
      case "prop_reports_expenses":
      case "prop_reports_tenant":
        return (
          <div key={activeScreen} style={{ padding: 24 }}>
            Property {activeScreen.replace("prop_reports_", "").replace(/_/g, " ")} report — coming soon
          </div>
        );

      // ── Tools ────────────────────────────────────────────────
      case "tools_journals":      return <Journals   key="tools_journals" />;
      case "tools_fum":           return <Fum        key="tools_fum" />;
      case "tools_audit_trail":   return <AuditTrail key="tools_audit_trail" />;
      case "tools_eom":           return <div key="tools_eom" style={{ padding: 24 }}>End Of Month – coming soon</div>;
      case "tools_eod":
        return (
          <div key="tools_eod" style={{ padding: 24 }}>
            <div style={{ display: "inline-flex", gap: 24, border: "1px solid #d1d5db", borderRadius: 6, padding: "16px 20px", background: "#fff", alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 140, color: "#374151" }}>Current Work Date</span>
                  <input type="date" readOnly value={workdate} style={{ height: 26, fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4, padding: "0 6px", background: "#f9fafb", width: 140 }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 140, color: "#374151" }}>Processing Date</span>
                  <input type="date" value={eodProcessingDate} onChange={(e) => setEodProcessingDate(e.target.value)} style={{ height: 26, fontSize: 13, border: "1px solid #d1d5db", borderRadius: 4, padding: "0 6px", width: 140 }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="checkbox" id="eod-ignore-errors" checked={eodIgnoreErrors} onChange={(e) => setEodIgnoreErrors(e.target.checked)} style={{ width: 14, height: 14 }} />
                  <label htmlFor="eod-ignore-errors" style={{ fontSize: 13, color: "#374151", cursor: "pointer" }}>Ignore errors</label>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", height: "100%", paddingLeft: 8 }}>
                <button
                  style={{ height: 52, padding: "0 18px", fontSize: 13, fontWeight: 600, background: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer", whiteSpace: "nowrap" }}
                  onClick={() => alert("Process End Of Day")}
                >
                  Process End Of Day
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const activeContent = renderActiveScreen();

  return (
    <div>
      <Tabs defaultIndex={1} onSelect={handleTabChange}>
        <TabList>
          <button
            onClick={() => toggleSidebar()}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors mr-4 border-r border-gray-200"
            title={state === "expanded" ? "Close sidebar" : "Open sidebar"}
          >
            {state === "collapsed" ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
          <Tab>Equities</Tab>
          <Tab>Money Market</Tab>
          <Tab>Unit Trust</Tab>
          <Tab>Property</Tab>
        </TabList>

        {/* ════════════════════════════════════════════════════
            EQUITIES TAB
            To add a new module: <Modules onClick={() => navigate("eq_yourkey")} />
            Then add case "eq_yourkey": in renderActiveScreen.
        ════════════════════════════════════════════════════ */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              <Modules imagez={client_details} name="Clients"          category="Equities"
                onClick={() => { setEditingClient(null); navigate("eq_clients"); }} />
              <Modules imagez={portfolio}      name="Portfolio"        category="Equities"
                onClick={() => navigate("eq_portfolio")} />
              <Modules imagez={trans}          name="Transactions"     category="Equities"
                onClick={() => navigate("eq_transactions")} />
              <Modules imagez={list} width={35} name="List"            category="Equities"
                onClick={() => navigate("eq_clients_list")} />

              <div className="column vertical-line" />

              <Modules imagez={order}      name="Internal Orders" category="Equities"
                onClick={() => navigate("eq_internal_orders")} />
              <Modules imagez={order}      name="Orders"          category="Equities"
                onClick={() => navigate("eq_orders")} />
              <Modules imagez={placements} name="Brokers Notes"   category="Equities"
                onClick={() => navigate("eq_brokers_notes")} />
              <Modules imagez={trans}      name="Schedule"        category="Equities"
                onClick={() => navigate("eq_schedule")} />

              <div className="column vertical-line" />

              <Modules imagez={target} name="Target" category="Equities" />

              <div className="column vertical-line" />

              <Modules imagez={trans} name="View Transactions" width={28} height={28}
                category="Equities" onNavigate={navigate} />

              <div className="column vertical-line" />

              <Modules imagez={corporate} name="Corporate Actions"
                category="Equities" onNavigate={navigate} />
              <Modules imagez={tools} name="Tools" width={28} height={28}
                category="Equities" onNavigate={navigate} />
              <Modules imagez={settings} name="Setup" width={28} height={28}
                category="Equities" onNavigate={navigate} />
            </div>
          </Tabs>
        </TabPanel>

        {/* ════════════════════════════════════════════════════
            MONEY MARKET TAB
        ════════════════════════════════════════════════════ */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row" style={{ gap: 6, padding: "4px 6px" }}>
              <Modules imagez={client_details} name="Clients"     width={30} height={30} category="Money Market"
                onClick={() => { setEditingClient(null); navigate("mm_clients"); }} />
              <Modules imagez={portfolio}      name="Counterpart" width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_counterparties")} />
              <Modules imagez={portfolio}      name="Portfolio"   width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_portfolio")} />
              <Modules imagez={trans}          name="Transactions" width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_transactions")} />
              <Modules imagez={list}           name="List"        width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_clients_list")} />

              <div className="column vertical-line" />

              <Modules imagez={order}      name="Order Allocation" width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_order_allocation")} />
              <Modules imagez={order}      name="Order"            width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_order")} />
              <Modules imagez={placements} name="Placements"       width={30} height={30} category="Money Market"
                onClick={() => navigate("mm_placement")} />

              <div className="column vertical-line" />

              <Modules imagez={dashboard} name="Dashboard" width={30} height={30}
                category="Money Market" onNavigate={navigate} />
              <Modules imagez={target} name="Target" width={30} height={30} category="Money Market" />

              <div className="column vertical-line" />

              {/* Bonds group */}
              <div className="ribbon-group">
                <div className="ribbon-group-items">
                  <Modules imagez={placements} name="Issued" width={28} height={28} category="Money Market"
                    onClick={() => navigate("mm_bonds_issued")} />
                  <Modules imagez={order}      name="Order"  width={28} height={28} category="Money Market"
                    onClick={() => navigate("mm_bonds_order")} />
                  <Modules imagez={corporate}  name="Bonds"  width={28} height={28} category="Money Market"
                    onClick={() => navigate("mm_bonds")} />
                </div>
                <div className="ribbon-group-label">Bonds</div>
              </div>

              <div className="column vertical-line" />

              <Modules imagez={trans}     name="View Transactions" width={30} height={30}
                category="Money Market" onNavigate={navigate} />
              <Modules imagez={settings}  name="Setup"  width={28} height={28}
                category="Money Market" onNavigate={navigate} />
              <Modules imagez={tools}     name="Tools"  width={28} height={28}
                category="Money Market" onNavigate={navigate} />
            </div>
          </Tabs>
        </TabPanel>

        {/* ════════════════════════════════════════════════════
            UNIT TRUST TAB
            Wire up onClick={() => navigate("ut_xxx")} when
            Unit Trust screens are built and add cases above.
        ════════════════════════════════════════════════════ */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              <Modules imagez={client_details} name="Clients"          category="Unit Trust" />
              <Modules imagez={portfolio}      name="Portfolio"        category="Unit Trust" />
              <Modules imagez={trans}          name="Transactions"     category="Unit Trust" />
              <Modules imagez={portfolio}      name="List"             category="Unit Trust" />
              <div className="column vertical-line" />
              <Modules imagez={order}      name="Order Allocation" category="Unit Trust" />
              <Modules imagez={order}      name="Order"            category="Unit Trust" />
              <Modules imagez={placements} name="Placements"       category="Unit Trust" />
              <Modules imagez={dashboard}  name="Dashboard"        category="Unit Trust" />
              <Modules imagez={target}     name="Target"           category="Unit Trust" />
            </div>
          </Tabs>
        </TabPanel>

        {/* ════════════════════════════════════════════════════
            PROPERTY TAB
        ════════════════════════════════════════════════════ */}
        <TabPanel>
          <Tabs className="nested-tabs">
            <div className="row">
              {/* ── Client group ── */}
              <Modules imagez={client_details} name="Clients"      category="Property"
                onClick={() => { setEditingClient(null); navigate("prop_clients"); }} />
              <Modules imagez={trans}          name="Transactions" category="Property"
                onClick={() => navigate("prop_transactions")} />
              <Modules imagez={portfolio}      name="Portfolio"    category="Property"
                onClick={() => navigate("prop_portfolio")} />
       

              <div className="column vertical-line" />

              {/* ── Deals group ── */}
              <Modules imagez={pr_manage}  name="Property Deals"        category="Property"
                onClick={() => navigate("prop_property_deals")} />
              <Modules imagez={placements} name="Unit Deals"            category="Property"
                onClick={() => navigate("prop_unit_deals")} />
              <Modules imagez={trans}      name="Expenses"              category="Property"
                onClick={() => navigate("prop_expenses")} />
              <Modules imagez={dashboard}  name="Income Distribution"   category="Property"
                onClick={() => navigate("prop_income_distribution")} />

              <div className="column vertical-line" />

              {/* ── Management group ── */}
              <Modules imagez={pr_manage} width={28} height={28} name="Manage"     category="Property"
                onClick={() => navigate("prop_manage")} />
              <Modules imagez={corporate}                        name="Tenants"    category="Property"
                onClick={() => navigate("prop_tenants")} />
              <Modules imagez={client_details}                   name="Associates" category="Property" onNavigate={navigate} />

              <div className="column vertical-line" />

              {/* ── Analysis group ── */}
              <Modules imagez={target} name="Target Analysis" category="Property"
                onClick={() => navigate("prop_target_analysis")} />

              <div className="column vertical-line" />

              {/* ── Dropdown group ── */}
              <Modules imagez={list}     width={28} height={28} name="Reports"           category="Property" onNavigate={navigate} />
              <Modules imagez={trans}    width={28} height={28} name="View Transactions"  category="Property" onNavigate={navigate} />
              <Modules imagez={tools}    width={28} height={28} name="Tools"              category="Property" onNavigate={navigate} />
              <Modules imagez={settings} width={28} height={28} name="Setup"              category="Property" onNavigate={navigate} />
            </div>
          </Tabs>
        </TabPanel>
      </Tabs>

      {/* ── Active screen content area ── */}
      {activeContent && (
        <div style={{ paddingLeft: "0.5rem", paddingRight: "0.5rem", width: "100%" }}>
          {activeContent}
        </div>
      )}
    </div>
  );
}

export default App2;
