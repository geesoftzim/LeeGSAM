import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes } from "react-icons/fa";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../../buttons/IconRow.css";

const EMPTY = {
  accountTypeID:          0,
  custodialGroup:         0,
  noCustodialGroup:       false,
  createForAll:           false,
  accountNo:              "",
  currency:               0,
  narrative:              "",
  equities:               false,
  moneyMarket:            false,
  property:               false,
  unitTrusts:             false,
  active:                 false,
  blocked:                false,
  accountID:              0,
};

const inp = {
  flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px",
  height: 22, background: "#fff", boxSizing: "border-box", outline: "none",
};
const sel = { ...inp, cursor: "pointer", height: 24 };
const row = { display: "flex", alignItems: "center", padding: "3px 0" };
const lbl = { width: 110, fontSize: 12, color: "#333", flexShrink: 0 };
const secHdr = {
  background: "#d4d0c8", borderTop: "1px solid #808080", borderBottom: "1px solid #808080",
  fontWeight: 700, fontSize: 12, padding: "3px 8px", margin: "6px 0 2px",
};

const Field = ({ label, children }) => (
  <div style={row}>
    <span style={lbl}>{label}</span>
    {children}
  </div>
);

const Chk = ({ checked, onChange, label }) => (
  <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, cursor: "pointer", whiteSpace: "nowrap" }}>
    <input type="checkbox" checked={checked} onChange={onChange} style={{ width: 13, height: 13 }} />
    {label}
  </label>
);

function BankAccountModal({ isOpen, onClose, onSave, accountId }) {
  const [form, setForm]           = useState(EMPTY);
  const [isSaving, setIsSaving]   = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [accountTypeOpts, setAccountTypeOpts] = useState([]);
  const [custodialOpts,   setCustodialOpts]   = useState([]);
  const [currencyOpts,    setCurrencyOpts]    = useState([]);

  useEffect(() => {
    if (!isOpen) return;
    fetch(getApiUrl(API_CONFIG.PARAMS.ACCOUNT_PARAMS), {
      method: "GET", headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => {
        const d = json?.data || {};
        setAccountTypeOpts((d.AccountType    || []).map((x) => ({ value: x.type, label: x.name })));
        setCustodialOpts(  (d.CustodialGroup || []).map((x) => ({ value: x.id,   label: x.name })));
        setCurrencyOpts(   (d.Currency       || []).map((x) => ({ value: x.id ?? x.type, label: x.name })));
      })
      .catch((e) => console.error("AccountParams error:", e));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (!accountId) { setForm(EMPTY); return; }
    const fetchView = async () => {
      setIsLoading(true);
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.ACCOUNT_VIEW), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: String(accountId) }),
        });
        const json = await res.json();
        const d    = json?.data?.[0];
        if (!d) return;
        setForm({
          accountID:        d.id              || 0,
          accountTypeID:    d.accountType     || 0,
          custodialGroup:   d.custodialGroup  || 0,
          noCustodialGroup: false,
          createForAll:     false,
          accountNo:        d.accountNo       || "",
          currency:         d.currencyID      || 0,
          narrative:        d.narrative       || "",
          equities:         d.equities        ?? false,
          moneyMarket:      d.moneyMarket     ?? false,
          property:         d.property        ?? false,
          unitTrusts:       d.unitTrusts      ?? false,
          active:           d.active          ?? false,
          blocked:          d.blocked         ?? false,
        });
      } catch (e) {
        console.error("SystemAccountView fetch error:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchView();
  }, [isOpen, accountId]);

  const sf = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const sc = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.checked }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const isUpdate = (form.accountID || 0) > 0;
      const payload = {
        clientID:                     0,
        bankID:                       0,
        accountNo:                    form.accountNo,
        narrative:                    form.narrative,
        accountType:                  Number(form.accountTypeID) || 0,
        custodialGroup:               form.noCustodialGroup ? 0 : (Number(form.custodialGroup) || 0),
        interestGroup:                0,
        globalInterest:               false,
        interestRate:                 0,
        managementFeePeriodType:      0,
        globalManagementFee:          false,
        managementFeeRate:            0,
        globalCommission:             false,
        commissionRate:               0,
        allowNegativeHoldings:        false,
        equities:                     form.equities,
        moneyMarket:                  form.moneyMarket,
        unitTrusts:                   form.unitTrusts,
        property:                     form.property,
        currencyID:                   Number(form.currency) || 0,
        originatorCode:               "",
        active:                       form.active,
        blocked:                      form.blocked,
        unitTrustID:                  0,
        accountID:                    form.accountID || 0,
        update:                       isUpdate,
        delete:                       false,
        globalMinimumInterestBalance: false,
        minimumInterestBalance:       0,
        managementFeeType:            0,
        counterpartyType:             0,
      };
      const res = await fetch(getApiUrl(API_CONFIG.CLIENT.CREATE_UPDATE_ACCOUNT), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setForm(EMPTY);
      onSave?.();
    } catch (e) {
      console.error("SystemAccount save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => { setForm(EMPTY); onClose?.(); };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      className="enterprise-modal"
      overlayClassName="enterprise-modal-overlay"
      style={{ content: { width: 460, maxHeight: "92vh", overflowY: "auto" } }}
    >
      <div className="modal-header">
        <span>System Account{isLoading ? " — Loading..." : ""}</span>
        <button className="modal-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
      </div>

      <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>
        <div style={secHdr}>Account Details</div>
        <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px 8px", marginBottom: 8 }}>

          <Field label="Account Type">
            <select style={sel} value={form.accountTypeID} onChange={sf("accountTypeID")} disabled={!!accountId}>
              <option value={0}></option>
              {accountTypeOpts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>

          <Field label="Custodial Grp.">
            <select style={{ ...sel, marginRight: 6 }} value={form.custodialGroup} onChange={sf("custodialGroup")} disabled={form.noCustodialGroup}>
              <option value={0}></option>
              {custodialOpts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Chk checked={form.noCustodialGroup} onChange={sc("noCustodialGroup")} label="No Custodial Group" />
          </Field>

          <div style={{ ...row, paddingLeft: 110 }}>
            <Chk checked={form.createForAll} onChange={sc("createForAll")} label="Create for all custodial groups" />
          </div>

          <Field label="Account No.">
            <input style={inp} value={form.accountNo} onChange={sf("accountNo")} />
          </Field>

          <Field label="Currency">
            <select style={sel} value={form.currency} onChange={sf("currency")}>
              <option value={0}></option>
              {currencyOpts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>

          <Field label="Narrative">
            <input style={inp} value={form.narrative} onChange={sf("narrative")} />
          </Field>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 24px", paddingLeft: 110, marginTop: 6 }}>
            <Chk checked={form.equities}    onChange={sc("equities")}    label="Equities" />
            <Chk checked={form.moneyMarket} onChange={sc("moneyMarket")} label="Money Market" />
            <Chk checked={form.property}    onChange={sc("property")}    label="Property" />
            <Chk checked={form.unitTrusts}  onChange={sc("unitTrusts")}  label="Unit Trusts" />
            <Chk checked={form.active}      onChange={sc("active")}      label="Active" />
            <Chk checked={form.blocked}     onChange={sc("blocked")}     label="Blocked" />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button onClick={handleSave} disabled={isSaving}
            style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: isSaving ? "not-allowed" : "pointer", minWidth: 70 }}>
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button onClick={handleClose}
            style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: "pointer", minWidth: 70 }}>
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default BankAccountModal;
